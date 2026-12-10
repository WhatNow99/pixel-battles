#!/usr/bin/env bash
# Render an episode to a finished, platform-ready MP4.
# Usage: tools/render.sh <episode-id> [--draft]
#   --draft  renders at half resolution, fast (for review)
# Output: exports/<id>/<id>-final.mp4  (H.264, yuv420p, AAC, -14 LUFS, faststart)
set -euo pipefail
ID="$1"; shift || true
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/exports/$ID"; mkdir -p "$OUT"
SCALE=1; [[ "${1:-}" == "--draft" ]] && SCALE=0.5
cd "$ROOT/remotion"
npx remotion render src/index.ts "$ID" "$OUT/$ID-raw.mp4" --scale=$SCALE --crf=18 --log=error
# loudness-normalize to -14 LUFS (TikTok/Reels/Shorts target), true-peak -1.5 dB
ffmpeg -y -v error -i "$OUT/$ID-raw.mp4" -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k -movflags +faststart "$OUT/$ID-final.mp4"
# thumbnail = frame 0 (the hook frame)
ffmpeg -y -v error -i "$OUT/$ID-final.mp4" -frames:v 1 "$OUT/$ID-cover.jpg"
echo "→ $OUT/$ID-final.mp4"
