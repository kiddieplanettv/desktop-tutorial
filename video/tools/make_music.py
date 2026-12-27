"""Filmin müziğini besteler: sahneleri, soruları ve kutlamaları izleyen tek parça.

Kullanım (video/ içinde): python tools/make_music.py
Gerekli: `apt-get install fluidsynth fluid-soundfont-gm` ve `pip install mido numpy`.
Enstrüman örnekleri: FluidR3 GM (Frank Wen, MIT lisansı). Beste bu dosyadadır.
Çıktı: public/audio/music.mp3 (film uzunluğunda)

Kareler src/film/script.ts ile aynı olmalı; akış değişirse SCENES ve bölümler de değişir.
"""

import random
import subprocess
import tempfile
from pathlib import Path

import mido
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FONT = "/usr/share/sounds/sf2/FluidR3_GM.sf2"
FPS, TICKS = 30, 960  # 1 sn = 960 tik
SCENES = dict(intro=0, orange=750, green=1612, purple=2474, pink=3336, recap=4198, magic=5258, goodbye=5728)
FILM = 6118

# ad: (kanal, GM program, ses, yön)
BAND = {
    "uke": (0, 24, 84, 46), "bass": (1, 32, 92, 64), "glock": (2, 9, 78, 84), "marimba": (3, 12, 92, 78),
    "pizz": (4, 45, 88, 50), "whistle": (5, 78, 66, 70), "clar": (6, 71, 74, 58), "strings": (7, 48, 58, 64),
    "harp": (8, 46, 84, 40), "flute": (10, 73, 74, 74), "accord": (11, 21, 50, 54), "bells": (12, 14, 60, 64),
}
KICK, STICK, CLAP, TAMB, SHAKE, WOOD_HI, WOOD_LO, TRI, CYMBAL, SNARE = 36, 37, 39, 54, 70, 76, 77, 81, 49, 38

rng = random.Random(11)
notes = []  # (saniye, süre, kanal, nota, şiddet)


class Part:
    """Bir sahne bölümünü (kare aralığı) eşit vuruşlara böler; vurgular sahneye tam oturur."""

    def __init__(self, scene, start, end, beats, key=0):
        self.t0, self.beats, self.key = (SCENES[scene] + start) / FPS, beats, key
        self.step = (end - start) / FPS / beats

    def play(self, name, beat, pitch, length=1.0, vel=80, move=True):
        channel = 9 if name == "drum" else BAND[name][0]
        human = rng.uniform(-0.006, 0.006)
        shift = self.key if move and name != "drum" else 0
        notes.append((max(0, self.t0 + beat * self.step + human), length * self.step * 0.95, channel, pitch + shift,
                      max(1, min(127, int(vel + rng.uniform(-5, 5))))))

    def tune(self, name, melody, vel=80, up=0, at=0):
        for beat, pitch, length in melody:
            if at + beat < self.beats:
                self.play(name, at + beat, pitch + up, length, vel + (6 if beat % 2 == 0 else 0))


CHORDS = {
    "C": (48, (60, 64, 67, 72)), "F": (41, (60, 65, 69, 72)), "G": (43, (59, 62, 67, 71)), "Am": (45, (60, 64, 69, 72)),
    "Dm": (50, (62, 65, 69, 74)), "Em": (40, (59, 64, 67, 71)), "G7": (43, (59, 65, 67, 71)), "Fm": (41, (60, 65, 68, 72)),
    "E": (40, (59, 64, 68, 71)), "A": (45, (61, 64, 69, 73)),
}


def groove(p, chords, start=0.0, level=1.0, drums=1, strum=True):
    """Zıplayan eşlik: bas - tel, bas - tel; chords = [(akor, vuruş)]."""
    beat = start
    for name, length in chords:
        root, tones = CHORDS[name]
        for i in range(int(length)):
            b = beat + i
            if b >= p.beats:
                return
            low = root if i % 2 == 0 else root + (7 if root < 45 else -5)
            p.play("bass", b, low, 0.7, 84 * level)
            if strum:
                for half, v in ((0.5, 74), (0.75, 46)) if i % 2 == 0 else ((0.5, 70),):
                    for k, tone in enumerate(tones):
                        p.play("uke", b + half + k * 0.018, tone, 0.35, v * level)
            if drums:
                p.play("drum", b, KICK if i % 2 == 0 else STICK, 0.2, (58 if i % 2 == 0 else 40) * level)
                p.play("drum", b + 0.5, SHAKE, 0.1, 50 * level)
                p.play("drum", b, SHAKE, 0.1, 34 * level)
            if drums > 1:
                p.play("drum", b + 0.5, TAMB, 0.1, 44 * level)
                if i % 2:
                    p.play("drum", b, CLAP, 0.2, 82 * level)
        beat += length


