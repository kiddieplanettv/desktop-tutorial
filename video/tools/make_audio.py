"""Müziği ve efektleri sentezler; hazır kayıt veya telifli ses kullanılmaz.

Kullanım (video/ içinde): python tools/make_audio.py
Çıktı: public/audio/music.mp3 (40 sn, döngüye uygun) ve public/audio/sfx/*.mp3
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


def pluck(midi, sec=1.1):
    """Yumuşak ukulele benzeri tel (Karplus-Strong)."""
    n, size = int(sec * R), int(R / hz(midi))
    buf = np.convolve(rng.uniform(-1, 1, size), np.ones(6) / 6, "same")
    out = np.empty(n)
    for start in range(0, n, size):
        part = buf[: min(size, n - start)]
        out[start:start + len(part)] = part
        buf = 0.5 * (buf + np.roll(buf, 1)) * 0.992
    return out * np.minimum(1, t(sec) / 0.003) * np.minimum(1, (sec - t(sec)) / 0.05)


def bass(midi, sec):
    x, f = t(sec), hz(midi)
    return (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(4 * np.pi * f * x)) * np.minimum(1, x / 0.01) * np.exp(-x * 2.2)


def save(name, y, peak):
    y = y / np.abs(y).max() * peak
    ch = 1 if y.ndim == 1 else 2
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", str(ch), "-i", "-", "-b:a", "192k",
                    str(OUT / f"{name}.mp3")], input=y.astype(np.float32).tobytes(), check=True)


def music():
    beat = 0.625  # 96 BPM
    total = int(64 * beat * R)
    mix = np.zeros((total, 2))

    def add(y, at, vol, pan=0.0):
        idx = (int(at * R) + np.arange(len(y))) % total  # sona taşan ses başa sarar: kesintisiz döngü
        np.add.at(mix[:, 0], idx, y * vol * (1 - max(0, pan)))
        np.add.at(mix[:, 1], idx, y * vol * (1 + min(0, pan)))

    C, G, A, F, D, E = (60, 64, 67), (59, 62, 67), (57, 60, 64), (57, 60, 65), (57, 62, 65), (59, 64, 67)
    chords = [C, G, A, F, C, G, F, G, A, F, C, G, D, G, C, C]
    roots = [48, 43, 45, 41, 48, 43, 41, 43, 45, 41, 48, 43, 38, 43, 48, 48]
    tune = [(0, 76, 1), (1, 79, 1), (2, 76, 2), (4, 74, 1), (5, 71, 1), (6, 74, 2), (8, 72, 1), (9, 76, 1), (10, 72, 2),
            (12, 69, 1.5), (13.5, 72, .5), (14, 77, 2), (16, 76, 1), (17, 79, 1), (18, 84, 2), (20, 83, 1), (21, 79, 1),
            (22, 74, 2), (24, 77, 1), (25, 76, 1), (26, 74, 1), (27, 72, 1), (28, 74, 3),
            (32, 72, 1), (33, 76, 1), (34, 81, 2), (36, 81, 1), (37, 79, 1), (38, 77, 2), (40, 79, 1), (41, 76, 1), (42, 72, 2),
            (44, 74, 1.5), (45.5, 76, .5), (46, 71, 2), (48, 74, 1), (49, 77, 1), (50, 81, 1), (51, 77, 1), (52, 79, 1), (53, 77, 1),
            (54, 74, 1), (55, 71, 1), (56, 72, 3)]
    for bar, (ch, root) in enumerate(zip(chords, roots)):
        for b, note, v in ((0, root, 1), (2, root + 7, .7)):
            add(bass(note, 1.1), (bar * 4 + b) * beat, .30 * v)
        for k, n in enumerate((0, 1, 2, 1, 0, 1, 2, 1)):
            add(pluck(ch[n] + (12 if k == 6 else 0)), (bar * 4 + k / 2) * beat, .26 if k % 2 == 0 else .18, -0.25 + 0.1 * n)
        for k in range(8):  # çok hafif çalkalayıcı
            x = t(0.07)
            hiss = np.diff(rng.normal(size=len(x) + 1)) * np.exp(-x * 60)
            add(hiss, (bar * 4 + k / 2) * beat, .012 if k % 2 else .006, 0.4)
    for at, note, length in tune:
        add(bell(note, 0.9 + 0.4 * length), at * beat, .20, 0.2)
    echo = np.roll(mix, int(0.31 * R), 0) * 0.16 + np.roll(mix[:, ::-1], int(0.47 * R), 0) * 0.10
    save("music", mix + echo, 0.7)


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


music()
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
