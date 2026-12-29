"""Season 1, episode 1 music and effects, timed to the spoken lines."""

from synth import *


def score(m):
    A, B = m.A, m.B
    blank = A(2) + 0.62
    turn = A(13) - 0.2  # her friends only wanted to know what she thinks
    m.groove(
        end=B(24) + 0.3,
        calm=lambda t: blank < t < A(3) - 0.3 or A(5) + 0.4 < t < A(7) - 0.2 or A(9) - 0.3 < t < turn,
        bright=lambda t: t > turn,
    )
    for i in (3, 6, 9, 12, 14, 18, 22):
        m.fx(swish(), m.before(i) - 0.28, 0.28)
    m.fx(swish(), A(23) - 0.4, 0.25)
    m.fx(thud(1.4), blank, 1)
    m.fx(thud(), A(5) + 0.5, 0.5)
    m.fx(thud(1.2), A(9) + 0.1, 0.7)
    m.fx(noise(0.3, 3000, 12000, 14), A(9) + 0.1, 0.2)  # ice
    m.fx(swish(0.5), B(11) - 0.75, 0.35)
    for i in range(2):
        m.fx(swish(0.2), A(12) + 1.25 + i * 0.17, 0.4)
    m.fx(thud(), A(-2) + 0.1, 0.6)
    m.fx(thud(), A(21) + 0.8, 0.55)
    m.fx(thud(0.8), A(8) + 0.15, 0.4)
    for i in (15, 18):
        m.fx(swish(1.4), A(i) + (0.3 if i == 15 else 1.0), 0.12)  # breath
    for i in range(4):
        m.fx(popn(), A(10) + 0.25 + i * 0.36, 0.2)
        m.fx(popn(), A(22) + 0.45 + i * 0.22, 0.18)
    for i in range(3):
        m.fx(popn(), A(14) + 0.75 + i * 0.2, 0.2)
    for x in (
        A(3) + 0.15,
        A(4) + 0.3,
        A(6) + 0.65,
        A(7) + 0.05,
        A(7) + 1.35,
        A(8) + 0.75,
        A(11) + 0.35,
        A(11) + 1.25,
        A(13) + 0.15,
        A(13) + 1.1,
        A(15) + 0.3,
        A(25) + 0.15,
        A(16) + 0.3,
        A(26) + 0.05,
        A(17) + 0.3,
        A(27) + 0.05,
        A(18) + 0.1,
        A(19) + 0.1,
        A(-1) + 0.05,
        A(20) + 0.2,
        A(23) + 0.2,
        A(24) + 0.45,
    ):
        m.fx(popn(), x, 0.22)
