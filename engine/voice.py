"""Reads script.json aloud and records when every line and word starts.

Delivery is set in script.json, on a line or on its "parts", which are spoken one by one:
speed, pause (seconds of silence after), pitch (semitones, or a list such as [0, 0, 3] for a glide), gain_db.
"""

import json

import numpy as np
import soundfile as sf

SR = 24000


def shift(a, pitch):
    """Moves the pitch, or glides it through a list of pitches. Higher also means slightly shorter."""
    points = pitch if isinstance(pitch, list) else [pitch, pitch]
    if not any(points):
        return a
    n, up = len(a), 4
    fine = np.fft.irfft(np.fft.rfft(a), n * up) * up  # finer samples, so reading between them stays clean
    pos = np.concatenate([[0], np.cumsum(2 ** (np.interp(np.linspace(0, 1, 2 * n), np.linspace(0, 1, len(points)), points) / 12))])
    pos = pos[pos < n - 1]
    return np.interp(pos * up, np.arange(n * up), fine)


def word_times(text, start, length):
    """Estimated start of each word, from its length."""
    w = text.split(" ")
    size = [len(x) + 1.5 + (4 if x[-1] in ".," else 0) for x in w]
    total = sum(size) - (4 if w[-1][-1] in ".," else 0)
    return [round(start + sum(size[:i]) / total * length, 3) for i in range(len(w))]


def trim(a):
    loud = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, loud[0] - 480) : loud[-1] + 1400]


def perform(speak, line):
    """Speaks one line with its delivery. Returns the audio, the start of every part and of every word."""
    parts = line.get("parts") or [line]
    if " ".join(q["text"] for q in parts) != line["text"]:
        raise ValueError(f"The parts of line {line['id']} do not add up to its text")
    out, starts, words, n = [], [], [], 0
    for i, q in enumerate(parts):
        get = lambda key: q.get(key, line.get(key, 0))
        clip = shift(trim(speak(q["text"], get("speed"))), get("pitch")) * 10 ** (get("gain_db") / 20)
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
        a, starts, words = perform(speak, l)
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
