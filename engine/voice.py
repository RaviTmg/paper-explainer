"""Reads script.json aloud and records when every line and word starts."""

import json

import numpy as np
import soundfile as sf
from align import word_starts
from kokoro_onnx import Kokoro
from timed_model import timed_model

LATE = 0.05  # the model marks a sound about this many seconds after it is heard


def narrate(script, build, models):
    k = Kokoro(str(timed_model(models)), str(models / "voices.bin"))
    if not k.has_timings:
        print("This voice model has no word times, so caption highlights are estimated.")
    sr, t = 24000, 0.1
    out, lines = [np.zeros(int(t * sr))], []
    for l in script["lines"]:
        # No added pauses: the script sets the pauses between lines, the model those inside a line
        a, _, spoken = k.create_timed(
            l["text"], script["voice"], script["speed"], script["lang"], sentence_pause=0, clause_pause=0
        )
        loud = np.where(np.abs(a) > 0.012)[0]
        cut = max(0, loud[0] - 480)
        a = a[cut : loud[-1] + 1400]  # trim silence
        gap = np.zeros(int(l["pause"] * sr))
        lines.append(dict(s=l["scene"], id=l["id"], x=l["text"], a=round(t, 3), b=round(t + len(a) / sr, 3)))
        starts = word_starts(
            l["text"].split(" "),
            [(x.phoneme, x.start) for x in spoken],
            lambda w: k.tokenizer.phonemize(w, script["lang"]) if w else "",
        )
        if starts:  # without these, timeline.js estimates them
            lines[-1]["w"] = [round(t + min(max(s - cut / sr - LATE, 0), len(a) / sr), 3) for s in starts]
        out += [a, gap]
        t += (len(a) + len(gap)) / sr
    sf.write(build / "voice.wav", np.concatenate(out), sr)
    d = json.dumps(dict(dur=t, anchors=script.get("anchors", []), lines=lines))
    (build / "timing.json").write_text(d, encoding="utf8")
    (build / "timing.js").write_text("const T=" + d, encoding="utf8")
    return t
