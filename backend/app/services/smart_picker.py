"""
Smart clip picker: finds any clip-worthy moment, for free.

Order (each step only runs if the one before it fails or is unavailable):
    1. Gemini (free tier)   - reads the whole transcript + audio hype hints
    2. Groq LLM (free tier) - backup brain; skipped for very long transcripts
    3. Local engine          - keyword + audio-energy scoring, always works

Every AI answer is checked before use: times must be numbers inside the video,
clips are snapped to whole sentences, lengths must be sensible, overlaps are
removed. Anything that fails the checks is dropped; if nothing survives, the
next step runs.

Set SMART_PICKS=off to go back to the previous picker with no code change.
"""

import json
import logging
import math
import urllib.error
import urllib.request
from typing import Optional

from app.config import settings
from app.models import ClipInfo
from app.services.analyzer import (
    analyze_transcript,
    analyze_transcript_heuristic,
    extract_clip_transcript,
    _snap_clip_to_complete_sentences,
)

logger = logging.getLogger(__name__)

CATEGORIES = [
    "Funny", "Hot Take", "Shocking", "Emotional", "Story",
    "Hype", "Lesson", "Debate", "Relatable", "Satisfying",
]

DEFAULT_GEMINI_MODELS = "gemini-flash-latest,gemini-2.5-flash,gemini-2.0-flash"
DEFAULT_GROQ_MODELS = "llama-3.3-70b-versatile,openai/gpt-oss-120b"
MAX_CLIPS = 6          # "Auto": the best 3-6
MAX_CLIPS_LIMIT = 10   # highest choice offered; keeps AI answers small for free tiers
SECONDS_PER_CLIP = 90  # length cap: about 1 clip per 1.5 minutes of video


def resolve_max_clips(requested, video_duration: float) -> int:
    """
    Turn the user's "up to N clips" choice into a safe number.
    None/0/invalid = Auto (6). Otherwise 1-10, and never more than the video can
    honestly hold (about 1 per 1.5 minutes, minimum 3) so short videos aren't padded.
    """
    try:
        n = int(requested) if requested is not None else 0
    except (TypeError, ValueError):
        n = 0
    if n <= 0:
        return MAX_CLIPS
    n = min(n, MAX_CLIPS_LIMIT)
    length_cap = max(3, int((video_duration or 0) // SECONDS_PER_CLIP))
    return max(1, min(n, length_cap))


class AIRequestError(Exception):
    def __init__(self, message: str, status: Optional[int] = None):
        super().__init__(message)
        self.status = status


# ─── HTTP helper (no extra packages) ────────────────────────────────────────

def _post_json(url: str, payload: dict, headers: dict, timeout: float) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url, data=data, method="POST",
        headers={"Content-Type": "application/json", **headers},
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = ""
        try:
            body = e.read().decode("utf-8", "ignore")[:300]
        except Exception:
            pass
        raise AIRequestError(f"HTTP {e.code}: {body}", status=e.code)
    except Exception as e:
        raise AIRequestError(str(e))


# ─── Prompt ─────────────────────────────────────────────────────────────────

def _format_transcript(segments: list[dict]) -> str:
    lines = []
    for s in segments:
        text = str(s.get("text", "")).strip()
        if text:
            lines.append(f"[{float(s['start']):.1f}-{float(s['end']):.1f}] {text}")
    return "\n".join(lines)


def _format_energy(events: list[dict]) -> str:
    if not events:
        return "(none detected)"
    return "\n".join(
        f"- {ev['start']:.1f}s to {ev['end']:.1f}s: +{ev['boost_db']:.0f} dB louder than normal"
        for ev in events
    )


def build_prompt(segments, video_duration, energy_events, min_dur, max_dur, max_clips=MAX_CLIPS) -> str:
    low = min(3, max_clips)
    count_text = f"{low} to {max_clips}" if max_clips > low else f"up to {max_clips}"
    return f"""You are a top short-form video editor who clips podcasts, livestreams, vlogs and lifestyle videos for TikTok, Reels and YouTube Shorts.

Find {count_text} moments in this video that people would actually stop scrolling for. Only include genuinely good moments: returning fewer is better than padding with weak ones.

Clip-worthy moments can be ANY of these: {", ".join(CATEGORIES)}.
Examples: a joke that lands, a big reaction, a spicy opinion, a surprising reveal, an emotional confession, a complete short story, a hype moment, a heated disagreement, something relatable, or a useful lesson.

VIDEO LENGTH: {video_duration:.1f} seconds

AUDIO ENERGY SPIKES (sudden loud moments: often laughing, yelling, crowd or hype; strong hints, not guarantees):
{_format_energy(energy_events)}

TRANSCRIPT ([start-end seconds] text). It may be in any language, including Tagalog or Taglish:
{_format_transcript(segments)}

RULES:
1. Each clip must be {min_dur} to {max_dur} seconds long.
2. Use start/end times taken from the transcript timestamps. Start at the beginning of a sentence; end only after the thought is finished. Never cut a sentence in half.
3. A clip must make sense on its own to someone who never saw the full video: include the setup AND the payoff.
4. Clips must not overlap.
5. Rank by how likely people are to watch to the end and share. Be honest with scores (50-99).
6. Write the title in the same language the speaker uses.

Return ONLY this JSON object:
{{"clips": [{{"start_time": 45.2, "end_time": 75.8, "category": "Funny", "title": "Short punchy title", "hook": "The first line that grabs attention", "reason": "Why people will watch this", "virality_score": 88}}]}}"""


# ─── AI providers ───────────────────────────────────────────────────────────

def _model_list(value: str, default: str) -> list[str]:
    return [m.strip() for m in (value or default).split(",") if m.strip()]


def ask_gemini(prompt: str, api_key: str, timeout: float) -> list[dict]:
    last_err: Optional[AIRequestError] = None
    for model in _model_list(settings.GEMINI_MODEL, DEFAULT_GEMINI_MODELS):
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"responseMimeType": "application/json", "temperature": 0.4},
        }
        try:
            logger.info(f"Smart picker: asking Gemini ({model})...")
            data = _post_json(url, payload, {"x-goog-api-key": api_key}, timeout)
            text = data["candidates"][0]["content"]["parts"][0]["text"]
            return _parse_clips_json(text)
        except AIRequestError as e:
            last_err = e
            # Model name not available on this key: try the next one. Anything else (limit hit, bad key): stop.
            if e.status in (400, 404) and "model" in str(e).lower():
                logger.info(f"Gemini model {model} not available, trying next...")
                continue
            raise
        except (KeyError, IndexError, TypeError) as e:
            raise AIRequestError(f"Unexpected Gemini response shape: {e}")
    raise last_err or AIRequestError("No Gemini model available")


