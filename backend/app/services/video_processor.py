"""Video processing service using FFmpeg with turbo stream-copy, fast multi-seeking, and live progress."""

from concurrent.futures import ThreadPoolExecutor
import logging
import os
import re
import subprocess
from typing import Callable, Optional
from app.config import settings
from app.models import ClipInfo

logger = logging.getLogger(__name__)


def _get_scale_filter() -> str:
    """
    Build the scale filter for clip output.
    Caps the short side (720 on Render cloud by default, 1080 locally) so the
    weak free-tier CPU encodes ~2.25x fewer pixels. Never upscales.
    Landscape is capped by width, vertical by width, so 9:16 clips stay sharp.
    """
    short_side = settings.CLIP_MAX_SHORT_SIDE
    if short_side <= 0:
        short_side = 720 if os.environ.get("RENDER") else 1080
    long_side = round(short_side * 16 / 9 / 2) * 2
    return (
        f"scale='if(gt(iw,ih),min({long_side},iw),min({short_side},iw))':-2"
        ":flags=fast_bilinear,format=yuv420p,setpts=PTS-STARTPTS"
    )


def _use_stream_copy(video_codec: str) -> bool:
    """
    Decide whether to cut clips by stream copy instead of re-encoding.
    CLIP_STREAM_COPY: "auto" (default) = on for Render cloud only, "on", or "off".
    Only H.264 sources qualify, since they play in every browser without re-encoding.
    """
    mode = (settings.CLIP_STREAM_COPY or "auto").strip().lower()
    if mode == "off":
        return False
    if mode == "auto" and not os.environ.get("RENDER"):
        return False
    return video_codec == "h264"


