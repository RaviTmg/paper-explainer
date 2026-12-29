"""Season 1, episode 1 music and effects, timed to the spoken lines.

Every moment has its own quiet sound: bells for ideas, a knock for a no, blips for speech, wooden notes for steps.
"""

from synth import *


def score(m):
    A, B = m.A, m.B
    blank = B(2) - 0.75
    um = A(10, 1)
    turn = A(17) - 0.2  # her friends were just talking
    m.groove(
        end=B(32) + 0.3,
        calm=lambda t: blank < t < A(4) - 0.1 or A(6) - 0.3 < t < A(11) - 0.3 or A(14) - 0.3 < t < turn,
        bright=lambda t: t > turn,
    )

    def run(notes, t, gap, g, sound=bell):
        for i, n in enumerate(notes):
            m.fx(sound(n), t + i * gap, g, (-0.3, 0.3)[i % 2])

    # scene changes: soft air, a little different each time
    air = ((3, 250, 700), (6, 600, 250), (11, 250, 550), (14, 500, 260), (18, 300, 800), (25, 260, 650), (30, 350, 750))
    for i, lo, hi in air:
        m.fx(whoosh(0.6, lo, hi), m.before(i) - 0.32, 0.12)
    m.fx(whoosh(0.6, 300, 800), A(31) - 0.4, 0.13)

    # 0 the question, then nothing
    m.fx(blip(74), 0.02, 0.12)
    m.fx(thud(), blank, 0.3)
    m.fx(mallet(41), blank, 0.15)
    m.fx(tone(1900, 1.4, 2.2), blank + 0.05, 0.012)  # faint ringing in the silence
    # 1 ideas are there, and everyone looks at her
    run((79, 84), A(3) + 0.1, 0.12, 0.05)
    m.fx(whoosh(0.9, 200, 420), A(4) - 0.1, 0.07)  # the camera moves back
    m.fx(blip(70), A(5, 1), 0.12, -0.3)
    m.fx(heart(), B(5) - 0.85, 0.2)
    m.fx(heart(), B(5), 0.24)
    # 2 two ideas, two times no
    run((76, 81), A(6, 1), 0.1, 0.06)
    run((74, 79), A(8) + 0.1, 0.1, 0.06)
    for i, low in ((7, 0), (9, 2)):
        run((58 - low, 53 - low), A(i) + 0.12, 0.17, 0.15, mallet)  # two falling notes: nope
        m.fx(knock(), A(i, 1) + 0.03, 0.16)
        m.fx(slide(420, 170, 0.4), B(i), 0.05, -0.3 if i == 7 else 0.3)  # it falls
    m.fx(slide(330, 262, 0.28), um, 0.08)
    # 3 the answers come back, and get their no
    run((69, 74), A(11) + 0.05, 0.13, 0.12, pluck)
    run((67, 71, 74, 79), A(12) - 0.1, 0.09, 0.09, mallet)
    for i in range(2):
        m.fx(thud(0.8), A(13) + 0.4 + i * 0.45, 0.22)
        m.fx(knock(), A(13) + 0.4 + i * 0.45, 0.22)
    # 4 a test, with a clock, that was not a test
    m.fx(pluck(62), A(14) + 0.03, 0.14)
    n = int((A(16) - A(15)) / 0.5)
    for i in range(n):
        m.fx(tick(94 if i % 2 else 98), A(15) + 0.15 + i * 0.5, 0.09, (-0.4, 0.4)[i % 2])
    run((60, 55), A(16) + 0.45, 0.2, 0.2, mallet)
    m.fx(blip(67), A(17) + 0.5, 0.12, -0.5)
    m.fx(blip(74), A(17) + 1.0, 0.12, 0.5)
    # 5 three steps climb
    m.fx(pluck(65), A(18, 1) + 0.1, 0.14)
    for i in range(3):
        m.fx(tick(90 + 2 * i), A(18) + 1.1 + i * 0.2, 0.06)
    for i, n in ((19, 65), (21, 69), (23, 72)):
        run((n, n + 12), A(i) + 0.05, 0.07, 0.17, mallet)
    run((76, 81), A(20) + 0.05, 0.1, 0.05)
    m.fx(blip(69), A(22) + 0.05, 0.1)
    m.fx(blip(76), A(24) + 0.05, 0.11)
    # 6 everybody talks
    m.fx(pluck(69), A(25) + 0.35, 0.12)
    for i, n in enumerate((69, 76, 72)):
        m.fx(blip(n), A(26) + 0.05 + i * 0.28, 0.12, (i - 1) * 0.5)
    run((74, 79), A(27) + 0.35, 0.1, 0.05)
    m.fx(mallet(77), A(28) + 0.05, 0.14)
    run((65, 69, 72, 77), A(29) + 0.15, 0.09, 0.07)
    m.fx(thud(0.7), A(29, 1) + 0.15, 0.2)
    # 7 try it
    m.fx(tick(88), A(30) + 0.05, 0.08)
    run((69, 72), A(30, 1) - 0.3, 0.25, 0.12, mallet)
    m.fx(knock(0.7), A(30, 1) + 1.0, 0.2)
    run((72, 77, 81), A(31) + 0.2, 0.1, 0.07)
    m.fx(blip(74), A(32, 1) + 0.05, 0.12)
