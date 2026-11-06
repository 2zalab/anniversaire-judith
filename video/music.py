"""Musique douce « Joyeux anniversaire » : intro en arpèges, piano, boîte à musique + nappe, accord final.
Usage : python3 music.py sortie.wav"""
import sys, wave
import numpy as np

SR = 44100
BEAT = 0.75            # secondes par temps (80 bpm, 3/4)
INTRO = 8.0
PASS = 26 * BEAT       # 19.5 s
OUTRO = 7.0
TOTAL = INTRO + 2 * PASS + OUTRO   # 54 s
L = np.zeros(int(SR * (TOTAL + 1)))
R = np.zeros_like(L)
rng = np.random.default_rng(7)

def hz(n):  # n = nom de note ex "C4"
    names = {"C":0,"D":2,"E":4,"F":5,"G":7,"A":9,"B":11}
    semi = names[n[0]] + (1 if "#" in n else 0)
    octv = int(n[-1])
    return 440.0 * 2 ** ((semi + 12 * (octv + 1) - 69) / 12)

def add(sig, t, pan=0.0, gain=1.0):
    i = int(t * SR)
    j = min(len(L), i + len(sig))
    sig = sig[: j - i] * gain
    L[i:j] += sig * np.cos((pan + 1) * np.pi / 4)
    R[i:j] += sig * np.sin((pan + 1) * np.pi / 4)

def piano(f, dur, vel=1.0):
    n = int(SR * (dur + 1.8))
    t = np.arange(n) / SR
    s = np.zeros(n)
    for k, a in enumerate([1, .5, .28, .14, .08, .04], start=1):
        fk = f * k * (1 + 0.0004 * k * k)
        s += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.6 + k * 0.9))
    att = np.minimum(1, t / 0.006)
    rel = np.where(t > dur, np.exp(-(t - dur) * 5), 1)
    return s * att * rel * vel * 0.32

def musicbox(f, vel=1.0):
    n = int(SR * 2.5)
    t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + 0.35 * np.sin(2 * np.pi * f * 4.02 * t) * np.exp(-t * 6)
    return s * np.minimum(1, t / 0.003) * vel * 0.22

def pad(freqs, dur):
    n = int(SR * (dur + 1.5))
    t = np.arange(n) / SR
    s = np.zeros(n)
    for f in freqs:
        for d in (-0.15, 0.15):
            s += np.sin(2 * np.pi * (f + d) * t) + 0.2 * np.sin(2 * np.pi * 2 * (f + d) * t)
    env = np.minimum(1, t / 1.2) * np.where(t > dur, np.exp(-(t - dur) * 2.5), 1)
    return s * env * 0.022

CH = {"C": ["C3","E3","G3","C4"], "Am": ["A2","E3","A3","C4"], "F": ["F2","C3","F3","A3"],
      "G": ["G2","D3","G3","B3"], "G7": ["G2","D3","F3","B3"], "C7": ["C3","E3","A#3","G3"]}

# ── Intro : arpèges ──
t0 = 0.6
for chord in ["C", "Am", "F", "G"]:
    notes = CH[chord] + [CH[chord][2].replace("3", "4")]
    for k, nn in enumerate(notes):
        add(piano(hz(nn), 1.4, 0.7), t0 + k * 0.3, pan=-0.3 + k * 0.15)
    add(pad([hz(x) for x in CH[chord][1:]], 1.7), t0)
    t0 += 1.85

SONG = [("G4",.75),("G4",.25),("A4",1),("G4",1),("C5",1),("B4",2),
        ("G4",.75),("G4",.25),("A4",1),("G4",1),("D5",1),("C5",2),
        ("G4",.75),("G4",.25),("G5",1),("E5",1),("C5",1),("B4",1),("A4",2),
        ("F5",.75),("F5",.25),("E5",1),("C5",1),("D5",1),("C5",3)]
# accords par mesure (3 temps), la mesure 1 commence au temps 1 (anacrouse)
BARS = ["C","G","G7","C","C7","F","C","G","C"]

def play_pass(start, style):
    b = 0.0
    for nn, d in SONG:
        f = hz(nn)
        if style == "piano":
            add(piano(f, d * BEAT, 0.9), start + b * BEAT, pan=0.1)
        else:
            add(musicbox(f * 2, 0.9), start + b * BEAT, pan=0.15)
            add(piano(f, d * BEAT, 0.45), start + b * BEAT, pan=-0.1)
        b += d
    # accompagnement : basse + accord doux
    add(piano(hz("C3"), BEAT, 0.4), start, pan=-0.4)
    for m, ch in enumerate(BARS):
        bt = start + (1 + 3 * m) * BEAT
        notes = CH[ch]
        add(piano(hz(notes[0]), 2.5 * BEAT, 0.55), bt, pan=-0.4)
        for k in (1, 2):
            for x in notes[1:]:
                add(piano(hz(x), 0.8 * BEAT, 0.22), bt + k * BEAT, pan=-0.2)
        if style == "box":
            add(pad([hz(x) for x in notes[1:]], 3 * BEAT), bt)

play_pass(INTRO, "piano")
play_pass(INTRO + PASS, "box")

# ── Outro : accord final scintillant ──
to = INTRO + 2 * PASS
for k, nn in enumerate(["C3", "G3", "C4", "E4", "G4", "C5", "E5", "G5", "C6"]):
    add(piano(hz(nn), 4.5, 0.55), to + k * 0.18, pan=-0.5 + k * 0.12)
add(pad([hz(x) for x in ["C3", "G3", "E4"]], 5), to)

# ── Réverbération (convolution avec bruit décroissant) ──
def reverb(x, seed):
    n = int(SR * 2.2)
    t = np.arange(n) / SR
    ir = np.random.default_rng(seed).standard_normal(n) * np.exp(-t * 3.2)
    ir[0] = 0
    ir /= np.sqrt((ir ** 2).sum())
    m = len(x) + n
    size = 1 << (m - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[: len(x)]
    return x + 0.35 * y

L, R = reverb(L, 1), reverb(R, 2)
st = np.stack([L, R], 1)[: int(SR * TOTAL)]
t = np.arange(len(st)) / SR
st *= np.minimum(1, t / 0.5)[:, None] * np.clip((TOTAL - t) / 2.5, 0, 1)[:, None]
st = st / np.abs(st).max() * 0.85
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype("<i2").tobytes())
print("ok", TOTAL, "s")