# Ana ezgi (kutlama nakaratı) ve yumuşak tema
HOOK = [(0, 79, .5), (.5, 79, .5), (1, 84, 1), (2, 84, .5), (2.5, 86, .5), (3, 88, 1),
        (4, 89, .5), (4.5, 88, .5), (5, 86, .5), (5.5, 84, .5), (6, 83, .5), (6.5, 86, .5), (7, 79, 1)]
HOOK_END = [(8, 84, .5), (8.5, 88, .5), (9, 91, .9)]
HOOK_2 = [(8, 79, .5), (8.5, 79, .5), (9, 84, 1), (10, 84, .5), (10.5, 86, .5), (11, 88, 1),
          (12, 91, .5), (12.5, 89, .5), (13, 88, .5), (13.5, 86, .5), (14, 84, 2)]
THEMES = {
    "orange": [(0, 76, .5), (.5, 79, .5), (1, 84, 1), (2, 83, .5), (2.5, 81, .5), (3, 79, 1), (4, 77, .5), (4.5, 81, .5), (5, 84, 1),
               (6, 81, 1), (8, 76, .5), (8.5, 79, .5), (9, 84, .5), (9.5, 79, .5), (10, 77, .5), (10.5, 76, .5), (11, 74, 1)],
    "green": [(0, 79, 1), (1, 76, .5), (1.5, 79, .5), (2, 81, 1), (3, 79, 1), (4, 77, 1), (5, 74, .5), (5.5, 77, .5), (6, 79, 2),
              (8, 76, 1), (9, 72, .5), (9.5, 76, .5), (10, 74, 1), (11, 79, 1)],
    "purple": [(0, 72, .5), (.75, 76, .25), (1, 79, .5), (1.5, 76, .5), (2, 81, .5), (2.75, 79, .25), (3, 76, 1), (4, 77, .5),
               (4.75, 81, .25), (5, 84, .5), (5.5, 81, .5), (6, 79, 1), (7, 74, 1), (8, 72, .5), (8.75, 76, .25), (9, 79, 1), (10, 77, .5),
               (10.75, 74, .25), (11, 71, 1)],
    "pink": [(0, 84, 1.5), (1.5, 83, .5), (2, 79, 2), (4, 81, 1.5), (5.5, 79, .5), (6, 76, 2), (8, 76, 1), (9, 84, 1), (10, 83, 1), (11, 79, 1)],
}


