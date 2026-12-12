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



# ---- extra SFX (Troja polish, 12.12.2026): all synthesized here, license-free
def neigh():
    """8-bit horse whinny: rising then falling square with fast vibrato."""
    sec = .75
    t = t_(sec)
    base = np.interp(t, [0, .12, .35, .75], [700, 1500, 1100, 520])
    f = base * (1 + .06 * np.sin(2 * np.pi * 28 * t))
    return square(f, sec, .25) * np.interp(t, [0, .03, .6, .75], [0, 1, .7, 0]) * .38
def waves():
    """Sea ambience bed (6 s): low noise swelling like surf."""
    sec = 6
    t = t_(sec)
    x = noise(sec, 71, 24) * .5 + noise(sec, 72, 48) * .5
    return x * (.35 + .65 * np.sin(np.pi * (t % 3) / 3) ** 2) * .22
def crowd():
    """Cheering crowd: dense noise swell plus random 'hooray' blips."""
    sec = 1.6
    out = noise(sec, 81, 3) * np.sin(np.linspace(0, np.pi, int(SR * sec))) * .25
    rng = np.random.default_rng(82)
    for k in range(18):
        st = int(rng.uniform(0, sec - .2) * SR)
        seg = square(sweep(rng.uniform(500, 800), rng.uniform(900, 1300), .12), .12, .25) * np.linspace(.25, 0, int(SR * .12))
        add(out, st, seg)
    return out * .7
def creak():
    """Wooden creak: low jittery square, for the horse wheels / the gate."""
    sec = .6
    t = t_(sec)
    f = 95 + 35 * np.sin(2 * np.pi * 3 * t) + noise(sec, 91, 400) * 12
    return square(f, sec, .3) * np.sin(np.pi * t / sec) * .28
def boom():
    """Cinematic low impact for the hook and the big beats."""
    sec = 1.1
    return (tri(sweep(110, 32, sec), sec) * np.exp(-t_(sec) * 3.5) * .9 + noise(sec, 95, 10) * np.exp(-t_(sec) * 9) * .4) * .9
def crickets():
    """Night crickets (2 s)."""
    out = np.zeros(int(SR * 2))
    for k in range(6):
        for j in range(3):
            add(out, int((k * .33 + j * .045) * SR), square(4200, .03, .5) * .06)
    return out
SFX["neigh"] = neigh
SFX["waves"] = waves
SFX["crowd"] = crowd
SFX["creak"] = creak
SFX["boom"] = boom
SFX["crickets"] = crickets


def heli():
    """Helicopter rotor (3 s): soft low thumps at ~10 Hz under a muffled whine, swelling in and out."""
    d = 3.0
    tt = t_(d)
    thump = np.clip(np.sin(2 * np.pi * 10 * tt), 0, 1) ** 3
    body = noise(d, 71, 28) * .5 + tri(np.full(len(tt), 52.0), d) * .5
    whine = square(np.full(len(tt), 310.0), d, .5) * .025
    return (body * thump + whine) * np.sin(np.linspace(0, np.pi, len(tt))) ** 1.5 * .55


def drip():
    """Water drip in a tunnel."""
    return square(sweep(1400, 2600, .06), .06, .25) * np.exp(-t_(.06) * 40) * .25
SFX["heli"] = heli
SFX["drip"] = drip


def jungle():
    """Jungle bed (4 s, sin^2 window: loop with every=2 for a seamless carpet): insect buzz + a few bird calls."""
    d = 4.0
    tt = t_(d)
    hiss = noise(d, 91, 1) - noise(d, 91, 2) * .9  # crude high-pass: soft cicada shimmer instead of a harsh square buzz
    out = hiss * (.5 + .5 * np.sin(2 * np.pi * 9 * tt)) * (.6 + .4 * np.sin(2 * np.pi * .3 * tt)) * .03
    rng = np.random.default_rng(3)
    for k in range(3):
        st = rng.uniform(.3, 3.2)
        f0 = rng.uniform(1600, 2600)
        for j in range(2):
            add(out, int((st + j * .16) * SR), tri(sweep(f0, f0 * 1.5, .09), .09) * np.exp(-t_(.09) * 20) * .05)
    return out * np.sin(np.linspace(0, np.pi, len(tt))) ** 2


def cave():
    """Underground drone (4 s, sin^2 window: loop with every=2): low hum + soft rumble."""
    d = 4.0
    tt = t_(d)
    hum = tri(np.full(len(tt), 55.0) * (1 + .01 * np.sin(2 * np.pi * .5 * tt)), d) * .22 + tri(np.full(len(tt), 82.5), d) * .08
    rum = noise(d, 81, 60) * .12
    return (hum + rum) * np.sin(np.linspace(0, np.pi, len(tt))) ** 2
SFX["jungle"] = jungle
SFX["cave"] = cave


def music_sections(sections, seconds, bpm=128, fade=.35):
    """Stitch moods: sections = [(start_sec, mood, seed), ...]; gaps = sections with mood None (silence).
    Each section crossfades into the next, so the soundtrack follows the story (e.g. tense at night)."""
    n = int(SR * seconds)
    out = np.zeros(n + SR)
    for i, (st, mood, seed) in enumerate(sections):
        en = sections[i + 1][0] if i + 1 < len(sections) else seconds
        if mood is None:
            continue
        seg = music(en - st + fade + 1.0, bpm=bpm, seed=seed, mood=mood)[: int(SR * (en - st + fade))]
        f = int(SR * fade)
        seg[:f] *= np.linspace(0, 1, f)
        seg[-f:] *= np.linspace(1, 0, f)
        add(out, int(st * SR), seg)
    out = out[:n]
    fo = int(SR * 1.0)
    out[-fo:] *= np.linspace(1, 0, fo)
    return out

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