def ask_groq(prompt: str, api_key: str, timeout: float) -> list[dict]:
    last_err: Optional[AIRequestError] = None
    for model in _model_list(settings.GROQ_LLM_MODEL, DEFAULT_GROQ_MODELS):
        payload = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.4,
            "response_format": {"type": "json_object"},
        }
        try:
            logger.info(f"Smart picker: asking Groq ({model})...")
            data = _post_json(
                "https://api.groq.com/openai/v1/chat/completions",
                payload, {"Authorization": f"Bearer {api_key}"}, timeout,
            )
            text = data["choices"][0]["message"]["content"]
            return _parse_clips_json(text)
        except AIRequestError as e:
            last_err = e
            if e.status in (400, 404) and "model" in str(e).lower():
                logger.info(f"Groq model {model} not available, trying next...")
                continue
            raise
        except (KeyError, IndexError, TypeError) as e:
            raise AIRequestError(f"Unexpected Groq response shape: {e}")
    raise last_err or AIRequestError("No Groq model available")


def _parse_clips_json(text: str) -> list[dict]:
    text = (text or "").strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:]
    data = json.loads(text)
    if isinstance(data, dict):
        data = data.get("clips", [])
    if not isinstance(data, list):
        raise AIRequestError("AI answer was not a list of clips")
    return [c for c in data if isinstance(c, dict)]


# ─── Checking AI answers ────────────────────────────────────────────────────

def _to_float(value) -> Optional[float]:
    try:
        f = float(value)
        return f if math.isfinite(f) else None
    except (TypeError, ValueError):
        return None


def _normalize_category(value) -> str:
    raw = str(value or "").strip().lower()
    for cat in CATEGORIES:
        if raw == cat.lower() or raw.replace("-", " ") == cat.lower():
            return cat
    return ""