def _find_keyframe_at_or_before(video_path: str, target: float) -> Optional[float]:
    """
    Return the timestamp of the last video keyframe at or before `target`.
    Only reads a small window around the target, so it is fast even on long videos.
    Returns None if no keyframe could be found.
    """
    window_start = max(0.0, target - 15.0)
    cmd = [
        "ffprobe",
        "-v", "error",
        "-select_streams", "v:0",
        "-skip_frame", "nokey",
        "-read_intervals", f"{window_start:.3f}%{target + 0.05:.3f}",
        "-show_entries", "frame=pts_time,best_effort_timestamp_time",
        "-of", "csv=p=0",
        video_path,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    except Exception as e:
        logger.warning(f"Keyframe lookup failed near {target:.2f}s: {e}")
        return None
    if res.returncode != 0:
        return None

    best = None
    for line in res.stdout.splitlines():
        for value in line.split(","):
            value = value.strip()
            if not value or value == "N/A":
                continue
            try:
                ts = float(value)
            except ValueError:
                continue
            if ts <= target + 0.001 and (best is None or ts > best):
                best = ts
            break
    return best


def _probe_duration(path: str) -> float:
    """Return a media file's duration in seconds, or 0.0 if it can't be read."""
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        path,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        return float(res.stdout.strip()) if res.returncode == 0 else 0.0
    except Exception:
        return 0.0


def _stream_copy_cut(
    video_path: str,
    clip: ClipInfo,
    piece: tuple[float, float],
    output_path: str,
) -> bool:
    """
    Cut one clip by copying the video stream as-is (no re-encode).
    The start snaps back to the nearest keyframe, so the first frame is never
    frozen; the clip may begin up to a few seconds earlier than requested.
    Audio is re-encoded to AAC (cheap) so it always plays in browsers.
    Returns True on success; on any problem returns False so the caller
    falls back to the normal re-encode path.
    """
    p_start, p_end = piece
    end_target = round(p_end + 0.25, 2)

    keyframe = _find_keyframe_at_or_before(video_path, p_start)
    if keyframe is None:
        logger.info(f"Clip #{clip.rank}: no keyframe found, using re-encode instead.")
        return False

    lead_in = p_start - keyframe
    if lead_in > 5.0:
        logger.info(
            f"Clip #{clip.rank}: nearest keyframe is {lead_in:.1f}s early, using re-encode instead."
        )
        return False

    duration = max(0.5, round(end_target - keyframe, 3))
    logger.info(
        f"Stream-copy clip #{clip.rank}: keyframe {keyframe:.2f}s (+{lead_in:.2f}s lead-in) "
        f"- {end_target:.2f}s ({duration:.2f}s)"
    )

    cmd = [
        "ffmpeg",
        "-y",
        "-nostats",
        # +1ms so rounding never lands before the keyframe (which would snap to an earlier one)
        "-ss", f"{keyframe + 0.001:.3f}",
        "-i", video_path,
        "-t", f"{duration:.3f}",
        "-map", "0:v:0",
        "-map", "0:a:0?",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-avoid_negative_ts", "make_zero",
        "-movflags", "+faststart",
        output_path,
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
    except Exception as e:
        logger.warning(f"Stream-copy failed for clip #{clip.rank}: {e}")
        return False

    out_exists = os.path.exists(output_path)
    out_duration = _probe_duration(output_path) if out_exists else 0.0
    if (
        result.returncode != 0
        or not out_exists
        or os.path.getsize(output_path) <= 1000
        or out_duration < duration * 0.8
    ):
        logger.warning(
            f"Stream-copy output for clip #{clip.rank} looked wrong "
            f"(rc={result.returncode}, dur={out_duration:.2f}s), using re-encode instead."
        )
        if out_exists:
            os.remove(output_path)
        return False

    # Shift the clip window to the real cut so the transcript re-sync matches the video.
    clip.start_time = round(keyframe, 2)
    clip.duration = round(out_duration, 2)
    return True


def get_video_duration(video_path: str) -> float:
    """
    Get the duration of a video file using ffprobe.
    """
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        video_path,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    if result.returncode != 0:
        cmd_stream = [
            "ffprobe",
            "-v", "error",
            "-select_streams", "v:0",
            "-show_entries", "stream=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            video_path,
        ]
        result_stream = subprocess.run(cmd_stream, capture_output=True, text=True, timeout=30)
        if result_stream.returncode != 0 or not result_stream.stdout.strip():
            raise RuntimeError(f"ffprobe failed to detect video duration: {result.stderr}")
        return float(result_stream.stdout.strip())

    val = result.stdout.strip()
    if not val or val == "N/A":
        return 60.0
    return float(val)


def get_video_codec(video_path: str) -> str:
    """Detect the video stream codec name (e.g., 'h264', 'av1', 'vp9')."""
    cmd = [
        "ffprobe",
        "-v", "error",
        "-select_streams", "v:0",
        "-show_entries", "stream=codec_name",
        "-of", "default=noprint_wrappers=1:nokey=1",
        video_path,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
        if res.returncode == 0:
            return res.stdout.strip().lower()
    except Exception:
        pass
    return ""


def detect_silence(
    video_path: str,
    threshold_db: int = None,
    min_duration: float = None,
) -> list[dict]:
    """
    Detect silence segments in a video using FFmpeg's silencedetect filter.
    """
    if threshold_db is None:
        threshold_db = settings.SILENCE_THRESHOLD
    if min_duration is None:
        min_duration = settings.SILENCE_MIN_DURATION

    cmd = [
        "ffmpeg",
        "-nostats",
        "-vn",
        "-sn",
        "-dn",
        "-i", video_path,
        "-af", f"silencedetect=noise={threshold_db}dB:d={min_duration}",
        "-f", "null",
        "-",
    ]

    logger.info(f"Running high-speed silence detection on: {video_path}")
    try:
        result = subprocess.run(
            cmd, capture_output=True, text=True, timeout=45
        )

        output = result.stderr
        silence_segments = []
        starts = re.findall(r"silence_start: ([\d.]+)", output)
        ends = re.findall(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", output)

        for i, start in enumerate(starts):
            start_time = float(start)
            if i < len(ends):
                end_time = float(ends[i][0])
                duration = float(ends[i][1])
            else:
                end_time = start_time + 1.0
                duration = 1.0

            silence_segments.append({
                "start": round(start_time, 2),
                "end": round(end_time, 2),
                "duration": round(duration, 2),
            })

        logger.info(f"Detected {len(silence_segments)} silence segments.")
        return silence_segments

    except subprocess.TimeoutExpired:
        logger.warning("Silence detection timed out after 45s. Skipping dead-air markers.")
        return []
    except Exception as e:
        logger.warning(f"Silence detection failed: {e}. Proceeding without silence markers.")
        return []


def _compute_active_subsegments(
    start_time: float,
    end_time: float,
    silence_segments: list[dict],
    min_silence_to_cut: float = 0.8,
) -> list[tuple[float, float]]:
    """
    Compute speech segments within [start_time, end_time], excising long dead-air pauses.
    """
    current_start = start_time
    pieces = []

    relevant_silences = []
    for s in silence_segments:
        s_start = s["start"]
        s_end = s["end"]

        # Only trim leading silence if it's a huge dead-air gap (> 3.0s),
        # preserving the 2-3s lead-in buffer at the beginning of the clip.
        if s_start <= current_start and s_end > current_start:
            if (s_end - current_start) > 3.0:
                current_start = min(s_end - 1.5, end_time)
            continue

        # Only trim trailing silence if it's a huge dead-air gap (> 1.5s),
        # preserving the natural +0.4s sentence-ending buffer so final words never get cut off.
        if s_start < end_time and s_end >= end_time:
            if (end_time - s_start) > 1.5:
                end_time = max(s_start + 0.45, current_start)
            continue

        if s_start > current_start and s_end < end_time:
            if (s_end - s_start) >= min_silence_to_cut:
                relevant_silences.append((s_start, s_end))

    if current_start >= end_time:
        return [(start_time, end_time)]

    cursor = current_start
    for s_start, s_end in relevant_silences:
        if s_start > cursor + 0.3:
            pieces.append((round(cursor, 2), round(s_start, 2)))
        cursor = s_end

    if cursor < end_time - 0.3:
        pieces.append((round(cursor, 2), round(end_time, 2)))

    if not pieces:
        pieces = [(current_start, end_time)]

    return pieces


def _cut_single_clip(
    video_path: str,
    clip: ClipInfo,
    output_dir: str,
    silence_segments: list[dict],
    remove_dead_air: bool,
    video_codec: str = "",
) -> str:
    """
    Cut a single clip with FFmpeg:
    - Uses fast multi-input seeking (-ss before -i) so it NEVER decodes from 0:00.
    - Uses ultra-fast tuned x264 parameters for 3x faster encoding on cloud & local CPUs.
    """
    filename = f"clip_{clip.rank:02d}_score{clip.virality_score}.mp4"
    output_path = os.path.join(output_dir, filename)

    pieces = [(clip.start_time, clip.end_time)]
    if remove_dead_air and silence_segments:
        pieces = _compute_active_subsegments(
            clip.start_time,
            clip.end_time,
            silence_segments,
            min_silence_to_cut=0.8,
        )

    cut_success = False
    scale_filter = _get_scale_filter()

    # Fast Multi-Input Splice Cut (when dead-air pauses are excised)
    # Uses -ss {p_start} -t {dur} BEFORE each -i so FFmpeg jumps directly to each speech piece in 0.05s!
    if len(pieces) > 1:
        logger.info(
            f"Clip #{clip.rank}: Fast-seeking & splicing {len(pieces)} speech chunks: {pieces}"
        )
        try:
            cmd = ["ffmpeg", "-y", "-nostats"]
            filter_parts = []
            inputs_concat = ""

            for idx, (p_start, p_end) in enumerate(pieces):
                dur = max(0.2, round(p_end - p_start, 2))
                cmd.extend(["-ss", str(p_start), "-t", str(dur), "-i", video_path])
                filter_parts.append(
                    f"[{idx}:v]{scale_filter}[v{idx}];"
                    f"[{idx}:a]aresample=async=1:first_pts=0,asetpts=PTS-STARTPTS[a{idx}]"
                )
                inputs_concat += f"[v{idx}][a{idx}]"

            concat_filter = (
                f"{';'.join(filter_parts)};"
                f"{inputs_concat}concat=n={len(pieces)}:v=1:a=1[outv][outa]"
            )

            cmd.extend([
                "-filter_complex", concat_filter,
                "-map", "[outv]",
                "-map", "[outa]",
                "-c:v", "libx264",
                "-preset", "ultrafast",
                "-x264-params", "ref=1:me=dia:subme=2:trellis=0:aq-mode=1:bframes=0:rc-lookahead=0:sync-lookahead=0:sliced-threads=0",
                "-pix_fmt", "yuv420p",
                "-crf", "21",
                "-maxrate", "4500k",
                "-bufsize", "9000k",
                "-g", "60",
                "-keyint_min", "30",
                "-c:a", "aac",
                "-b:a", "192k",
                "-movflags", "+faststart",
                output_path,
            ])

            result = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
            if result.returncode == 0 and os.path.exists(output_path) and os.path.getsize(output_path) > 1000:
                cut_success = True
                total_dur = sum(p_end - p_start for p_start, p_end in pieces)
                clip.duration = round(total_dur, 2)
            else:
                logger.warning(f"Multi-input concat fallback for #{clip.rank}")
        except Exception as e:
            logger.warning(f"Error during dead-air splicing for clip #{clip.rank}: {e}")

    # Fast path: keyframe-snapped stream copy (no video re-encode, ~1s per clip).
    # Only for single-piece cuts of browser-safe H.264 sources when enabled.
    if not cut_success and len(pieces) == 1 and _use_stream_copy(video_codec):
        cut_success = _stream_copy_cut(video_path, clip, pieces[0], output_path)

    # Single-piece cut: Ultra-fast zero-B-frame IDR re-encode (0.000s start keyframe, zero Open-GOP freeze, exact start & end sync)
    if not cut_success:
        p_start = pieces[0][0] if pieces else clip.start_time
        p_end = pieces[-1][1] if pieces else clip.end_time
        end_target = round(p_end + 0.25, 2)
        duration = max(0.5, round(end_target - p_start, 2))

        logger.info(
            f"Cutting exact IDR-synced clip #{clip.rank}: {p_start:.2f}s - {end_target:.2f}s ({duration:.2f}s) -> {filename}"
        )

        cmd = [
            "ffmpeg",
            "-y",
            "-nostats",
            "-threads", "2",
            "-ss", str(p_start),
            "-t", str(duration),
            "-i", video_path,
            "-vf", scale_filter,
            "-af", "aresample=async=1:first_pts=0,asetpts=PTS-STARTPTS",
            "-c:v", "libx264",
            "-preset", "ultrafast",
            "-x264-params", "ref=1:me=dia:subme=2:trellis=0:aq-mode=1:bframes=0:rc-lookahead=0:sync-lookahead=0:sliced-threads=0",
            "-pix_fmt", "yuv420p",
            "-crf", "21",
            "-maxrate", "4500k",
            "-bufsize", "9000k",
            "-g", "60",
            "-keyint_min", "30",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            output_path,
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
        if result.returncode != 0:
            logger.error(f"FFmpeg error for clip #{clip.rank}: {result.stderr[-500:]}")
            raise RuntimeError(f"Failed to cut clip #{clip.rank}: {result.stderr[-200:]}")

        clip.duration = round(duration, 2)

    clip.filename = filename
    logger.info(f"Clip #{clip.rank} ready: {filename}")
    return filename


def cut_clips(
    video_path: str,
    clips: list[ClipInfo],
    output_dir: str,
    silence_segments: list[dict] = None,
    remove_dead_air: bool = True,
    progress_callback: Optional[Callable[[int, int], None]] = None,
) -> list[str]:
    """
    Cut all clips with live per-clip progress updates and smart worker scaling.
    Uses 4 parallel workers on multi-core local PCs and 1 worker on Render cloud.
    """
    os.makedirs(output_dir, exist_ok=True)
    video_codec = get_video_codec(video_path)
    total = len(clips)

    # Detect if running on Render constrained cloud container vs multi-core PC
    is_render_cloud = bool(os.environ.get("RENDER"))
    cpu_count = os.cpu_count() or 2
    max_workers = 1 if is_render_cloud else min(4, max(1, cpu_count // 2), max(1, total))

    logger.info(
        f"Cutting {total} clips (codec={video_codec}, workers={max_workers}, cloud={is_render_cloud})..."
    )

    filenames = [None] * total
    completed_count = 0

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        future_to_idx = {
            executor.submit(
                _cut_single_clip,
                video_path,
                clip,
                output_dir,
                silence_segments,
                remove_dead_air,
                video_codec,
            ): idx
            for idx, clip in enumerate(clips)
        }
        from concurrent.futures import as_completed
        for future in as_completed(future_to_idx):
            idx = future_to_idx[future]
            filenames[idx] = future.result()
            completed_count += 1
            if progress_callback:
                try:
                    progress_callback(completed_count, total)
                except Exception:
                    pass

    return filenames
