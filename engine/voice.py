"""Reads script.json aloud and records when every line and word starts.

Delivery is set in script.json, on a line or on its "parts" (split at a comma or full stop):
speed (line only), pause (seconds of silence after), pitch (semitones, or [start, end] for a glide), gain_db.
"""

import json

import numpy as np
import soundfile as sf

SR = 24000


def shift(a, pitch):
    """Moves the pitch, or glides it from pitch[0] to pitch[1]. Higher also means slightly shorter."""
    lo, hi = pitch if isinstance(pitch, list) else (pitch, pitch)
    if not lo and not hi:
        return a
    n, up = len(a), 4
    fine = np.fft.irfft(np.fft.rfft(a), n * up) * up  # finer samples, so reading between them stays clean
    pos = np.concatenate([[0], np.cumsum(2 ** (np.linspace(lo, hi, 2 * n) / 12))])
    pos = pos[pos < n - 1]
    return np.interp(pos * up, np.arange(n * up), fine)


def silences(a, least=0.05):
    """Quiet stretches inside a clip as (start, end) samples."""
    hop = SR // 200
    loud = np.array([np.abs(a[i : i + hop]).max() > 0.02 for i in range(0, len(a), hop)])
    out, i = [], 0
    while i < len(loud):
        j = i
        while j < len(loud) and not loud[j]:
            j += 1
        if j - i >= least * 200 and i > 0 and j < len(loud):
            out.append((i * hop, j * hop))
        i = max(j, i + 1)
    return out


def split(a, texts):
    """Cuts a clip at the silences between its parts. Returns the clips and the natural gap after each."""
    clips, gaps, start = [], [], 0
    done, total = 0, sum(len(x) + 3 for x in texts)
    quiet = silences(a)
    for k, x in enumerate(texts[:-1]):
        done += len(x) + 3
        want = done / total * len(a)
        left = [q for q in quiet if q[0] > start]
        if len(left) < len(texts) - 1 - k:
            raise ValueError(f"No pause was spoken after {x!r}. Split the line only at a comma or full stop.")
        q = max(left, key=lambda q: (q[1] - q[0]) - 0.35 * abs((q[0] + q[1]) / 2 - want))
        clips.append(a[start : q[0]])
        gaps.append((q[1] - q[0]) / SR)
        start = q[1]
    return clips + [a[start:]], gaps + [0]


def word_times(text, start, length):
    """Estimated start of each word, from its length."""
    w = text.split(" ")
    size = [len(x) + 1.5 + (4 if x[-1] in ".," else 0) for x in w]
    total = sum(size) - (4 if w[-1][-1] in ".," else 0)
    return [round(start + sum(size[:i]) / total * length, 3) for i in range(len(w))]


def perform(a, line):
    """Applies the delivery of one line. Returns the audio and the start of every word in it."""
    parts = line.get("parts") or [{"text": line["text"]}]
    if " ".join(q["text"] for q in parts) != line["text"]:
        raise ValueError(f"The parts of line {line['id']} do not add up to its text")
    clips, gaps = split(a, [q["text"] for q in parts])
    out, words, n = [], [], 0
    for i, (q, clip) in enumerate(zip(parts, clips)):
        clip = shift(clip, q.get("pitch", line.get("pitch", 0)))
        clip = clip * 10 ** (q.get("gain_db", line.get("gain_db", 0)) / 20)
        fade = np.linspace(0, 1, min(len(clip) // 2, 120))
        clip[: len(fade)] *= fade
        clip[len(clip) - len(fade) :] *= fade[::-1]
        words += word_times(q["text"], n / SR, len(clip) / SR)
        out.append(clip)
        n += len(clip)
        if i < len(parts) - 1:
            gap = np.zeros(int(q.get("pause", gaps[i]) * SR))
            out.append(gap)
            n += len(gap)
    return np.concatenate(out), words


def narrate(script, build, models):
    from kokoro_onnx import Kokoro

    k = Kokoro(str(models / "kokoro.onnx"), str(models / "voices.bin"))
    t = 0.1
    out, lines = [np.zeros(int(t * SR))], []
    for l in script["lines"]:
        a, _ = k.create(l["text"], voice=script["voice"], speed=l.get("speed", script["speed"]), lang=script["lang"])
        loud = np.where(np.abs(a) > 0.012)[0]
        a = a[max(0, loud[0] - 480) : loud[-1] + 1400]  # trim silence
        a, words = perform(a, l)
        gap = np.zeros(int(l["pause"] * SR))
        lines.append(dict(s=l["scene"], id=l["id"], x=l["text"], a=round(t, 3), b=round(t + len(a) / SR, 3)))
        if l.get("parts"):
            lines[-1]["w"] = [round(t + w, 3) for w in words]
        out += [a, gap]
        t += (len(a) + len(gap)) / SR
    voice = np.concatenate(out)
    voice *= min(1, 0.98 / np.abs(voice).max())  # one level for the whole file, so loud and quiet lines stay apart
    sf.write(build / "voice.wav", voice, SR)
    d = json.dumps(dict(dur=t, anchors=script.get("anchors", []), lines=lines))
    (build / "timing.json").write_text(d, encoding="utf8")
    (build / "timing.js").write_text("const T=" + d, encoding="utf8")
    return t
