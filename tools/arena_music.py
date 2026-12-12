#!/usr/bin/env python3
"""Music bed for a Pixel Arena episode, built in sections from tools/chiptune.py (all self-made, license-free).

Usage: python3 tools/arena_music.py --seconds 33 --out remotion/public/arena/<id>/music.wav \
         --intense 17.3:22.7 --duck 18.0:18.7,21.7:22.4 --break 22.7:24.2 --fps 30
  --intense a:b   adds an extra drum/hi-hat layer (seconds) for the climax
  --duck a:b,...  music dips to 35 % (super-move cut-ins, K.O. slow-mo)
  --break a:b     music drops to 15 % (dramatic silence before/after the K.O.)
"""
import argparse, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import chiptune as C

ap = argparse.ArgumentParser()
ap.add_argument("--seconds", type=float, required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--bpm", type=float, default=150)
ap.add_argument("--seed", type=int, default=7)
ap.add_argument("--intense", default="")
ap.add_argument("--duck", default="")
ap.add_argument("--break", dest="brk", default="")
a = ap.parse_args()

SR = C.SR
n = int(SR * a.seconds)
base = C.music(a.seconds, a.bpm, a.seed, "epic")[:n]
out = np.zeros(n)
out[: len(base)] += base

beat = 60 / a.bpm
def span(s):
    lo, hi = (float(v) for v in s.split(":"))
    return int(lo * SR), int(hi * SR)

if a.intense:
    lo, hi = span(a.intense)
    t = lo
    k = 0
    while t < hi:
        d = C.SFX["drum"]() * (0.55 if k % 2 else 0.35)
        C.add(out, t, d)
        hh = C.noise(.03, k, 1) * np.exp(-C.t_(.03) * 80) * .16
        C.add(out, t + int(beat / 4 * SR), hh)
        C.add(out, t + int(beat * 3 / 4 * SR), hh)
        t += int(beat / 2 * SR)
        k += 1

gain = np.ones(n)
def ramp(lo, hi, g):
    r = int(0.08 * SR)
    seg = np.full(hi - lo, g)
    seg[:r] = np.linspace(1, g, r)
    seg[-r:] = np.linspace(g, 1, r)
    gain[lo:hi] = np.minimum(gain[lo:hi], seg)

for s in filter(None, a.duck.split(",")):
    ramp(*span(s), 0.35)
if a.brk:
    ramp(*span(a.brk), 0.15)
out *= gain
C.write(a.out, out)
print("wrote", a.out)
