#!/usr/bin/env python3
"""python make.py setup | new NAME | voice EP | stills EP 0.5,12 | check [EP] | build EP | scene EP 3"""

import importlib.util
import json
import os
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MODELS = ROOT / "models"
URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
sys.path.insert(0, str(ROOT / "engine"))


def run(*cmd):
    exe = shutil.which(cmd[0]) or sys.exit(f"{cmd[0]} is not installed or not on PATH")
    subprocess.run([exe, *map(str, cmd[1:])], cwd=ROOT, check=True)


def setup():
    run(sys.executable, "-m", "pip", "install", "-r", "requirements.txt")
    run("npm", "install")
    if not os.environ.get("CHROME"):
        run("npx", "playwright", "install", "chromium")
    MODELS.mkdir(exist_ok=True)
    for src, dst in (("kokoro-v1.0.onnx", "kokoro.onnx"), ("voices-v1.0.bin", "voices.bin")):
        if not (MODELS / dst).exists():
            print("Downloading", src)
            tmp = MODELS / (dst + ".part")
            urllib.request.urlretrieve(URL + src, tmp)
            tmp.rename(MODELS / dst)


def folders(ep):
    src, out = ROOT / "episodes" / ep, ROOT / "build" / ep
    if not (src / "script.json").exists():
        sys.exit(f"No episode called {ep}")
    out.mkdir(parents=True, exist_ok=True)
    return src, out


def voice(ep):
    from voice import narrate, recorded

    src, out = folders(ep)
    script = json.loads((src / "script.json").read_text(encoding="utf8"))
    rec = src / "voice.json"  # present when the episode uses a finished recording
    sec = recorded(script, json.loads(rec.read_text(encoding="utf8")), src, out) if rec.exists() else narrate(script, out, MODELS)
    print(f"Narration: {sec:.1f} seconds")


def sound(ep):
    from synth import Mix

    src, out = folders(ep)
    spec = importlib.util.spec_from_file_location("episode_sound", src / "sound.py")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    m = Mix(out)
    mod.score(m)
    m.save()


def join(ep):
    _, out = folders(ep)
    n = 1 + max(l["s"] for l in json.loads((out / "timing.json").read_text(encoding="utf8"))["lines"])
    (out / "list.txt").write_text("".join(f"file 'scene{i:02d}.mp4'\n" for i in range(n)))
    final = out / f"{ep}.mp4"
    # One gain for the whole video. Plain loudnorm turns quiet lines up and flattens the delivery.
    log = subprocess.run([shutil.which("ffmpeg") or "ffmpeg", "-hide_banner", "-i", str(out / "mix.wav"), "-af",
        "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True, check=True).stderr  # fmt: skip
    gain = -15 - float(json.loads(log[log.rindex("{") : log.rindex("}") + 1])["input_i"])
    run("ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-i", out / "list.txt", "-i", out / "mix.wav",
        "-map", "0:v", "-map", "1:a", "-c:v", "copy",
        "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.84:level=0,aresample=48000", "-ar", "48000",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", final)  # fmt: skip
    print("Done:", final)


def main():
    cmd, *a = sys.argv[1:] or ["help"]
    if cmd == "setup":
        setup()
    elif cmd == "new" and a:
        shutil.copytree(ROOT / "episodes" / "_template", ROOT / "episodes" / a[0])
        print("Created episodes/" + a[0])
    elif cmd == "voice" and a:
        voice(a[0])
    elif cmd == "stills" and len(a) == 2:
        run("node", "engine/render.js", a[0], "stills", a[1])
        print("Stills are in build/" + a[0])
    elif cmd == "check":
        run("node", "engine/check.js", *a)
    elif cmd == "build" and a:
        voice(a[0])
        sound(a[0])
        run("node", "engine/render.js", a[0], "scenes")
        join(a[0])
    elif cmd == "scene" and len(a) == 2:
        sound(a[0])
        run("node", "engine/render.js", a[0], "scenes", a[1])
        join(a[0])
    else:
        print(__doc__)


if __name__ == "__main__":
    main()