def round_music(scene, key, lead, second):
    look = Part(scene, 0, 222, 12, key)
    groove(look, [("C", 4), ("F", 2), ("C", 2), ("C", 2), ("G7", 2)], level=0.86)
    look.tune(lead, THEMES[scene], 76)

    ask = Part(scene, 222, 337, 6, key)
    groove(ask, [("Am", 2), ("Dm", 2), ("G", 2)], level=0.66, drums=0)
    for b, n in ((0, 72), (1, 76), (2, 74), (3, 77), (4, 79), (5, 83)):
        ask.play("pizz", b, n, .5, 74)

    # Bekleme: yalnızca tik tak ve soru gibi yükselen iki nota; cevap için yer kalır
    wait = Part(scene, 337, 432, 5, key)
    for b in range(5):
        wait.play("drum", b, WOOD_HI if b % 2 == 0 else WOOD_LO, .2, 66)
        wait.play("pizz", b, 67 if b % 2 == 0 else 71, .4, 64)
    for b in (1.5, 3.5):
        wait.play("glock", b, 79, .4, 58)
        wait.play("glock", b + .5, 83, 1, 62)

    mix = Part(scene, 432, 525, 5, key)  # karışım: dönen marimba, yükselen tonlar
    for i in range(20):
        root = (60, 62, 64, 65, 67)[i // 4]
        mix.play("marimba", i / 4, root + (0, 4, 7, 12)[i % 4] + (12 if i // 4 % 2 else 0), .25, 62 + i * 1.7)
    for b in range(5):
        mix.play("bass", b, 43, .8, 66 + b * 5)
        mix.play("drum", b, KICK, .2, 50 + b * 5)
        mix.play("drum", b + .5, SHAKE, .1, 48 + b * 5)

    paint = Part(scene, 525, 678, 8, key)  # boyama: arp ve yaylılar büyür
    for start, name in ((0, "F"), (2, "G"), (4, "Am"), (6, "G7")):
        root, tones = CHORDS[name]
        for tone in tones[:3]:
            paint.play("strings", start, tone, 2, 58 + start * 5)
        paint.play("bass", start, root, 1.8, 74)
        ladder = [tones[0], tones[1], tones[2], tones[0] + 12, tones[1] + 12, tones[2] + 12, tones[1] + 12, tones[0] + 12]
        for i, tone in enumerate(ladder):
            paint.play("harp", start + i / 4, tone, .8, 66 + start * 3)
    for b in range(8):
        paint.play("drum", b, SHAKE, .1, 40 + b * 4)
        paint.play("drum", b + .5, SHAKE, .1, 48 + b * 4)
    for i in range(6):
        paint.play("drum", 6.5 + i / 4, SNARE, .1, 34 + i * 9)

    joy = Part(scene, 678, 862, 10, key)  # kutlama: nakarat
    joy.play("drum", 0, CYMBAL, 2, 58)
    groove(joy, [("C", 4), ("F", 2), ("G", 2), ("C", 2)], drums=2)
    for name, v, up in ((lead, 88, 0), (second, 66, 0), ("glock", 58, 12)):
        joy.tune(name, HOOK + HOOK_END, v, up)
    for b, n in ((0, 64), (2, 67), (4, 69), (6, 71), (8, 76)):
        joy.play("accord", b, n, 1.8, 62)


def intro():
    title = Part("intro", 0, 144, 8)
    groove(title, [("C", 4), ("F", 2), ("G", 2)], drums=2, level=.92)
    title.tune("whistle", HOOK, 88)
    title.tune("glock", HOOK, 64, 12)

    hello = Part("intro", 144, 402, 14)
    groove(hello, [("C", 4)], level=.72)
    hello.tune("clar", [(0, 76, 1), (1, 79, 1), (2, 76, 1), (3, 72, 1)], 66)
    # Renkler kaybolmuş: kısa ve yumuşak bir hüzün, sonra umut
    for b, name in ((4, "Am"), (6, "Dm"), (8, "Am"), (10, "F"), (12, "G7")):
        root, tones = CHORDS[name]
        hello.play("bass", b, root, 1.8, 58)
        for i, tone in enumerate((*tones[:3], tones[1])):
            hello.play("harp", b + i / 2, tone, 1, 58)
        for tone in tones[:3]:
            hello.play("strings", b, tone, 1.9, 44)
    hello.tune("clar", [(4, 81, 1.5), (5.5, 79, .5), (6, 77, 2), (8, 76, 1), (9, 74, 1), (10, 72, 1), (11, 74, 1), (12, 77, 1), (13, 79, 1)], 64)

    machine = Part("intro", 402, 515, 6)
    machine.play("drum", 0, CYMBAL, 2, 62)
    groove(machine, [("C", 2), ("F", 2), ("G", 2)], drums=2, level=.84)
    machine.tune("marimba", [(0, 72, .5), (.5, 76, .5), (1, 79, .5), (1.5, 84, .5), (2, 81, .5), (2.5, 77, .5), (3, 81, .5), (3.5, 84, .5),
                             (4, 83, .5), (4.5, 79, .5), (5, 83, .5), (5.5, 86, .5)], 80)

    jars = Part("intro", 515, 626, 6)
    groove(jars, [("Am", 2), ("F", 2), ("G", 2)], level=.74)
    jars.tune("glock", [(0, 84, 1), (1, 88, 1), (2, 89, 1), (3, 84, 1), (4, 86, 1), (5, 91, 1)], 60)

    go = Part("intro", 626, 750, 7)
    groove(go, [("C", 2), ("F", 2), ("G", 2), ("C", 1)], drums=2, level=.86)
    go.tune("whistle", [(0, 79, .5), (.5, 79, .5), (1, 84, 1), (2, 81, .5), (2.5, 84, .5), (3, 86, 1), (4, 83, .5), (4.5, 86, .5), (5, 83, 1), (6, 84, 1)], 78)


def recap():
    start = Part("recap", 0, 72, 4)
    groove(start, [("C", 2), ("G", 2)], level=.86)
    start.tune("marimba", [(0, 72, .5), (.5, 76, .5), (1, 79, 1), (2, 83, .5), (2.5, 79, .5), (3, 86, 1)], 78)
    # Aynı oyun dört kez, sırayla iki tonda: soru - bekleme - cevap
    for i, (key, lead) in enumerate(((0, "whistle"), (5, "flute"), (0, "clar"), (5, "whistle"))):
        p = Part("recap", 72 + i * 232, 72 + (i + 1) * 232, 12, key)
        groove(p, [("C", 2), ("Am", 2)], level=.7, drums=1)
        p.tune("pizz", [(0, 72, .5), (1, 76, .5), (2, 79, .5), (3, 83, .5)], 76)
        for b in range(4, 9):
            p.play("drum", b, WOOD_HI if b % 2 == 0 else WOOD_LO, .2, 64)
            p.play("pizz", b, 67 if b % 2 == 0 else 71, .4, 60)
        p.play("drum", 9, CYMBAL, 1.5, 44)
        groove(p, [("C", 1), ("G", 1), ("C", 1)], start=9, drums=2, level=.9)
        for name, v, up in ((lead, 88, 0), ("glock", 60, 12)):
            p.tune(name, [(9, 79, .5), (9.5, 84, .5), (10, 86, .5), (10.5, 83, .5), (11, 88, 1)], v, up)
    end = Part("recap", 1000, 1060, 3)
    end.tune("glock", [(0, 84, .5), (.5, 86, .5), (1, 88, .5), (1.5, 91, .5), (2, 96, 1)], 64)
    for n in (60, 64, 67):
        end.play("strings", 0, n, 3, 56)


def finale():
    ready = Part("magic", 0, 170, 9)
    groove(ready, [("Am", 2), ("F", 2), ("C", 2), ("G7", 3)], level=.76)
    ready.tune("clar", [(0, 76, 1), (1, 81, 1), (2, 84, 1), (3, 81, 1), (4, 79, 1), (5, 84, 1), (6, 86, 1), (7, 83, 1), (8, 79, 1)], 66)

    count = Part("magic", 170, 254, 4)  # Bir, iki, üç: her sayıda bir vuruş
    for b, name in ((0, "F"), (2, "G")):
        for tone in CHORDS[name][1]:
            count.play("pizz", b, tone, .6, 92)
            count.play("strings", b, tone, 1.8, 56 + b * 8)
        count.play("bass", b, CHORDS[name][0], 1, 90)
        count.play("drum", b, KICK, .2, 88)
    three = Part("magic", 254, 278, 1)
    for tone in CHORDS["G7"][1]:
        three.play("strings", 0, tone + 12, 1, 88)
    three.play("drum", 0, KICK, .2, 94)
    for i in range(8):
        three.play("drum", i / 8, SNARE, .1, 40 + i * 8)

    burst = Part("magic", 278, 334, 3)  # renk dalgası
    burst.play("drum", 0, CYMBAL, 3, 88)
    for tone in (48, 60, 64, 67, 72, 76):
        burst.play("strings", 0, tone, 3, 84)
    scale = (60, 64, 67, 72, 76, 79, 84, 88, 91, 96, 100, 103)
    for i, tone in enumerate(scale):
        burst.play("harp", i / 6, tone, 1.5, 84)
        burst.play("glock", i / 6 + .5, tone, 1, 62)
    burst.play("bells", 0, 72, 3, 76)

    party = Part("magic", 334, 470, 8)
    groove(party, [("C", 4), ("F", 2), ("G", 2)], drums=2)
    for name, v, up in (("whistle", 94, 0), ("flute", 74, 0), ("glock", 64, 12), ("accord", 58, -12)):
        party.tune(name, HOOK, v, up)

    thanks = Part("goodbye", 0, 142, 8)
    groove(thanks, [("C", 4), ("F", 2), ("G", 2)], level=.8)
    thanks.tune("clar", [(b, n, d) for b, n, d in HOOK], 70, -12)
    for b, tones in ((0, (64, 67, 72)), (4, (65, 69, 72)), (6, (62, 67, 71))):
        for n in tones:
            thanks.play("strings", b, n, 4 if b == 0 else 2, 48)

    bye = Part("goodbye", 142, 228, 5)
    groove(bye, [("Am", 2), ("F", 1), ("G", 2)], level=.78)
    bye.tune("flute", [(0, 84, 1), (1, 88, 1), (2, 89, 1), (3, 86, 1), (4, 83, 1)], 70)

    last = Part("goodbye", 228, 390, 8)
    groove(last, [("C", 2), ("F", 1), ("G", 1)], drums=2, level=.95)
    for name, v, up in (("whistle", 90, 0), ("glock", 62, 12)):
        last.tune(name, [(0, 79, .5), (.5, 84, .5), (1, 88, 1), (2, 89, .5), (2.5, 88, .5), (3, 86, .5), (3.5, 83, .5), (4, 84, 1.5)], v, up)
    last.play("drum", 4, CYMBAL, 3, 56)
    last.play("bass", 4, 48, 3, 88)
    for i, tone in enumerate((60, 64, 67, 72, 76, 79, 84)):
        last.play("harp", 4 + i / 8, tone, 3, 76)
        last.play("strings", 4, tone if tone < 80 else 72, 3, 50)
    last.play("bells", 5, 84, 3, 58)
    last.play("glock", 5.5, 96, 2, 62)


def write_midi(path):
    track = mido.MidiTrack()
    midi = mido.MidiFile(ticks_per_beat=TICKS)
    midi.tracks.append(track)
    track.append(mido.MetaMessage("set_tempo", tempo=1_000_000))
    for channel, program, volume, pan in BAND.values():
        track.append(mido.Message("program_change", channel=channel, program=program))
        for control, value in ((7, volume), (10, pan), (91, 46), (93, 12)):
            track.append(mido.Message("control_change", channel=channel, control=control, value=value))
    for control, value in ((7, 74), (91, 30)):
        track.append(mido.Message("control_change", channel=9, control=control, value=value))
    events = []
    for at, length, channel, pitch, vel in notes:
        events.append((round(at * TICKS), 1, mido.Message("note_on", channel=channel, note=pitch, velocity=vel)))
        events.append((round((at + length) * TICKS), 0, mido.Message("note_off", channel=channel, note=pitch)))
    now = 0
    for tick, _, message in sorted(events, key=lambda e: (e[0], e[1])):
        track.append(message.copy(time=tick - now))
        now = tick
    midi.save(path)


intro()
round_music("orange", 0, "whistle", "marimba")
round_music("green", 5, "clar", "flute")
round_music("purple", 0, "marimba", "accord")
round_music("pink", 5, "flute", "bells")
recap()
finale()

with tempfile.TemporaryDirectory() as tmp:
    write_midi(f"{tmp}/m.mid")
    subprocess.run(["fluidsynth", "-ni", "-q", "-g", "0.5", "-r", "44100", "-o", "synth.reverb.room-size=0.5", "-o", "synth.reverb.level=0.5",
                    "-F", f"{tmp}/m.wav", FONT, f"{tmp}/m.mid"], check=True, capture_output=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmp}/m.wav", "-t", str(FILM / FPS), "-af",
                    "highpass=f=45,acompressor=threshold=-20dB:ratio=2.5:attack=15:release=200,loudnorm=I=-18:TP=-2:LRA=9,aresample=44100",
                    "-b:a", "192k", str(ROOT / "public/audio/music.mp3")], check=True)
print(len(notes), "nota")
