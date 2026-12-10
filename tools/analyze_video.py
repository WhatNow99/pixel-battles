#!/usr/bin/env python3
"""Analyze a reference short (MP4/MOV/WebM) like a pro editor.

Usage:  python3 tools/analyze_video.py path/to/video.mp4 [--out 06-references/analyses/<name>]

Produces in the out folder:
  report.md        duration, fps, resolution, cut list, cuts/sec, pacing, loudness, palette
  contact.jpg      one frame per detected shot (to view with the Read tool)
  hook.jpg         frames at 0.0/0.5/1.0/1.5/2.0/3.0 s  (the hook window)
  palette.png      dominant colors as swatches
"""
import argparse, json, os, subprocess, sys
import cv2
import numpy as np


def sh(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def probe(path):
    r = sh(["ffprobe", "-v", "error", "-print_format", "json", "-show_streams", "-show_format", path])
    return json.loads(r.stdout)


def scenes(path, threshold):
    from scenedetect import detect, ContentDetector
    lst = detect(path, ContentDetector(threshold=threshold))
    return [(s.get_seconds(), e.get_seconds()) for s, e in lst]


def grab(cap, t):
    cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
    ok, fr = cap.read()
    return fr if ok else None


def sheet(frames, cols, w=240):
    if not frames:
        return None
    fs = [cv2.resize(f, (w, int(f.shape[0] * w / f.shape[1]))) for f in frames]
    h = max(f.shape[0] for f in fs)
    fs = [cv2.copyMakeBorder(f, 0, h - f.shape[0], 0, 0, cv2.BORDER_CONSTANT) for f in fs]
    while len(fs) % cols:
        fs.append(np.zeros_like(fs[0]))
    rows = [np.hstack(fs[i:i + cols]) for i in range(0, len(fs), cols)]
    return np.vstack(rows)


def palette(frames, k=8):
    from sklearn.cluster import KMeans
    px = np.vstack([cv2.resize(f, (80, 142)).reshape(-1, 3) for f in frames])
    km = KMeans(n_clusters=k, n_init=4, random_state=0).fit(px)
    counts = np.bincount(km.labels_)
    order = np.argsort(-counts)
    cols = km.cluster_centers_[order].astype(int)
    share = counts[order] / counts.sum()
    return [("#%02x%02x%02x" % (c[2], c[1], c[0]), float(s)) for c, s in zip(cols, share)]


def loudness(path):
    r = sh(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"])
    lines = [l for l in r.stderr.splitlines() if "I:" in l and "LUFS" in l]
    return lines[-1].strip() if lines else "n/a (no audio?)"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out")
    ap.add_argument("--threshold", type=float, default=27.0, help="lower = more sensitive cut detection (pixel art: try 15-20)")
    a = ap.parse_args()
    name = os.path.splitext(os.path.basename(a.video))[0]
    out = a.out or os.path.join(os.path.dirname(__file__), "..", "06-references", "analyses", name)
    os.makedirs(out, exist_ok=True)

    info = probe(a.video)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    dur = float(info["format"]["duration"])
    num, den = map(int, v["avg_frame_rate"].split("/"))
    fps = num / den if den else 0
    has_audio = any(s["codec_type"] == "audio" for s in info["streams"])

    sc = scenes(a.video, a.threshold) or [(0.0, dur)]
    lens = [e - s for s, e in sc]
    cap = cv2.VideoCapture(a.video)
    mids = [grab(cap, (s + e) / 2) for s, e in sc]
    mids = [m for m in mids if m is not None]
    hook_t = [0.0, 0.5, 1.0, 1.5, 2.0, 3.0]
    hook = [grab(cap, t) for t in hook_t if t < dur]
    hook = [h for h in hook if h is not None]
    sample = [grab(cap, t) for t in np.linspace(0, max(0, dur - 0.1), 24)]
    sample = [s for s in sample if s is not None]

    cs = sheet(mids[:40], 8)
    if cs is not None:
        cv2.imwrite(os.path.join(out, "contact.jpg"), cs, [cv2.IMWRITE_JPEG_QUALITY, 85])
    hs = sheet(hook, 6, 300)
    if hs is not None:
        cv2.imwrite(os.path.join(out, "hook.jpg"), hs, [cv2.IMWRITE_JPEG_QUALITY, 88])
    pal = palette(sample) if sample else []
    if pal:
        sw = np.zeros((80, 80 * len(pal), 3), np.uint8)
        for i, (hx, _) in enumerate(pal):
            r, g, b = int(hx[1:3], 16), int(hx[3:5], 16), int(hx[5:7], 16)
            sw[:, i * 80:(i + 1) * 80] = (b, g, r)
        cv2.imwrite(os.path.join(out, "palette.png"), sw)

    lines = [
        f"# Analyse: {name}",
        "",
        f"- Datei: `{a.video}`",
        f"- Dauer: **{dur:.2f} s** · {fps:.2f} fps · {v['width']}x{v['height']} · Codec {v.get('codec_name')}",
        f"- Audio: {'ja' if has_audio else 'nein'} · Lautheit: {loudness(a.video) if has_audio else '-'}",
        f"- Shots erkannt: **{len(sc)}** (Schwelle {a.threshold}) · Ø Shotlänge **{np.mean(lens):.2f} s** · Schnitte/Sek **{(len(sc)-1)/dur:.2f}**",
        f"- Kürzester Shot {min(lens):.2f} s · längster {max(lens):.2f} s",
        f"- Erster Schnitt bei {sc[1][0]:.2f} s" if len(sc) > 1 else "- Kein Schnitt (One-Take / durchgehende Animation)",
        "",
        "## Palette (Anteil)",
        "",
        " ".join(f"`{h}` {s*100:.0f}%" for h, s in pal),
        "",
        "## Shotliste",
        "",
        "| # | Start | Ende | Länge |",
        "|---|---|---|---|",
    ] + [f"| {i+1} | {s:.2f} | {e:.2f} | {e-s:.2f} |" for i, (s, e) in enumerate(sc)] + [
        "",
        "## Dateien",
        "- `contact.jpg` – ein Bild pro Shot (8 pro Zeile)",
        "- `hook.jpg` – 0.0 / 0.5 / 1.0 / 1.5 / 2.0 / 3.0 s",
        "- `palette.png` – dominante Farben",
        "",
        "## Manuell ergänzen (nach Ansicht von contact.jpg / hook.jpg)",
        "- Hook (was passiert in den ersten 1–2 s? Text? Ton?)",
        "- Struktur / Beats",
        "- Text-Overlays (Font, Größe, Position, Farbe)",
        "- Kamera / Bewegung",
        "- Sound (Musik, SFX, Stimme)",
        "- Loop? (letzter Frame == erster Frame?)",
        "- Was übernehmen wir – was machen wir anders?",
    ]
    open(os.path.join(out, "report.md"), "w").write("\n".join(lines))
    print(f"OK → {os.path.abspath(out)}/report.md")


if __name__ == "__main__":
    main()
