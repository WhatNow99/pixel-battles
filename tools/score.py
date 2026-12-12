#!/usr/bin/env python3
"""One coherent chiptune score for a whole episode: same key, same theme, same tempo all the way through.
Only the *intensity* changes with the story (layers fade in and out smoothly), so there are no jarring
cuts between unrelated loops like with music_mix.py.

Usage:
  python3 tools/score.py --plan "0:3,2.7:2,8:1,11.3:3,13.8:4,17.3:1" --seconds 50.3 --bpm 96 \
      --out remotion/public/episodes/<id>/music.wav [--seed 5]

plan = "start_sec:level,..."  level 0 = pad only (mysterious), 1 = + slow bass, 2 = + arpeggio + hi-hats,
       3 = + driving bass, kick and snare, 4 = + lead melody (duels, climax).
"""
import argparse, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import chiptune as C

SR = C.SR
# A minor, tense progression Am - F - Dm - E (semitones relative to A)
PROG = [[0, 3, 7], [-4, 0, 3], [5, 8, 12], [7, 11, 14]]
ROOT = 57  # A3
#            pad  bassH bass8 arp  hat  kick lead
LEVELS = [
    [1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0],
    [1.0, 1.0, 0.0, 1.0, 1.0, 0.0, 0.0],
    [0.9, 0.0, 1.0, 1.0, 1.0, 1.0, 0.0],
    [0.8, 0.0, 1.0, 0.8, 1.0, 1.0, 1.0],
]


def layers(seconds, bpm, seed):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm
    bar = beat * 4
    n = int(SR * seconds) + SR * 2
    L = {k: np.zeros(n) for k in ["pad", "bassH", "bass8", "arp", "hat", "kick", "lead"]}
    # one 2-bar motif, reused (variation on the 4th bar) -> recognisable theme
    scale = [0, 2, 3, 5, 7, 8, 11, 12]
    motif = [rng.choice(scale) for _ in range(8)]
    rhythm = [1, .5, .5, 1, 1, .5, .5, 1]
    bars = int(seconds / bar) + 2
    for b in range(bars):
        ch = PROG[b % 4]
        bs = b * bar
        # pad: soft chord, slow swell (two thin pulse voices, slight detune)
        for k, iv in enumerate(ch):
            f = C.note(ROOT + iv)
            seg = (C.square(f * 1.002, bar, .125) * .5 + C.tri(f, bar)) * C.env(int(SR * bar), a=.35, d=.2, s=.8, r=.4) * .045
            C.add(L["pad"], int(bs * SR), seg)
        # slow bass: half notes
        for k in range(2):
            f = C.note(ROOT - 12 + ch[0])
            C.add(L["bassH"], int((bs + k * 2 * beat) * SR), C.tri(f, beat * 1.9) * C.env(int(SR * beat * 1.9), d=.3, s=.5, r=.2) * .22)
        # driving bass: eighths with octave jumps
        for k in range(8):
            f = C.note(ROOT - 12 + ch[0] + (12 if k % 2 else 0))
            C.add(L["bass8"], int((bs + k * beat / 2) * SR), C.tri(f, beat / 2) * C.env(int(SR * beat / 2), d=.05, s=.6, r=.02) * .3)
        # arpeggio: chord tones up an octave, eighths, very thin pulse
        for k in range(8):
            f = C.note(ROOT + 12 + ch[[0, 1, 2, 1][k % 4]])
            C.add(L["arp"], int((bs + k * beat / 2) * SR), C.square(f, beat * .45, .125) * C.env(int(SR * beat * .45), d=.08, s=.3, r=.03) * .055)
        # hats on the off-beats, kick on 1 and 3, snare (noise) on 2 and 4
        for k in range(4):
            C.add(L["hat"], int((bs + k * beat + beat / 2) * SR), C.noise(.035, b * 10 + k, 1) * np.exp(-C.t_(.035) * 70) * .07)
            if k % 2 == 0:
                C.add(L["kick"], int((bs + k * beat) * SR), C.tri(C.sweep(120, 45, .16), .16) * np.exp(-C.t_(.16) * 18) * .5)
            else:
                C.add(L["kick"], int((bs + k * beat) * SR), C.noise(.12, b * 7 + k, 3) * np.exp(-C.t_(.12) * 30) * .2)
        # lead: the motif over two bars, transposed with the chord root
        if b % 2 == 0:
            t = 0.0
            for i, m in enumerate(motif):
                if b % 4 == 2 and i >= 6:
                    m = scale[min(len(scale) - 1, scale.index(m) + 1)] if m in scale else m
                d = rhythm[i] * beat
                f = C.note(ROOT + 12 + ch[0] + m)
                seg = C.square(f * (1 + .004 * np.sin(2 * np.pi * 5 * C.t_(d * .95))), d * .95, .25) * C.env(int(SR * d * .95), d=.1, s=.55, r=.05) * .11
                C.add(L["lead"], int((bs + t) * SR), seg)
                t += d
    return L


