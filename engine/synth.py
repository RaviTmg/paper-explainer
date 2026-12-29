"""Tiny synthesizer and mixer. All music and effects are generated here; no samples."""

import json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, lfilter

sr = 48000
rg = np.random.default_rng(4)


def add(b, x, t, g=1, pan=0):
    i = int(t * sr)
    if i < 0 or i >= len(b):
        return
    x = x[: len(b) - i]
    b[i : i + len(x), 0] += x * g * (1 - max(0, pan))
    b[i : i + len(x), 1] += x * g * (1 + min(0, pan))


f = lambda m: 440 * 2 ** ((m - 69) / 12)


def pluck(m, d=0.7):
    t = np.arange(int(d * sr)) / sr
    return (
        (
            np.sin(2 * np.pi * f(m) * t)
            + 0.35 * np.sin(4 * np.pi * f(m) * t) * np.exp(-t * 9)
            + 0.12 * np.sin(8 * np.pi * f(m) * t) * np.exp(-t * 20)
        )
        * np.exp(-t * 6)
        * np.minimum(1, t * 300)
    )


def bass(m, d=0.42):
    t = np.arange(int(d * sr)) / sr
    return (
        np.tanh(1.6 * np.sin(2 * np.pi * f(m) * t))
        * np.exp(-t * 4)
        * np.minimum(1, t * 200)
        * np.minimum(1, (d - t) * 60)
    )


def noise(d, lo, hi, k):
    t = np.arange(int(d * sr)) / sr
    return sosfilt(butter(2, [lo, hi], "bp", fs=sr, output="sos"), rg.standard_normal(len(t))) * np.exp(-t * k)


def thud(a=1):
    t = np.arange(int(0.5 * sr)) / sr
    x = np.sin(2 * np.pi * (48 * t + 5 * (1 - np.exp(-t * 30)))) * np.exp(-t * 9)
    x[: int(0.08 * sr)] += noise(0.08, 200, 1500, 50)[: int(0.08 * sr)] * 0.5
    return x * a


def swish(d=0.55):
    t = np.arange(int(d * sr)) / sr
    return (
        sosfilt(butter(2, [900, 6500], "bp", fs=sr, output="sos"), rg.standard_normal(len(t)))
        * np.sin(np.pi * t / d) ** 2
        * (1 + 0.5 * np.sign(np.sin(2 * np.pi * 31 * t)))
    )


def popn():
    t = np.arange(int(0.09 * sr)) / sr
    return np.sin(2 * np.pi * (380 * t + 1500 * t * t)) * np.exp(-t * 38)


class Mix:
    """Music bus M, effects bus F, and the timing of every spoken line."""

    def __init__(self, build):
        self.build = build
        self.T = json.loads((build / "timing.json").read_text(encoding="utf8"))
        self.L = self.T["lines"]
        self.D = self.T["dur"]
        self.N = int(self.D * sr)
        self.I = {l["id"]: l for l in self.L}
        self.X = {a["id"]: a for a in self.T.get("anchors", [])}
        self.M = np.zeros((self.N, 2))
        self.F = np.zeros((self.N, 2))

    def A(self, i, part=0):
        """Start of line i, or of one of its parts (0 is the first)."""
        if i in self.I:
            return self.I[i]["p"][part] if "p" in self.I[i] else self.I[i]["a"]
        a = self.X[i]
        l = self.I[a["line"]]
        return l["a"] + a["at"] * (l["b"] - l["a"])

    def B(self, i):
        return self.I[i]["b"]

    def before(self, i):
        """Middle of the pause before line i, where the scene changes."""
        return (self.L[self.L.index(self.I[i]) - 1]["b"] + self.I[i]["a"]) / 2

    def music(self, x, t, g=1, pan=0):
        add(self.M, x, t, g, pan)

    def fx(self, x, t, g=1, pan=0):
        add(self.F, x, t, g, pan)

    def groove(self, end, calm=lambda t: False, bright=lambda t: False, bpm=104):
        """Backing track. calm(t) drops the drums, bright(t) switches to the happier chords."""
        bt = 60 / bpm
        b = 0
        dark = [(38, [62, 65, 69, 72]), (34, [62, 65, 70, 74]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 72])]
        light = [(41, [65, 69, 72, 76]), (36, [64, 67, 72, 76]), (38, [65, 69, 74, 77]), (34, [65, 70, 74, 77])]
        while b * bt < min(self.D, end):
            t = b * bt
            r, c = (light if bright(t) else dark)[int(b // 4) % 4]
            q = b % 4
            low = calm(t)
            if q in (0, 2.5):
                self.music(bass(r), t, 0.30)
            if not low:
                if q in (0, 2):
                    self.music(thud(), t, 0.3)
                if q in (1, 3):
                    self.music(noise(0.14, 1200, 7000, 28), t, 0.10)
                if q % 1 == 0.5:
                    self.music(noise(0.05, 6000, 14000, 80), t, 0.07, 0.3)
            self.music(pluck(c[int(b * 6) % 4]), t, 0.10 if low else 0.13, (-1) ** int(b * 2) * 0.35)
            b += 0.5
        for m in (41, 53, 60, 65, 69):
            self.music(pluck(m, 2.2), end + 0.1, 0.2)

    def save(self):
        v, rate = sf.read(self.build / "voice.wav")
        v = resample_poly(v, sr // rate, 1)
        N = self.N
        v = np.pad(v, (0, max(0, N - len(v))))[:N]
        v = sosfilt(butter(2, 75, "hp", fs=sr, output="sos"), v)
        v *= 0.13 / np.sqrt(np.mean(v[np.abs(v) > 0.02] ** 2))
        v = np.tanh(v * 1.1)
        k = np.exp(-1 / (0.18 * sr))
        env = lfilter([1 - k], [1, -k], np.abs(v))
        duck = 1 - 0.5 * np.clip(env / 0.05, 0, 1)
        fade = np.minimum(1, (self.D - np.arange(N) / sr) / 0.6)
        x = np.tanh((v[:, None] + self.M * duck[:, None] * 0.75 + self.F * 0.8) * fade[:, None] * 0.9)
        sf.write(self.build / "mix.wav", x / max(1, np.abs(x).max() / 0.95), sr)