def validate_ai_clips(raw_clips, segments, video_duration, min_dur, max_dur, words=None, max_clips=MAX_CLIPS) -> list[ClipInfo]:
    """Keep only clips that are safe to cut; snap them to whole sentences."""
    accepted: list[dict] = []
    for raw in raw_clips or []:
        start = _to_float(raw.get("start_time"))
        end = _to_float(raw.get("end_time"))
        if start is None or end is None:
            continue
        start = max(0.0, start)
        end = min(video_duration, end)
        if end - start < 3.0:
            continue

        s, e = _snap_clip_to_complete_sentences(start, end, segments, video_duration, max_dur)
        dur = e - s
        if dur < max(5.0, min_dur - 5) or dur > max_dur + 12:
            continue

        score = _to_float(raw.get("virality_score"))
        score = int(min(99, max(50, round(score)))) if score is not None else 80

        overlaps = False
        for other in accepted:
            inter = min(e, other["end"]) - max(s, other["start"])
            if inter > 0 and inter > min(dur, other["end"] - other["start"]) * 0.30:
                overlaps = True
                if score > other["score"]:
                    other.update(start=s, end=e, score=score, raw=raw)
                break
        if not overlaps:
            accepted.append({"start": s, "end": e, "score": score, "raw": raw})

    accepted.sort(key=lambda a: a["score"], reverse=True)
    clips: list[ClipInfo] = []
    for rank, a in enumerate(accepted[:max_clips], 1):
        raw = a["raw"]
        s, e = a["start"], a["end"]
        transcript = extract_clip_transcript(segments, s, e, words)
        title = str(raw.get("title") or "").strip()[:120] or (transcript[:60] + "...")
        hook = str(raw.get("hook") or "").strip()
        reason = str(raw.get("reason") or "").strip()[:300] or "Picked by AI as a stand-out moment."
        clips.append(ClipInfo(
            rank=rank,
            virality_score=a["score"],
            title=title,
            description=hook or transcript,
            transcript=transcript,
            start_time=round(s, 2),
            end_time=round(e, 2),
            duration=round(e - s, 2),
            reason=reason,
            category=_normalize_category(raw.get("category")),
            thumbnail_time=round(s + (e - s) / 2, 2),
        ))
    return clips


# ─── Main entry ─────────────────────────────────────────────────────────────

def pick_clips(
    segments: list[dict],
    video_duration: float,
    silence_segments: list[dict],
    gemini_key: str = "",
    groq_key: str = "",
    min_duration: Optional[int] = None,
    max_duration: Optional[int] = None,
    words: Optional[list[dict]] = None,
    energy_events: Optional[list[dict]] = None,
    max_clips: int = MAX_CLIPS,
) -> tuple[list[ClipInfo], str]:
    """Return (clips, engine) where engine is gemini, groq, local or legacy."""
    min_dur = min_duration or settings.TARGET_CLIP_DURATION_MIN
    max_dur = max_duration or settings.TARGET_CLIP_DURATION_MAX

    if (settings.SMART_PICKS or "on").strip().lower() == "off":
        logger.info("SMART_PICKS=off: using the previous clip picker.")
        clips = analyze_transcript(
            segments, video_duration, silence_segments, api_key=gemini_key,
            min_duration=min_dur, max_duration=max_dur, words=words,
        )
        return clips[:max_clips], "legacy"

    energy_events = energy_events or []
    prompt = build_prompt(segments, video_duration, energy_events, min_dur, max_dur, max_clips)
    timeout = float(settings.AI_PICK_TIMEOUT)

    if gemini_key:
        try:
            raw = ask_gemini(prompt, gemini_key, timeout)
            clips = validate_ai_clips(raw, segments, video_duration, min_dur, max_dur, words, max_clips)
            if clips:
                logger.info(f"Smart picker: Gemini picked {len(clips)} clip(s).")
                return clips, "gemini"
            logger.warning("Smart picker: Gemini answer had no usable clips; trying next option.")
        except Exception as e:
            logger.warning(f"Smart picker: Gemini unavailable ({e}); trying next option.")

    if groq_key:
        est_tokens = len(prompt) // 4
        if est_tokens > settings.GROQ_MAX_PROMPT_TOKENS:
            logger.info(
                f"Smart picker: transcript too long for Groq free tier (~{est_tokens} tokens); skipping Groq."
            )
        else:
            try:
                raw = ask_groq(prompt, groq_key, timeout)
                clips = validate_ai_clips(raw, segments, video_duration, min_dur, max_dur, words, max_clips)
                if clips:
                    logger.info(f"Smart picker: Groq picked {len(clips)} clip(s).")
                    return clips, "groq"
                logger.warning("Smart picker: Groq answer had no usable clips; using local engine.")
            except Exception as e:
                logger.warning(f"Smart picker: Groq unavailable ({e}); using local engine.")

    clips = analyze_transcript_heuristic(
        segments, video_duration, silence_segments, min_dur, max_dur,
        words=words, energy_events=energy_events, smart=True, max_clips=max_clips,
    )
    logger.info(f"Smart picker: local engine picked {len(clips)} clip(s).")
    return clips, "local"