def gains(plan, seconds, ramp=.6):
    """Per-layer gain curves from the plan; each change ramps over `ramp` seconds."""
    n = int(SR * seconds)
    tt = np.arange(n) / SR
    out = []
    for li in range(7):
        xs, ys = [], []
        for i, (st, lvl) in enumerate(plan):
            v = LEVELS[lvl][li]
            if i == 0:
                xs += [0.0]
                ys += [v]
            else:
                xs += [st - ramp / 2, st + ramp / 2]
                ys += [ys[-1], v]
        xs.append(seconds)
        ys.append(ys[-1])
        out.append(np.interp(tt, xs, ys))
    return out


def stinger(sec=3.0):
    """Final A-minor chord: low A, full chord, high A on top, long ring-out + one soft kick."""
    out = np.zeros(int(SR * sec))
    e = np.exp(-C.t_(sec) * 1.4)
    for iv, g in [(-24, .35), (-12, .3), (0, .12), (3, .1), (7, .1), (12, .12)]:
        f = C.note(ROOT + iv)
        out += (C.tri(f, sec) if iv < 0 else C.square(f, sec, .25) * .6 + C.tri(f, sec) * .4) * e * g
    C.add(out, 0, C.tri(C.sweep(120, 40, .25), .25) * np.exp(-C.t_(.25) * 12) * .6)
    return out


def score(plan, seconds, bpm=96, seed=5, end=None):
    L = layers(seconds, bpm, seed)
    G = gains(plan, seconds)
    n = int(SR * seconds)
    mix = np.zeros(n)
    for g, k in zip(G, ["pad", "bassH", "bass8", "arp", "hat", "kick", "lead"]):
        mix += L[k][:n] * g
    fi, fo = int(SR * .05), int(SR * 1.5)
    mix[:fi] *= np.linspace(0, 1, fi)
    if end is not None:
        # snap the ending to the next bar line, cut the groove there and let the final chord ring out
        bar = 4 * 60 / bpm
        end = np.ceil(end / bar - 1e-6) * bar
        e0 = int(SR * end)
        cut = int(SR * .12)
        mix[e0:e0 + cut] *= np.linspace(1, 0, len(mix[e0:e0 + cut]))
        mix[e0 + cut:] = 0
        st = stinger(max(.5, seconds - end))
        st *= .9 * np.abs(mix[:e0]).max() / max(1e-9, np.abs(st).max())
        C.add(mix, e0, st)
        print(f"ending on the bar at {end:.2f} s")
    else:
        mix[-fo:] *= np.linspace(1, 0, fo)
    mix /= max(1e-9, np.abs(mix).max())
    return np.tanh(mix * 1.2) * .8


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", required=True)
    ap.add_argument("--seconds", type=float, required=True)
    ap.add_argument("--bpm", type=float, default=96)
    ap.add_argument("--seed", type=int, default=5)
    ap.add_argument("--out", required=True)
    ap.add_argument("--end", type=float, help="seconds: stop the groove on the next bar line and end on a final chord")
    a = ap.parse_args()
    plan = [(float(s.split(":")[0]), int(s.split(":")[1])) for s in a.plan.split(",")]
    C.write(a.out, score(plan, a.seconds, a.bpm, a.seed, a.end))
    print("wrote", a.out, f"({len(plan)} intensity changes, one key/theme)")
