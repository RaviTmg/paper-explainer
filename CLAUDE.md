@AGENTS.md

# Project status

- Owner: Ravi. The channel is **What You Almost Said** (@whatyoualmostsaid), chosen by Ravi on December 29, 2026. "Second Door" is the old name; do not use it for new work. See the philosophy and vision below. Episode 1 of season 1 uses Ravi's ElevenLabs voice "Alex" (v4), take 2, but he chose to change it to the deeper "Sawyer - Midnight Storyteller" (v4) and will record the full script again. There is no `voice.json` until then, so a build uses the computer voice. The mp3 files are in `/mnt/project-files/s1-01/`, not in git.
- Season 1, episode 1, "Why your mind goes blank", is in `episodes/s1-01-mind-goes-blank`. Ravi approved the script (Jake says no to his own ideas; he was called Maya before December 29) and it is checked against chapter 2 of the book. The three steps are our own words, not the author's. The opening he chose on December 29, 2026 is "Searching for the perfect answer is what makes your mind go blank." Do not post the video until he has watched it.
- "Leverage at work", made before the seasons, is finished in `episodes/01-second-door`. Lesson: have another option before you ask.
- The full build works on Linux and on Ravi's Mac. The Mac build of "Leverage at work" is complete: 62.7 seconds, 1080x1920, with sound.

## Read first in every thread
- The plan: https://claude.ai/artifact/Q6e24KBELCSha81xeY35yo (tabs: Philosophy, Seasons). Read it with the Claude Docs tools.
- Season 1 source from Ravi: `/mnt/project-files/books/think-faster-talk-smarter-full-book.pdf`, with the same text in `.txt` beside it. It is the full book by Matt Abrahams. Use it to find and check ideas, never copy its wording. Do not commit it to git. The older `think-faster-talk-smarter.pdf` is only a summary by Bookey; do not use it.
- Chapters for season 1: episode 1 uses chapter 2, episode 2 chapter 1, episode 3 chapter 5, episode 4 chapters 3 and 10, episode 5 chapter 4, episode 6 chapter 6.

## Philosophy and vision (agreed with Ravi, December 29, 2026)
**Promise:** Follow, and find your voice in the conversations that matter.

**Central idea:** People want what is in good books but often don't have the patience to read them. Replace a minute of doom scrolling with one idea from a book that they can use the same day.

**Niche:** Speaking up when you freeze: people who go blank, stay quiet, or think of the right words an hour later. Later seasons grow from there.

**Vision:** People who stay quiet, freeze or say the wrong thing become confident communicators, and then better leaders, one everyday conversation at a time: with friends, family, a partner, a group or a boss. Not only at work.

1. You become it by practicing. Every video ends with one thing to try this week.
2. Understand people, don't trick them. If a move stops working once the other person knows about it, we don't teach it.
3. Start with yourself. Handle your own fear or anger first, then the conversation.
4. Be honest. A skill improves the odds. It doesn't guarantee that people will agree.
5. Plain words. A viewer should be able to repeat the idea to a friend.

Do not use the name or material of any speaking organization, and do not copy a course or another page.

## Borrowing from books
This does not change the rule in `AGENTS.md` against retelling a book.
- One book per season. Borrow one idea per episode and at most six from the book, so a season never becomes a summary of it.
- Show "An idea from" with the title and author on screen.
- Use our own story, words and example. No quotes, chapter order or cover art.
- Check the idea in the source for that season before writing the script, and in the book itself if Ravi can get it.
- Each episode stands alone, with no fake cliffhanger.

## What Ravi asked for
- A strong hook. The first version opened too calmly and was rejected. He likes a hook that says the thing people do to succeed is what makes them fail.
- Very plain English. He rejected a line that skipped a step in the reasoning, and a door metaphor that was used before it was explained.
- Send the script in chat and wait for approval before drawing.
- Subtle, varied sound effects through the whole video. No scratchy paper sound at scene changes.
- No pull request for every script. Scripts go in chat only. Do not open a new pull request for each episode.

- Characters are adults in their early twenties, never childlike: adult proportions, small eyes, no cute faces on objects. The lead is Jake, 22, in a yellow hoodie: hood up when he freezes, down when he speaks up. His friends are Hana, Zoe and Marcus. The unsaid words are crumpled paper that opens into a speech bubble. Only Jake wears yellow. Drawn by `engine/cast.js`, approved December 29, 2026.
- Look (chosen by Ravi, December 29, 2026): dark room with one warm spotlight while Jake is frozen, bright color once he relaxes and speaks. Close-ups, and big captions with strong words in yellow or red. The Fourth Move inspired it; never copy its characters, "Law X of 48" or layouts.

## Seasons (approved by Ravi, December 29, 2026)
One book and six episodes each:
1. Stop freezing: Think Faster, Talk Smarter (Matt Abrahams)
2. Connect: How to Win Friends and Influence People (Dale Carnegie)
3. Hard conversations: The Next Conversation (Jefferson Fisher)
4. Persuade: Influence (Robert Cialdini)
5. Lead: Radical Candor (Kim Scott)

Season 1 episodes: 1. Why your mind goes blank, 2. How to calm your nerves before you speak, 3. What to say when you're put on the spot, 4. How to answer a question that feels like an attack, 5. What to do when you have nothing to say, 6. How to stop rambling.

Episodes for seasons 2 to 5 are not chosen yet. The plan is at https://claude.ai/artifact/Q6e24KBELCSha81xeY35yo. Every script still needs Ravi's approval.

## Working notes
- Run `make.py` from the activated `.venv`.
- `build/`, `models/` and `node_modules/` are not in git. Do not commit finished videos.
- You cannot hear the audio. Ask Ravi to listen to the voice, its pace and the music level.
