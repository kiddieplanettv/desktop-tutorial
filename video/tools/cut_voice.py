"""Seslendirme kayıtlarını replik replik keser ve ağız hareketini çıkarır.

Kullanım (video/ içinde): python tools/cut_voice.py
Kaynak: voice/<sahne>.mp3 ve voice/lines.json ([kimlik, metin, başlangıç sn, bitiş sn])
Çıktı:  public/audio/voice/<kimlik>.mp3 ve src/film/voice.json
Kaydı olmayan replik, metin uzunluğuna göre sessiz yer tutucu alır.
"""

import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RATE, FPS = 44100, 30
OUT = ROOT / "public/audio/voice"
OUT.mkdir(parents=True, exist_ok=True)


def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def edges(x, start, end, floor):
    """Kelime sınırını, sesin gerçekten başladığı ve sustuğu yere oturtur."""
    hop = RATE // 100
    level = np.sqrt(np.convolve(x ** 2, np.ones(hop) / hop, "same"))[::hop]
    a, b = int(start * 100), min(int(end * 100), len(level) - 1)
    while a > 0 and start * 100 - a < 60 and level[a] > floor:
        a -= 1
    while b < len(level) - 1 and b - end * 100 < 60 and level[b] > floor:
        b += 1
    return max(0, a - 3) * hop, min(len(x), (b + 5) * hop)


data = {}
for name, lines in json.loads((ROOT / "voice/lines.json").read_text()).items():
    source = ROOT / f"voice/{name}.mp3"
    x = load(source) if source.exists() else None
    if x is not None:
        loud = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
        x = x * (0.14 / loud)
    for item in lines:
        key, text = item[:2]
        letters = [c for c in text.lower() if c.isalpha()]
        if x is None or len(item) < 4:
            data[key] = {"text": text, "silent": True, "mouth": [0.0] * round(len(letters) * 2.1)}
            print("KAYIT YOK", key)
            continue
        a, b = edges(x, item[2], item[3], 0.006)
        cut = x[a:b].copy()
        n = min(len(cut) // 4, int(0.02 * RATE))
        cut[:n] *= np.linspace(0, 1, n)
        cut[-2 * n:] *= np.linspace(1, 0, 2 * n)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-b:a", "192k",
                        str(OUT / f"{key}.mp3")], input=np.clip(cut, -0.98, 0.98).astype(np.float32).tobytes(), check=True)
        step = RATE // FPS
        env = np.array([np.sqrt(np.mean(cut[i:i + step] ** 2)) for i in range(0, len(cut) - step // 2, step)])
        env = np.clip(env / (np.percentile(env, 88) + 1e-6), 0, 1) ** 0.8
        env[env < 0.12] = 0
        # Yuvarlak ünlüler (o, ö, u, ü): harfler sesli karelere eşit dağıtılır
        voiced = np.nonzero(env)[0]
        mouth = [round(float(v), 2) for v in env]
        for k, i in enumerate(voiced):
            if letters[int(k / len(voiced) * len(letters))] in "oöuü" and env[i] > 0.4:
                mouth[i] = -1
        data[key] = {"text": text, "mouth": mouth}
target = ROOT / "src/film/voice.json"
target.parent.mkdir(exist_ok=True)
target.write_text(json.dumps(data, ensure_ascii=False) + "\n")
print({k: round(len(v["mouth"]) / FPS, 1) for k, v in data.items()})
