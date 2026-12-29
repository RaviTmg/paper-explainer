# Guide for coding agents

This project makes 60-75 second vertical videos (1080x1920, 30 fps) in a layered paper cut-out style. See README.md for commands.

## Rules
- Lessons, titles, scripts and characters must be original. Do not retell a book or film or draw an existing character.
- Show the user the script and wait for approval before drawing.
- Never place anything at a fixed second. Time it from a spoken line.
- `scenes.js` must depend only on `t`: no timers, no `Math.random`. Use `rnd(seed)`.
- Put episode work in `episodes/<name>/`. Change `engine/` only for something every episode needs.

## Files
- `script.json`: `lines` have `scene` (from 0, in order), `id` (any unique number), `text`, `pause` (seconds of silence after). Optional delivery: `speed`, `pitch` (semitones, or a list such as `[0, 0, 3]` for a glide), `gain_db`, `melody` (1 is the voice as it is, 1.6 moves more; also for the whole script) and `ending` (semitones above the middle, so a question rises). `stress` names one word to lean on; use it only where it changes the meaning. To pause inside a line, add `parts` split where a speaker would pause, each with its own `text`, `pause`, `speed`, `pitch` and `gain_db`. `A(id, n)` is the start of part n, from 0. Optional `anchors` mark a point inside a line: `{"id":-1,"line":-2,"at":0.38}` is 38% through line -2.
- `voice.json` (optional): uses a finished recording in the episode folder instead of the computer voice. `file` is its name; `lines` maps each line id to `at` (start of each part, then the end, in seconds), `gap` (silence before the next line, as recorded if missing), `gain_db` (a number, or a list with one for each part) and `file` if that line is in another recording. Keep the entry of a recorded line that the script no longer uses, so its sound is not picked up. The audio files are not in git.
- `scenes.js`: defines `WIPES` (transition colors) and `S` (one function per scene). The number of functions must match the script.
- `sound.py`: defines `score(m)`. Use `m.groove`, `m.fx(sound, time, volume)`, `m.A(id)`, `m.B(id)` (line start, end) and `m.before(id)` (scene change). Use soft, varied sounds with a meaning: `whoosh(d,lo,hi)` scene change (about 0.12), `blip(note)` speech, `bell(note)` idea, `mallet(note)` step, `tick(note)`, `knock()` a no, `heart()`, `slide(hz,to,d)`, `tone`, `thud` (0.2 to 0.3, or it is louder than the voice), `pluck`. Avoid `swish`: Ravi found its scratchy paper sound distracting, and one repeated sound dull.

## Drawing helpers (engine/helpers.js)
- Timing: `A(id)` line start, `Z(id)` line end, `p(t,start,length)` 0 to 1, `pop(t,start)` pop-in scale. Easing: `eo` out, `ei` in, `io` both.
- Paper: `cut` rectangle, `torn` torn sheet, `poly`, `blob`, `limb` thick line, `label(text,x,y,size,paper,ink,scale,angle,seed)`.
- Scenery: `bg`, `room`, `rays`, `door(x,y,w,h,color,open)`, `bubble`, `cam`.
- `man(x,y,scale,{id,shirt,skin,hair,bun,tie,mood,slump,brow,talk,walk,flip,hl,hr,er})`: x,y is at the feet; mood -1 sad to 1 happy; hl and hr are hand positions.
- The cast (`engine/cast.js`): `CAST.jake`, `CAST.hana`, `CAST.zoe`, `CAST.marcus`, each `(x,y,scale,{mood,look,freeze,talk,walk,flip,hl,el,hr,er,rfront,hold})`. About 870 tall at scale 1, x,y at the feet. `freeze` 0 to 1 is the frozen pose; `look` is [x,y] from -1 to 1; `el`/`er` are elbows; `rfront` draws the right arm in front; `hold: CAST.glass` puts a glass in the right hand. Jake also has `hood` (0 down, 1 up), which follows `freeze`.
- `CAST.paper(x,y,scale,k,[words],angle)`: the words someone almost said. k 0 is a crumpled ball, 1 an open speech bubble. It has no face.
- Spotlight look: draw the room and the people behind, then `dim(dark,blur)`, `beam(k,x)`, the main character, `edges(k)`. `pill(text,x,y,k)` is a small rounded sign.
- Big captions: `const HOT = { "word.": color }` in `scenes.js` turns them on and colors the strong words. They sit at y 1420, over the legs, so people can stand larger, with feet at about y 1600.
- `man(...)` is the old character, only for "Leverage at work". New episodes use the cast.
- `K` holds the colors. `at(x,y,scale,angle,fn)` moves, scales and rotates a drawing.

## Script
1. Hook in 3 seconds: talk to "you", open with a loss or tension, big words on the first frame.
2. One idea per video. Explain a metaphor before using it.
3. Short everyday sentences. If a line makes a listener ask "why?", answer it.
4. Follow one character from problem to result. Give 3 steps. End with a question.

## Layout
- Keep important things inside x 60-1020 and y 220-1480. Phone apps cover the rest.
- Captions sit at y 1500; keep feet above about y 1400.
- Signs: 1 to 4 words, 54 px or larger.

## Before you finish
Run `python make.py check EP`. It draws every scene and fails on an error, but it cannot see a bad layout. GitHub runs the same check on every push.

Save 2 or 3 stills per scene and look at them for covered faces, overlaps and cut-off text. Then build, check frames across the finished video, and ask the user to listen to it.
