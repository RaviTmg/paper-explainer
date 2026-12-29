"""Episode 1 music and effects, timed to the spoken lines."""

from synth import *


def score(m):
    A, B = m.A, m.B
    lift = A(11) + 0.57
    m.groove(end=B(22) + 0.3, calm=lambda t: A(6) - 0.3 < t < lift or t < A(0) - 0.3, bright=lambda t: t > lift)
    for i in (0, 4, 6, 9, 13, 17, 20):
        m.fx(swish(), m.before(i) - 0.28, 0.28)
    m.fx(swish(), B(21) + 1.3, 0.25)
    m.fx(swish(0.5), A(19) - 0.35, 0.2)
    m.fx(thud(1.5), A(-3) + 0.47, 1.1)
    m.fx(noise(0.2, 300, 4000, 25), A(-3) + 0.47, 0.4)
    for i in range(3):
        m.fx(swish(0.22), A(-1) + 0.08 + i * 0.3, 0.45)
        m.fx(thud(0.8), A(-1) + 0.24 + i * 0.3, 0.45)
    m.fx(thud(1.3), A(11) + 0.57, 0.8)
    m.fx(thud(), A(4), 0.6)
    m.fx(thud(), A(2) + 0.4, 0.45)
    m.fx(thud(0.8), A(3) + 0.5, 0.35)
    m.fx(thud(), B(21) - 0.35, 0.6)
    for i in range(3):
        m.fx(thud(0.8), A(9) + 0.57 + i * 0.38, 0.45)
    m.fx(swish(0.35), A(17) + 1.35, 0.45)
    m.fx(swish(0.4), A(8) + 0.5, 0.3)
    for x in (
        A(0) + 0.3,
        A(0) + 0.45,
        A(1) + 0.1,
        A(1) + 0.95,
        A(-2) + 0.35,
        A(5) + 0.75,
        A(30) + 0.15,
        A(6) + 0.8,
        A(7) + 0.1,
        A(8) + 0.1,
        A(8) + 1.1,
        A(9) + 0.3,
        A(10) + 0.75,
        A(11) + 0.95,
        A(13) + 0.6,
        A(14) + 0.2,
        A(15) + 0.2,
        A(16) + 0.2,
        A(17) + 0.15,
        A(19) + 1.9,
        A(20) + 0.2,
        A(31) + 0.2,
        B(21) + 1.8,
        A(22) + 0.5,
    ):
        m.fx(popn(), x, 0.22)
    for x in (A(14) + 0.6, A(15) + 0.6, A(16) + 0.5):
        m.fx(thud(0.7), x, 0.4)
