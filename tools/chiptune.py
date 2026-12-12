#!/usr/bin/env python3
"""Original 8-bit sound generator — 100% synthesized, royalty-free, no samples.

Usage:
  python3 tools/chiptune.py library  [--out media/library/sfx]      # writes every SFX as WAV
  python3 tools/chiptune.py music    --seconds 25 --bpm 120 --out x.wav [--seed 3] [--mood march|tense|epic]
  python3 tools/chiptune.py track    cues.json --seconds 25 --out sfx.wav
      cues.json = [{"t": 2.5, "sfx": "march"}, {"t": 7.0, "sfx": "clash", "gain": 0.8}, ...]   (t in seconds)

SFX names: blip, select, whoosh, clash, sword, hit, explosion, cannon, horn, fanfare, march, drum, coin, defeat, riser
"""
import argparse, json, os, sys
import numpy as np
import wave

SR = 44100


def write(path, x):
    os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
    x = np.clip(x, -1, 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


def t_(sec):
    return np.arange(int(SR * sec)) / SR


def env(n, a=0.005, d=0.1, s=0.6, r=0.05, sec=None):
    sec = sec or n / SR
    t = np.arange(n) / SR
    e = np.ones(n) * s
    ai = t < a
    e[ai] = t[ai] / a
    di = (t >= a) & (t < a + d)
    e[di] = 1 - (1 - s) * (t[di] - a) / d
    ri = t > sec - r
    e[ri] *= np.clip((sec - t[ri]) / r, 0, 1)
    return e


def square(f, sec, duty=0.5):
    t = t_(sec)
    f = np.broadcast_to(f, t.shape) if np.ndim(f) else np.full(t.shape, f)
    ph = np.cumsum(f) / SR
    return np.where((ph % 1) < duty, 1.0, -1.0)


def tri(f, sec):
    t = t_(sec)
    f = np.full(t.shape, f) if not np.ndim(f) else f
    ph = np.cumsum(f) / SR
    return 2 * np.abs(2 * (ph % 1) - 1) - 1


def noise(sec, seed=0, step=1):
    rng = np.random.default_rng(seed)
    n = int(SR * sec)
    x = rng.uniform(-1, 1, n // step + 1)
    return np.repeat(x, step)[:n]


def add(out, s, seg):
    if s < len(out):
        out[s:s + len(seg)] += seg[: len(out) - s]


def note(n):  # midi -> Hz
    return 440 * 2 ** ((n - 69) / 12)


def sweep(f0, f1, sec):
    return np.geomspace(f0, f1, int(SR * sec))


SFX = {
    "blip": lambda: square(note(84), 0.06, 0.25) * env(int(SR * .06), d=.03, s=.3, r=.02) * .5,
    "select": lambda: np.concatenate([square(note(76), .05, .25), square(note(83), .08, .25)]) * .45,
    "whoosh": lambda: noise(.35, 1, 3) * np.sin(np.linspace(0, np.pi, int(SR * .35))) ** 2 * .5,
    "clash": lambda: (noise(.18, 2, 2) * env(int(SR * .18), d=.08, s=.1, r=.05) + square(sweep(1800, 900, .18), .18, .125) * env(int(SR * .18), d=.05, s=0, r=.01) * .4) * .6,
    "sword": lambda: square(sweep(2400, 600, .12), .12, .125) * env(int(SR * .12), d=.08, s=0, r=.02) * .5,
    "hit": lambda: (noise(.12, 3, 4) + square(sweep(300, 60, .12), .12)) * env(int(SR * .12), d=.1, s=0, r=.01) * .45,
    "explosion": lambda: noise(.9, 4, 8) * np.exp(-t_(.9) * 4) * .8,
    "cannon": lambda: (noise(.6, 5, 10) * np.exp(-t_(.6) * 6) + tri(sweep(120, 40, .6), .6) * np.exp(-t_(.6) * 5)) * .8,
    "horn": lambda: (square(note(57), .7, .5) * .5 + square(note(64), .7, .5) * .3) * env(int(SR * .7), a=.05, d=.2, s=.7, r=.15) * .5,
    "fanfare": lambda: np.concatenate([square(note(n), d, .5) * env(int(SR * d), d=.05, s=.7, r=.02) for n, d in [(67, .12), (72, .12), (76, .12), (79, .35)]]) * .4,
    "drum": lambda: (tri(sweep(160, 50, .15), .15) + noise(.15, 6, 6) * .3) * np.exp(-t_(.15) * 20) * .8,
    "coin": lambda: np.concatenate([square(note(83), .06, .5), square(note(88), .25, .5) * np.exp(-t_(.25) * 8)]) * .35,
    "defeat": lambda: np.concatenate([square(note(n), .2, .5) * env(int(SR * .2), d=.05, s=.6, r=.03) for n in [67, 63, 60, 55]]) * .4,
    "riser": lambda: square(sweep(200, 1600, 1.2), 1.2, .25) * np.linspace(0, 1, int(SR * 1.2)) * .3,
}


def jingle():
    """Fips leitmotif — short, cheeky, recognisable (original melody)."""
    seq = [(72, .10), (76, .10), (79, .10), (84, .22), (0, .06), (81, .10), (84, .30)]
    out = []
    for n, d in seq:
        if n == 0:
            out.append(np.zeros(int(SR * d)))
            continue
        lead = square(note(n), d, .25) * env(int(SR * d), d=.04, s=.7, r=.02) * .35
        harm = tri(note(n - 12), d) * env(int(SR * d), d=.04, s=.7, r=.02) * .25
        out.append(lead + harm)
    return np.concatenate(out)


def gallop():
    beat = .11
    out = np.zeros(int(SR * beat * 4))
    d = SFX["drum"]()[: int(SR * .08)] * .5
    for i, g in enumerate([1, .6, .9, 0]):
        add(out, int(i * beat * SR), d * g)
    return out


SFX["jingle"] = jingle
SFX["gallop"] = gallop
SFX["wipe"] = lambda: square(sweep(1200, 200, .3), .3, .125) * np.linspace(.4, 0, int(SR * .3)) * .5
def plane():
    """Propeller drone, fades in and out (2.4 s)."""
    sec = 2.4
    buzz = square(note(38) + 1.5 * np.sin(t_(sec) * 2 * np.pi * 9), sec, .3) * .35 + noise(sec, 21, 12) * .15
    return buzz * np.sin(np.linspace(0, np.pi, int(SR * sec))) ** 1.5 * .6


def rattle():
    """Rapid tick burst (machine-gun-like, cartoon), 0.6 s."""
    out = np.zeros(int(SR * .6))
    for k in range(9):
        add(out, int(k * .065 * SR), (noise(.035, 30 + k, 2) + square(220, .035, .25) * .4) * np.exp(-t_(.035) * 70) * .55)
    return out


SFX["plane"] = plane
SFX["rattle"] = rattle
SFX["inflate"] = lambda: (noise(.7, 41, 3) * .35 + square(sweep(180, 900, .7), .7, .125) * .25) * np.linspace(.3, 1, int(SR * .7)) * np.where(t_(.7) > .62, 0, 1) * .6
SFX["splash"] = lambda: noise(.5, 51, 2) * np.exp(-t_(.5) * 7) * np.sin(np.linspace(0, np.pi, int(SR * .5))) * .6
SFX["rumble"] = lambda: (tri(sweep(55, 45, 1.4), 1.4) * .6 + noise(1.4, 61, 16) * .25) * np.sin(np.linspace(0, np.pi, int(SR * 1.4))) * .7
SFX["slam"] = lambda: (noise(.35, 9, 6) * np.exp(-t_(.35) * 9) + tri(sweep(90, 35, .35), .35) * np.exp(-t_(.35) * 6)) * .9


# --- PIXEL ARENA (Zweitkanal) ---
def whistle():
    """Referee whistle: shrill trill (0.5 s)."""
    sec = .5
    f = 2600 + 180 * np.sign(np.sin(t_(sec) * 2 * np.pi * 28))
    return square(f, sec, .5) * env(int(SR * sec), a=.01, d=.05, s=.8, r=.08) * .22


def roar():
    """Big-cat roar: noisy growl sweeping down (0.8 s)."""
    sec = .8
    g = square(sweep(260, 70, sec) * (1 + .08 * np.sin(t_(sec) * 2 * np.pi * 31)), sec, .3) * .5 + noise(sec, 71, 5) * .5
    return g * np.sin(np.linspace(0, np.pi, int(SR * sec))) ** .6 * .7


def reel():
    """Slot-reel ticking (1 s of fast clicks)."""
    out = np.zeros(int(SR * 1.0))
    for k in range(22):
        add(out, int(k * .045 * SR), square(note(90), .012, .5) * .25)
    return out


SFX["whistle"] = whistle
SFX["roar"] = roar
SFX["reel"] = reel
SFX["klack"] = lambda: (noise(.08, 81, 2) * np.exp(-t_(.08) * 40) + square(note(60), .08, .5) * np.exp(-t_(.08) * 30) * .6) * .8
SFX["ko"] = lambda: np.concatenate([square(note(n), .16, .5) * env(int(SR * .16), d=.05, s=.6, r=.03) for n in [72, 67, 64, 48]]) * .45


def crowd(sec=4.0):
    """Stadium crowd bed: band-limited noise with slow swells (loopable texture)."""
    n = int(SR * sec)
    x = noise(sec, 91, 3)
    k = 60
    x = np.convolve(x, np.ones(k) / k, mode="same")  # soft low-pass
    sw = 0.6 + 0.4 * np.sin(np.linspace(0, 2 * np.pi * sec / 1.7, n)) * np.sin(np.linspace(0, 2 * np.pi * sec / 2.9, n))
    return x * sw * 2.2


def cheer():
    """Crowd roar swell (1.6 s)."""
    sec = 1.6
    x = crowd(sec) * 1.6
    return x * np.sin(np.linspace(0, np.pi, int(SR * sec))) ** 0.7


def stab():
    """Super-move chord stab (0.5 s)."""
    sec = .5
    ch = sum(square(note(n), sec, .5) for n in [55, 62, 67, 74]) * .18
    return ch * np.exp(-t_(sec) * 4)


def impact():
    """Heavy layered hit for big moments."""
    out = SFX["slam"]() * 0.9
    h = SFX["hit"]() * .7
    out[: len(h)] += h[: len(out)]
    return out


SFX["crowd"] = crowd
SFX["cheer"] = cheer
SFX["stab"] = stab
SFX["impact"] = impact


def blip(midi):
    d = .035
    return square(note(midi), d, .5) * env(int(SR * d), a=.002, d=.01, s=.6, r=.01) * .22


def march_loop():
    beat = 0.5
    out = np.zeros(int(SR * beat * 4))
    d = SFX["drum"]()
    for i, g in enumerate([1, .5, .8, .5]):
        s = int(i * beat * SR)
        out[s:s + len(d)] += d[: len(out) - s] * g
    return out * .8


SFX["march"] = march_loop


def music(seconds, bpm=120, seed=0, mood="march"):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    keys = {"march": [60, 64, 67, 72], "tense": [57, 60, 63, 68], "epic": [62, 65, 69, 74]}
    scale = {"march": [0, 2, 4, 5, 7, 9, 11, 12], "tense": [0, 2, 3, 5, 7, 8, 10, 12], "epic": [0, 2, 3, 5, 7, 8, 10, 12]}[mood]
    root = keys[mood][0]
    prog = {"march": [0, 5, 7, 5], "tense": [0, 8, 5, 7], "epic": [0, 8, 3, 10]}[mood]
    n = int(SR * seconds)
    out = np.zeros(n + SR)
    bars = int(seconds / (beat * 4)) + 1
    melody = [rng.choice(scale) for _ in range(16)]
    for b in range(bars):
        chord = prog[b % 4]
        bs = b * 4 * beat
        # bass (triangle), eighths
        for k in range(8):
            f = note(root - 12 + chord + (12 if k % 2 else 0))
            seg = tri(f, beat / 2) * env(int(SR * beat / 2), d=.05, s=.6, r=.02) * .35
            add(out, int((bs + k * beat / 2) * SR), seg)
        # lead (square 25%), quarter notes from motif
        for k in range(4):
            m = melody[(b % 4) * 4 + k]
            f = note(root + 12 + chord + m)
            seg = square(f, beat * .9, .25) * env(int(SR * beat * .9), d=.1, s=.5, r=.05) * .16
            add(out, int((bs + k * beat) * SR), seg)
        # drums
        for k in range(4):
            d = SFX["drum"]() * (.5 if k % 2 else .7)
            add(out, int((bs + k * beat) * SR), d)
            if k % 2:
                hh = noise(.04, b * 10 + k, 1) * np.exp(-t_(.04) * 60) * .15
                add(out, int((bs + k * beat + beat / 2) * SR), hh)
    out = out[:n]
    fade = int(SR * 1.0)
    out[-fade:] *= np.linspace(1, 0, fade)
    return out * .8


def track(cues, seconds):
    out = np.zeros(int(SR * seconds) + SR * 2)
    for c in cues:
        x = SFX[c["sfx"]]() * c.get("gain", 1.0)
        rep = c.get("repeat", 1)
        for r in range(rep):
            s = int((c["t"] + r * len(x) / SR) * SR)
            if s >= len(out):
                break
            out[s:s + len(x)] += x[: len(out) - s]
    return out[: int(SR * seconds)]


def river(sec=4.0):
    """Mountain river bed (loopable): smoothed noise with a gentle babble."""
    n = int(SR * sec)
    x = noise(sec, 131, 2)
    x = np.convolve(x, np.ones(18) / 18, mode="same")
    bab = 0.7 + 0.3 * np.sin(np.linspace(0, 2 * np.pi * sec * 3.3, n)) * np.sin(np.linspace(0, 2 * np.pi * sec * 1.1, n))
    return x * bab * 1.6


def chirp():
    """Two quick 8-bit bird chirps (0.35 s)."""
    a = square(sweep(2400, 3400, .07), .07, .25) * np.linspace(1, .2, int(SR * .07))
    gap = np.zeros(int(SR * .06))
    b = square(sweep(2600, 3800, .09), .09, .25) * np.linspace(1, .1, int(SR * .09))
    return np.concatenate([a, gap, b, gap, gap]) * .22


SFX["river"] = river
SFX["chirp"] = chirp


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("mode", choices=["library", "music", "track"])
    ap.add_argument("cues", nargs="?")
    ap.add_argument("--out")
    ap.add_argument("--seconds", type=float, default=25)
    ap.add_argument("--bpm", type=float, default=120)
    ap.add_argument("--seed", type=int, default=0)
    ap.add_argument("--mood", default="march", choices=["march", "tense", "epic"])
    a = ap.parse_args()
    if a.mode == "library":
        out = a.out or os.path.join(os.path.dirname(__file__), "..", "media", "library", "sfx")
        for k, f in SFX.items():
            write(os.path.join(out, k + ".wav"), f())
        print("wrote", len(SFX), "sfx to", os.path.abspath(out))
    elif a.mode == "music":
        write(a.out, music(a.seconds, a.bpm, a.seed, a.mood)); print("wrote", a.out)
    else:
        write(a.out, track(json.load(open(a.cues)), a.seconds)); print("wrote", a.out)
