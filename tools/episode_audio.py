#!/usr/bin/env python3
"""Build the SFX track for a v2 episode: cue list + automatic dialog typewriter blips.

Usage:
  python3 tools/episode_audio.py --dialog remotion/src/v2/episodes/<id>.dialog.json \
      --cues productions/<id>/cues.json --seconds 49 --out remotion/public/episodes/<id>/sfx.wav [--fps 30]

cues.json: [{"f": 600, "sfx": "hit", "gain": 1.0, "repeat": 1, "every": 0.0}]  (f = video frame)
  every>0 + repeat=N plays the sfx N times every `every` seconds (gallops, sword clatter).
Blips use the same CPS as remotion/src/v2/ui/DialogBox.tsx (26 chars/s): one blip every 2nd letter.
"""
import argparse, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(__file__))
import chiptune as C

CPS = 26

ap = argparse.ArgumentParser()
ap.add_argument("--dialog")
ap.add_argument("--cues", required=True)
ap.add_argument("--seconds", type=float, required=True)
ap.add_argument("--out", required=True)
ap.add_argument("--fps", type=float, default=30)
ap.add_argument("--blip-every", type=int, default=2)
ap.add_argument("--blip-gain", type=float, default=1.0)
a = ap.parse_args()

out = np.zeros(int(C.SR * (a.seconds + 2)))
for c in json.load(open(a.cues)):
    x = C.SFX[c["sfx"]]() * c.get("gain", 1.0)
    t0 = c["f"] / a.fps
    for r in range(c.get("repeat", 1)):
        C.add(out, int((t0 + r * c.get("every", len(x) / C.SR)) * C.SR), x)

n_blips = 0
if a.dialog:
    for line in json.load(open(a.dialog)):
        t0 = line["from"] / a.fps
        for i, ch in enumerate(line["text"]):
            if i % a.blip_every or not ch.isalnum():
                continue
            t = t0 + i / CPS
            if t * a.fps >= line["to"]:
                break
            midi = 74 + (ord(ch.lower()) % 5)  # slight melodic variation
            C.add(out, int(t * C.SR), C.blip(midi) * a.blip_gain)
            n_blips += 1

# soft limiter: stacked impacts (boom + hit + clash) would hard-clip; tanh keeps quiet parts untouched
out = np.tanh(out * 1.1)  # never exceeds 1
C.write(a.out, out[: int(C.SR * a.seconds)] * 0.92)
print(f"wrote {a.out} ({n_blips} blips)")
