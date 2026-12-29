# Paper Explainer

Make vertical, narrated, paper cut-out explainer videos with code. You write a script and simple scene functions. It makes the voice, music, sound effects, animation and captions, and gives you a 1080x1920 mp4 for Shorts, Reels or TikTok.

No camera, video editor, paid API or stock footage. After setup, it runs on your own computer.

<p align="center"><img src="docs/preview.gif" width="270" alt="A worried paper character with a DENIED stamp, followed by his boss and three crossed-out options"></p>

![Six frames from episode 1](docs/stills.jpg)

## Quick start

You need [Python 3.10+](https://www.python.org/downloads/), [Node 18+](https://nodejs.org/) and [FFmpeg](https://ffmpeg.org/download.html).

```bash
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
python make.py setup             # downloads the voice model (about 350 MB) and a browser
python make.py build 01-second-door
```

The video appears in `build/01-second-door/`. To use a Chrome you already have, set the `CHROME` environment variable to its path before running setup.

## Make your own episode

```bash
python make.py new 02-my-topic
```

| File in `episodes/02-my-topic/` | What you edit |
|---|---|
| `script.json` | The spoken lines, scene numbers and pauses |
| `scenes.js` | One drawing function per scene |
| `sound.py` | Music mood and sound effects |

| Command | What it does |
|---|---|
| `python make.py voice EP` | Records the narration and its timing |
| `python make.py stills EP 0.5,12` | Saves still frames so you can check the layout |
| `python make.py check EP` | Draws every scene and reports errors, without recording the voice. Leave out `EP` to check all episodes |
| `python make.py build EP` | Makes the whole video |
| `python make.py scene EP 3` | Redraws scene 3 only, when the script has not changed |

Scene numbers start at 0. Set `WORKERS=4` to render more scenes at once on a fast computer.

## How it works

1. `engine/voice.py` reads each line with the Kokoro text-to-speech model and saves when each line and word starts.
2. `scenes.js` draws on an HTML canvas. Everything is timed to spoken lines, not fixed seconds: `pop(t, A(5) + 0.75)` means "0.75 seconds after line 5 starts". Change the script and the pictures follow.
3. `engine/timeline.js` adds paper transitions and captions.
4. `engine/render.js` films the canvas in headless Chromium at 30 frames per second.
5. `engine/synth.py` generates the music and effects, and lowers the music under the voice.
6. FFmpeg joins the scenes with the sound.

## Using an AI coding agent

`AGENTS.md` explains the project, script rules and layout rules to Codex and similar tools. A good first prompt:

> Read AGENTS.md. Make a new episode about [topic]. Show me the script first and wait for my approval.

## Limits

- The captions use a Latin-alphabet font. Other scripts need another font, and a voice that supports the language.
- Highlighted caption words follow the voice model's own timing. If you use another model file, or a line cannot be matched to its sounds, they are estimated and can be further off.

## License

The code is under the [MIT License](LICENSE). Tools and models installed by setup have their own licenses: see [THIRD_PARTY.md](THIRD_PARTY.md).
