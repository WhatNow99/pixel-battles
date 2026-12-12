#!/usr/bin/env python3
"""Chiptune soundtrack in sections that follow the story (moods crossfade, '-' = silence for a dramatic drop).

Usage:
  python3 tools/music_mix.py --sections "0:epic:1184,21.83:tense:7,24.13:-:0,24.53:epic:33" \
      --seconds 34 --bpm 128 --out remotion/public/episodes/<id>/music.wav
Section = start_seconds:mood:seed, mood in march|tense|epic|- .
"""
import argparse, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import chiptune as C

ap = argparse.ArgumentParser()
ap.add_argument("--sections", required=True)
ap.add_argument("--seconds", type=float, required=True)
ap.add_argument("--bpm", type=int, default=128)
ap.add_argument("--out", required=True)
a = ap.parse_args()
secs = []
for part in a.sections.split(","):
    st, mood, seed = part.split(":")
    secs.append((float(st), None if mood == "-" else mood, int(seed)))
C.write(a.out, C.music_sections(secs, a.seconds, bpm=a.bpm))
print(f"wrote {a.out} ({len(secs)} sections)")
