# Third-party software

None of these are included in this repository. `python make.py setup` downloads them, except FFmpeg, which you install yourself.

| Project | Used for | License |
|---|---|---|
| [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) | Running the voice model | MIT |
| Kokoro model | Voice | Apache-2.0 |
| phonemizer (installed by kokoro-onnx) | Pronunciation | GPL-3.0-or-later |
| ONNX Runtime | Running the model | MIT |
| NumPy, SciPy, SoundFile | Audio | BSD-3-Clause, plus notices in each package |
| Playwright | Filming the canvas | Apache-2.0 |
| Bricolage Grotesque | Font | OFL-1.1 |
| FFmpeg | Encoding | LGPL or GPL, depending on the build |

If you bundle these into an app or installer, check their terms first, especially the GPL ones.
