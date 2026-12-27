"""Ses efektlerini sentezler; hazır kayıt kullanılmaz. Müzik: make_music.py

Kullanım (video/ içinde): python tools/make_audio.py
Çıktı: public/audio/sfx/*.mp3
"""

import subprocess
from pathlib import Path

import numpy as np

R = 44100
OUT = Path(__file__).resolve().parent.parent / "public/audio"
(OUT / "sfx").mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(4)


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def t(sec):
    return np.arange(int(sec * R)) / R


def bell(midi, sec=1.4, bright=0.35):
    x, f = t(sec), hz(midi)
    y = np.sin(2 * np.pi * f * x) * np.exp(-x * 3.6) + bright * np.sin(2 * np.pi * f * 3.01 * x) * np.exp(-x * 8)
    return y * np.minimum(1, x / 0.004)


def save(name, y, peak):
    y = y / np.abs(y).max() * peak
    ch = 1 if y.ndim == 1 else 2
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(ch), "-i", "-", "-b:a", "192k",
                    str(OUT / f"{name}.mp3")], input=y.astype(np.float32).tobytes(), check=True)


def seq(notes, gap, sec=1.2, tail=0.4):
    y = np.zeros(int((gap * len(notes) + sec + tail) * R))
    for i, n in enumerate(notes):
        b = bell(n, sec)
        a = int(i * gap * R)
        y[a:a + len(b)] += b
    return y


def sweep(f0, f1, sec, power=1.0):
    x = t(sec)
    return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (x / sec) ** power) / R)


def glug():
    y = np.zeros(int(2.9 * R))
    for i in range(17):
        at, f = 0.02 + i * 0.155 + rng.uniform(-.03, .03), rng.uniform(260, 430) + i * 11
        d = rng.uniform(.09, .14)
        b = sweep(f, f * 1.9, d, 2) * np.sin(np.pi * t(d) / d) ** 1.5 * rng.uniform(.5, 1)
        a = int(at * R)
        y[a:a + len(b)] += b
    return y


def noise_band(sec, centre, width):
    n = int(sec * R)
    f = np.fft.rfftfreq(n, 1 / R)
    return np.fft.irfft(np.fft.rfft(rng.normal(size=n)) * np.exp(-((f - centre) / width) ** 2), n)


save("sfx/pop", sweep(320, 900, .11, .6) * np.sin(np.pi * t(.11) / .11), .5)
save("sfx/boing", sweep(210, 520, .30, .7) * np.exp(-t(.30) * 7) * np.minimum(1, t(.30) / .01), .4)
save("sfx/glug", glug(), .45)
x = t(3.2)
save("sfx/paint", noise_band(3.2, 900, 500) * np.minimum(1, x / .4) * np.minimum(1, (3.2 - x) / .8) * (1 + .3 * np.sin(x * 30)), .3)
save("sfx/sparkle", seq([84, 88, 91, 96, 100], .07), .45)
tada = seq([72, 76, 79, 84, 88, 91], .09)
low = seq([60, 64, 67], 0, 1.6, 0)
tada[: len(low)] += low[: len(tada)] * .4
save("sfx/tada", tada, .55)
save("sfx/ask", seq([79, 84], .16), .35)
save("sfx/magic", seq([72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96, 100, 103], .06), .55)
x = t(.7)
save("sfx/swish", noise_band(.7, 1300, 800) * np.sin(np.pi * x / .7) ** 2, .22)
print("tamam")
