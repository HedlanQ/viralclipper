"""
Audio hype detector.

Finds moments where the audio suddenly gets much louder than normal speech:
laughing, yelling, crowd reactions, hype. ffmpeg measures loudness once per
second (in C, so it stays light on Render's small CPU), then we flag seconds
that jump well above the video's typical level and group them into events.

Fail-safe: any problem returns an empty list and the pipeline carries on.
"""

import logging
import re
import statistics
import subprocess

logger = logging.getLogger(__name__)

# A second counts as a spike when it is this many dB above the video's median loudness.
SPIKE_ABOVE_MEDIAN_DB = 6.0
# Ignore near-silent audio entirely (e.g. a quiet room tone).
MIN_ABSOLUTE_DB = -45.0
# Merge spikes closer than this many seconds into one event.
MERGE_GAP_SECONDS = 2.0
# Keep at most this many events (strongest first), so prompts stay small.
MAX_EVENTS = 20

_RMS_RE = re.compile(r"lavfi\.astats\.Overall\.RMS_level=(-?[\d.]+|-inf|inf|nan)")
_PTS_RE = re.compile(r"pts_time:([\d.]+)")


def measure_loudness_per_second(media_path: str, timeout: float = 180.0) -> list[tuple[float, float]]:
    """
    Return [(second_start, rms_db), ...] for the first audio track, one entry per second.
    Returns [] if the file has no audio or ffmpeg fails.
    """
    cmd = [
        "ffmpeg",
        "-nostats",
        "-hide_banner",
        "-i", media_path,
        "-vn",
        "-map", "0:a:0?",
        "-ac", "1",
        "-af",
        "aresample=8000,asetnsamples=n=8000:p=0,"
        "astats=metadata=1:reset=1,"
        "ametadata=print:key=lavfi.astats.Overall.RMS_level:file=-",
        "-f", "null",
        "-",
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
    except Exception as e:
        logger.warning(f"Audio loudness scan failed: {e}")
        return []
    if res.returncode != 0:
        logger.warning(f"Audio loudness scan exited with code {res.returncode}")
        return []

    points: list[tuple[float, float]] = []
    current_t = None
    for line in res.stdout.splitlines():
        m_t = _PTS_RE.search(line)
        if m_t:
            current_t = float(m_t.group(1))
            continue
        m_v = _RMS_RE.search(line)
        if m_v and current_t is not None:
            raw = m_v.group(1)
            if raw in ("-inf", "nan"):
                db = -120.0
            elif raw == "inf":
                continue
            else:
                db = float(raw)
            points.append((round(current_t, 2), db))
            current_t = None
    return points


def find_energy_spikes(points: list[tuple[float, float]]) -> list[dict]:
    """
    Turn per-second loudness into hype events:
    [{"start": 271.0, "end": 275.0, "peak_db": -12.3, "boost_db": 11.8}, ...]
    sorted by time. boost_db = how far the peak sits above the video's median loudness.
    """
    audible = [db for _, db in points if db > MIN_ABSOLUTE_DB]
    if len(audible) < 10:
        return []

    median_db = statistics.median(audible)
    threshold = median_db + SPIKE_ABOVE_MEDIAN_DB

    events: list[dict] = []
    for t, db in points:
        if db < threshold or db < MIN_ABSOLUTE_DB:
            continue
        if events and t - events[-1]["end"] <= MERGE_GAP_SECONDS:
            ev = events[-1]
            ev["end"] = t + 1.0
            ev["peak_db"] = max(ev["peak_db"], db)
        else:
            events.append({"start": t, "end": t + 1.0, "peak_db": db})

    for ev in events:
        ev["boost_db"] = round(ev["peak_db"] - median_db, 1)
        ev["peak_db"] = round(ev["peak_db"], 1)
        ev["start"] = round(ev["start"], 1)
        ev["end"] = round(ev["end"], 1)

    strongest = sorted(events, key=lambda e: e["boost_db"], reverse=True)[:MAX_EVENTS]
    return sorted(strongest, key=lambda e: e["start"])


def detect_energy_spikes(media_path: str) -> list[dict]:
    """Full scan: measure loudness, then return hype events. Never raises."""
    try:
        points = measure_loudness_per_second(media_path)
        events = find_energy_spikes(points)
        logger.info(f"Audio hype scan: {len(points)}s measured, {len(events)} energy spike(s) found")
        return events
    except Exception as e:
        logger.warning(f"Audio hype scan skipped: {e}")
        return []


def energy_boost_for_window(events: list[dict], start: float, end: float) -> float:
    """Strongest boost_db of any event overlapping [start, end], or 0.0."""
    best = 0.0
    for ev in events or []:
        if ev["end"] > start and ev["start"] < end:
            best = max(best, float(ev.get("boost_db", 0.0)))
    return best
