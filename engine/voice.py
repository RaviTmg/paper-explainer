"""Reads script.json aloud and records when every line and word starts.

Delivery is set in script.json, on a line or on its "parts", which are spoken one by one:
speed, pause (seconds of silence after), pitch (semitones, or a list such as [0, 0, 3] for a glide), gain_db,
melody (1 is the voice as it is, 1.6 moves up and down more; also for the whole script),
ending (semitones above the middle where the phrase should end, so a question rises).
"""

import json

import numpy as np
import soundfile as sf

SR = 24000


def bend(f0, pitch=0, melody=1, ending=None):
    """Redraws a pitch curve (Hz, 0 where there is no voice). Progress runs over the voiced sound only."""
    on = np.where(f0 > 0)[0]
    if len(on) < 5:
        return f0
    semi = 12 * np.log2(f0[on])
    mid = np.median(semi)
    x = (on - on[0]) / max(1, on[-1] - on[0])
    move = semi - mid
    new = np.where(move > 0, move * melody, move)  # only upwards: lower than its own low notes, the voice growls
    if ending is not None:  # leave the voice's own fall and glide to this height above the middle
        near = new[(x > 0.45) & (x < 0.6)]
        start = np.median(near) if len(near) else np.interp(0.55, x, new)  # not one frame: it may be a short peak
        k = np.clip((x - 0.55) / 0.4, 0, 1)
        k = k * k * (3 - 2 * k)
        new = np.where(x > 0.55, start + (ending - start) * k, new)
    points = pitch if isinstance(pitch, list) else [pitch, pitch]
    new = new + np.interp(x, np.linspace(0, 1, len(points)), points)
    w = min(9, len(new) // 2 * 2 - 1)  # 45 ms of smoothing, so no step is left where a glide begins
    new = np.convolve(np.pad(new, w // 2, mode="edge"), np.ones(w) / w, "valid")
    out = np.zeros_like(f0)
    out[on] = np.clip(2 ** ((mid + new) / 12), 75, 330)
    return out


def shift(a, pitch=0, melody=1, ending=None):
    """Changes the melody of a clip, and keeps its length and the sound of the voice."""
    if pitch == 0 and melody == 1 and ending is None:
        return a
    import pyworld as pw

    a = np.ascontiguousarray(a, dtype=np.float64)
    f0, t = pw.harvest(a, SR, f0_floor=60, f0_ceil=400)
    tone, breath = pw.cheaptrick(a, f0, t, SR), pw.d4c(a, f0, t, SR)
    out = pw.synthesize(bend(f0, pitch, melody, ending), tone, breath, SR)[: len(a)]
    if ending is not None:  # a voice fades at the end; lift it so the glide is heard
        out *= 10 ** (np.interp(np.linspace(0, 1, len(out)), [0, 0.5, 0.8, 1], [0, 0, 4, 4]) / 20)
    return out


def word_times(text, start, length):
    """Estimated start of each word, from its length."""
    w = text.split(" ")
    size = [len(x) + 1.5 + (4 if x[-1] in ".," else 0) for x in w]
    total = sum(size) - (4 if w[-1][-1] in ".," else 0)
    return [round(start + sum(size[:i]) / total * length, 3) for i in range(len(w))]


def trim(a):
    loud = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, loud[0] - 480) : loud[-1] + 1400]


def perform(speak, line, melody=1):
    """Speaks one line with its delivery. Returns the audio, the start of every part and of every word."""
    parts = line.get("parts") or [line]
    if " ".join(q["text"] for q in parts) != line["text"]:
        raise ValueError(f"The parts of line {line['id']} do not add up to its text")
    out, starts, words, n = [], [], [], 0
    for i, q in enumerate(parts):
        get = lambda key, other=0: q.get(key, line.get(key, other))
        clip = trim(speak(q["text"], get("speed")))
        clip = shift(clip, get("pitch"), get("melody", melody), get("ending", None)) * 10 ** (get("gain_db") / 20)
        fade = np.linspace(0, 1, min(len(clip) // 2, 120))
        clip[: len(fade)] *= fade
        clip[len(clip) - len(fade) :] *= fade[::-1]
        starts.append(n / SR)
        words += word_times(q["text"], n / SR, len(clip) / SR)
        out.append(clip)
        n += len(clip)
        if i < len(parts) - 1:
            gap = np.zeros(int(q.get("pause", 0.2) * SR))
            out.append(gap)
            n += len(gap)
    return np.concatenate(out), starts, words


def narrate(script, build, models):
    from kokoro_onnx import Kokoro

    k = Kokoro(str(models / "kokoro.onnx"), str(models / "voices.bin"))

    def speak(text, speed):
        return k.create(text, voice=script["voice"], speed=speed or script["speed"], lang=script["lang"])[0]

    t = 0.1
    out, lines = [np.zeros(int(t * SR))], []
    for l in script["lines"]:
        a, starts, words = perform(speak, l, script.get("melody", 1))
        gap = np.zeros(int(l["pause"] * SR))
        lines.append(dict(s=l["scene"], id=l["id"], x=l["text"], a=round(t, 3), b=round(t + len(a) / SR, 3)))
        if l.get("parts"):
            lines[-1]["p"] = [round(t + x, 3) for x in starts]
            lines[-1]["w"] = [round(t + x, 3) for x in words]
        out += [a, gap]
        t += (len(a) + len(gap)) / SR
    voice = np.concatenate(out)
    voice *= min(1, 0.98 / np.abs(voice).max())  # one level for the whole file, so loud and quiet lines stay apart
    sf.write(build / "voice.wav", voice, SR)
    d = json.dumps(dict(dur=t, anchors=script.get("anchors", []), lines=lines))
    (build / "timing.json").write_text(d, encoding="utf8")
    (build / "timing.js").write_text("const T=" + d, encoding="utf8")
    return t
