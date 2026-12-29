"""Reads script.json aloud and records when every line starts and ends."""

import json

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro


def narrate(script, build, models):
    k = Kokoro(str(models / "kokoro.onnx"), str(models / "voices.bin"))
    sr, t = 24000, 0.1
    out, lines = [np.zeros(int(t * sr))], []
    for l in script["lines"]:
        a, _ = k.create(l["text"], voice=script["voice"], speed=script["speed"], lang=script["lang"])
        loud = np.where(np.abs(a) > 0.012)[0]
        a = a[max(0, loud[0] - 480) : loud[-1] + 1400]  # trim silence
        gap = np.zeros(int(l["pause"] * sr))
        lines.append(dict(s=l["scene"], id=l["id"], x=l["text"], a=round(t, 3), b=round(t + len(a) / sr, 3)))
        out += [a, gap]
        t += (len(a) + len(gap)) / sr
    sf.write(build / "voice.wav", np.concatenate(out), sr)
    d = json.dumps(dict(dur=t, anchors=script.get("anchors", []), lines=lines))
    (build / "timing.json").write_text(d, encoding="utf8")
    (build / "timing.js").write_text("const T=" + d, encoding="utf8")
    return t
