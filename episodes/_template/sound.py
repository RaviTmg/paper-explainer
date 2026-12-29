"""Music and effects, timed to the spoken lines."""

from synth import *


def score(m):
    m.groove(end=m.B(3) + 0.3)
    m.fx(thud(1.3), m.A(1), 0.8)
    m.fx(swish(), m.before(2) - 0.28, 0.28)
    m.fx(popn(), m.A(2) + 0.4, 0.22)
