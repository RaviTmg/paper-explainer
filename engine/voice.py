"""Reads script.json aloud and records when every line and word starts.

Delivery is set in script.json, on a line or on its "parts", which are spoken one by one:
speed, pause (seconds of silence after), pitch (semitones, or a list such as [0, 0, 3] for a glide), gain_db,
melody (1 is the voice as it is, 1.6 moves up and down more; also for the whole script),
ending (semitones above the middle where the phrase should end, so a question rises),
stress (one word to lean on, on a line without parts or on a part).
"""

import json
import subprocess

import numpy as np
import soundfile as sf

SR = 24000


def bend(f0, pitch=0, melody=1, ending=None, bump=None):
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
    if bump is not None:
        new = new + 2.5 * bump[on]
    w = min(9, len(new) // 2 * 2 - 1)  # 45 ms of smoothing, so no step is left where a glide begins
    new = np.convolve(np.pad(new, w // 2, mode="edge"), np.ones(w) / w, "valid")
    out = np.zeros_like(f0)
    out[on] = np.clip(2 ** ((mid + new) / 12), 75, 330)
    return out


def shift(a, pitch=0, melody=1, ending=None, stress_at=None):
    """Changes the melody of a clip, and keeps its length and the sound of the voice."""
    if pitch == 0 and melody == 1 and ending is None and stress_at is None:
        return a
    import pyworld as pw

    a = np.ascontiguousarray(a, dtype=np.float64)
    f0, t = pw.harvest(a, SR, f0_floor=60, f0_ceil=400)
    tone, breath = pw.cheaptrick(a, f0, t, SR), pw.d4c(a, f0, t, SR)
    near = lambda times: np.exp(-(((times - stress_at) / 0.12) ** 2))  # 1 at the stressed word, 0 away from it
    bump = None if stress_at is None else near(t)
    out = pw.synthesize(bend(f0, pitch, melody, ending, bump), tone, breath, SR)[: len(a)]
    if bump is not None:
        out *= 10 ** (2.5 * near(np.arange(len(out)) / SR) / 20)
    if ending is not None:  # a voice fades at the end; lift it so the glide is heard
        out *= 10 ** (np.interp(np.linspace(0, 1, len(out)), [0, 0.5, 0.8, 1], [0, 0, 4, 4]) / 20)
    return out


def word_times(text, start, length):
    """Estimated start of each word, from its length."""
    w = text.split(" ")
    size = [len(x) + 1.5 + (4 if x[-1] in ".," else 0) for x in w]
    total = sum(size) - (4 if w[-1][-1] in ".," else 0)
    return [round(start + sum(size[:i]) / total * length, 3) for i in range(len(w))]


VOWELS = "aeiouyæɐɑɒɔəɚɛɜɪʊʌᵻ"


def syllables(sounds):
    return sum(c in VOWELS and (i == 0 or sounds[i - 1] not in VOWELS) for i, c in enumerate(sounds))


def lean(phonemes, index):
    """Moves the stress of a sentence to one word: marks that word, unmarks the short words beside it."""
    w = phonemes.split(" ")
    for i in (index - 1, index + 1):
        if 0 <= i < len(w) and syllables(w[i]) < 2:
            w[i] = w[i].replace("ˈ", "").replace("ˌ", "")
    x = w[index]
    if "ˈ" not in x:
        x = x.replace("ˌ", "ˈ", 1)
    if "ˈ" not in x:
        k = next(i for i, c in enumerate(x) if c in VOWELS)
        x = x[:k] + "ˈ" + x[k:]
    w[index] = x
    return " ".join(w)


def find(text, word):
    """Position of a stressed word in a text."""
    clean = [x.strip(".,?!").lower() for x in text.split(" ")]
    if clean.count(word.lower()) != 1:
        raise ValueError(f"The stressed word {word!r} must be in {text!r} exactly once")
    return clean.index(word.lower())


def loudest(a, text, index):
    """Time of the loudest sound around a word's estimated place."""
    w = word_times(text, 0, len(a) / SR) + [len(a) / SR]
    lo, hi = max(0, w[index] - 0.08), min(len(a) / SR, w[index + 1] + 0.08)
    hop = SR // 100
    level = np.convolve(a**2, np.ones(hop * 5) / (hop * 5), "same")
    i, j = int(lo * SR), int(hi * SR)
    return (i + np.argmax(level[i:j])) / SR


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
        k = find(q["text"], q["stress"]) if q.get("stress") else None
        clip = trim(speak(q["text"], get("speed"), k))
        spot = None if k is None else loudest(clip, q["text"], k)
        clip = shift(clip, get("pitch"), get("melody", melody), get("ending", None), spot) * 10 ** (get("gain_db") / 20)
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


def save(out, rate, t, lines, script, build):
    voice = np.concatenate(out)
    voice *= min(1, 0.98 / np.abs(voice).max())  # one level for the whole file, so loud and quiet lines stay apart
    sf.write(build / "voice.wav", voice, rate)
    d = json.dumps(dict(dur=t, anchors=script.get("anchors", []), lines=lines))
    (build / "timing.json").write_text(d, encoding="utf8")
    (build / "timing.js").write_text("const T=" + d, encoding="utf8")
    return t


def recorded(script, rec, src, build):
    """Uses finished recordings. rec (voice.json) holds the main file name and, for every line id, "at": the start of
    each part and the end of the line, "gap": silence before the next line (as recorded if missing), "gain_db" (a number, or one for each part), and
    "file" if the line is in another recording. Keep an entry for a spoken line that the script no longer uses."""
    rate, audio = 48000, {}
    name = lambda r: r.get("file", rec["file"])
    for f in dict.fromkeys(name(rec["lines"][str(l["id"])]) for l in script["lines"]):
        if not (src / f).exists():
            raise SystemExit(f"Put the recording at {src / f}")
        cmd = ["ffmpeg", "-loglevel", "error", "-i", str(src / f), "-ac", "1", "-ar", str(rate), "-f", "f32le", "-"]
        audio[f] = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype="<f4").astype(float)

    def room(r):
        """Silence that belongs to a line, before and after it: half the way to its neighbours."""
        same = [q["at"] for q in rec["lines"].values() if name(q) == name(r) and q is not r]
        a, b = r["at"][0], r["at"][-1]
        before = [(a - q[-1]) / 2 for q in same if q[-1] <= a]
        after = [(q[0] - b) / 2 for q in same if q[0] >= b]
        return min(before, default=min(a, 0.14)), min(after, default=len(audio[name(r)]) / rate - b)

    out, lines, t = [], [], 0.0
    rows = [rec["lines"][str(l["id"])] for l in script["lines"]]
    head = room(rows[0])[0]
    for i, (l, r) in enumerate(zip(script["lines"], rows)):
        *starts, end = r["at"]
        texts = [q["text"] for q in l.get("parts") or [l]]
        if len(starts) != len(texts):
            raise ValueError(f"voice.json needs {len(texts)} starts and one end for line {l['id']}")
        tail, lead = room(r)[1], room(rows[i + 1])[0] if i + 1 < len(rows) else 0
        gap = r.get("gap", tail + lead)
        if gap < tail + lead:  # shorter than recorded: trim both sides
            tail, lead = tail * gap / (tail + lead), lead * gap / (tail + lead)
        a = audio[name(r)]
        clip = a[int((starts[0] - head) * rate) : int((end + tail) * rate)].copy()
        gain = r.get("gain_db", 0)
        if isinstance(gain, list):  # one per part, changing in the silence just before the part
            if len(gain) != len(starts):
                raise ValueError(f"voice.json needs {len(starts)} values in gain_db for line {l['id']}")
            points = [w for q in starts[1:] for w in (q - 0.06, q - 0.02)]
            gain = np.interp(np.arange(len(clip)) / rate + starts[0] - head, points, [g for g in gain for _ in (0, 1)][1:-1])
        clip *= 10 ** (gain / 20)
        fade = np.linspace(0, 1, min(len(clip) // 2, 480))
        clip[: len(fade)] *= fade
        clip[len(clip) - len(fade) :] *= fade[::-1]
        move = t - (starts[0] - head)
        ends = [s - 0.15 for s in starts[1:]] + [end]
        line = dict(s=l["scene"], id=l["id"], x=l["text"], a=round(starts[0] + move, 3), b=round(end + move, 3))
        line["w"] = [round(w + move, 3) for x, s, e in zip(texts, starts, ends) for w in word_times(x, s, e - s)]
        if len(starts) > 1:
            line["p"] = [round(s + move, 3) for s in starts]
        lines.append(line)
        more = np.zeros(int((gap - tail - lead) * rate))
        out += [clip, more]
        t += (len(clip) + len(more)) / rate
        head = lead
    return save(out, rate, t, lines, script, build)


def narrate(script, build, models):
    from kokoro_onnx import Kokoro

    k = Kokoro(str(models / "kokoro.onnx"), str(models / "voices.bin"))

    def speak(text, speed, stress=None):
        how = dict(voice=script["voice"], speed=speed or script["speed"], lang=script["lang"])
        if stress is None:
            return k.create(text, **how)[0]
        sounds = k.tokenizer.phonemize(text, script["lang"])
        if len(sounds.split(" ")) != len(text.split(" ")):
            raise ValueError(f"Cannot stress a word in {text!r}: the voice joins some of its words")
        return k.create(lean(sounds, stress), is_phonemes=True, **how)[0]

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
    return save(out, SR, t, lines, script, build)
