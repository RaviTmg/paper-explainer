@AGENTS.md

# Project status

- Owner: Ravi. The series is **Second Door**: see the philosophy and vision below. Voice: `am_michael`, speed 0.95.
- Season 1, episode 1, "Why your mind goes blank", is drawn in `episodes/s1-01-mind-goes-blank`. Still to do: check the borrowed idea in the book, build with the real voice, and have Ravi listen.
- "Leverage at work", made before the seasons, is finished in `episodes/01-second-door`. Lesson: have another option before you ask.
- The full build works on Linux and on Ravi's Mac. The Mac build of "Leverage at work" is complete: 62.7 seconds, 1080x1920, with sound.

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
- Check the idea in the book itself before writing the script.
- Each episode stands alone, with no fake cliffhanger.

## What Ravi asked for
- A strong hook. The first version opened too calmly and was rejected.
- Very plain English. He rejected a line that skipped a step in the reasoning, and a door metaphor that was used before it was explained.
- Send the script in chat and wait for approval before drawing.
- No pull request for every script. Scripts go in chat only. Do not open a new pull request for each episode.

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
