"""Season 1, episode 1 music and effects, timed to the spoken lines."""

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
    for i in (3, 6, 11, 14, 18, 25, 30):
        m.fx(swish(), m.before(i) - 0.28, 0.28)
    m.fx(swish(), A(31) - 0.4, 0.25)
    m.fx(thud(1.4), blank, 1)
    m.fx(thud(), B(5) - 0.9, 0.5)  # everyone looks at her
    for i in (7, 9):
        for j in range(2):
            m.fx(swish(0.2), A(i) + 0.1 + j * 0.17, 0.35)  # cross
        m.fx(thud(0.8), A(i, 1) + 0.05, 0.45)
        m.fx(swish(0.4), B(i) - 0.1, 0.25)  # thrown away
    m.fx(swish(0.4), A(12) - 0.1, 0.3)
    for i in range(2):
        m.fx(thud(), A(13) + 0.4 + i * 0.45, 0.7)  # NO, NO
        m.fx(swish(0.2), A(16) + 0.45 + i * 0.2, 0.4)
    m.fx(thud(1.2), A(14) + 0.05, 0.7)
    m.fx(thud(), A(29, 1) + 0.15, 0.55)
    for i in range(3):
        m.fx(popn(), A(18) + 1.1 + i * 0.2, 0.2)
        m.fx(popn(), A(26) + 0.05 + i * 0.28, 0.2)
    for x in (
        A(3) + 0.1,
        A(4) + 0.05,
        A(5, 1),
        A(6, 1),
        A(8) + 0.1,
        um,
        A(11) + 0.05,
        A(12) + 0.15,
        A(15) + 0.1,
        A(17),
        A(17) + 0.5,
        A(17) + 1.0,
        A(18, 1) + 0.1,
        A(19) + 0.3,
        A(20) + 0.05,
        A(21) + 0.3,
        A(22) + 0.05,
        A(23) + 0.3,
        A(24) + 0.05,
        A(25) + 0.35,
        A(27) + 0.35,
        A(28) + 0.05,
        A(29) + 0.15,
        A(30) + 0.05,
        A(30, 1) - 0.3,
        A(30, 1) + 1.0,
        A(31) + 0.2,
        A(32, 1) + 0.05,
    ):
        m.fx(popn(), x, 0.22)
