#!/usr/bin/env python3
"""Voice-over + word-exact caption timings for an episode.

Usage:
  python3 tools/voice.py productions/<id>/script.json [--provider espeak|elevenlabs] [--fit]

script.json:
{
  "id": "cannae", "fps": 30, "durationInFrames": 750,
  "voice": {"provider": "espeak", "espeak_voice": "de+m3", "espeak_speed": 160,
            "elevenlabs_voice_id": "<id>", "elevenlabs_model": "eleven_multilingual_v2"},
  "segments": [ {"from": 2, "to": 95, "text": "Hook ...", "hidden": true}, {"from": 100, "to": 210, "text": "Rom schickt ..."}, ... ]
  (hidden = spoken but no on-screen caption, e.g. while the big hook title is shown)
}

Writes:
  remotion/public/episodes/<id>/voice.wav               full voice track, each segment placed at its `from` frame
  remotion/src/episodes/<id>.captions.json               CaptionSeg[] with per-word frame timings (import in the episode)
  productions/<id>/voice-report.md                       per segment: audio length vs. slot, tempo applied, overflow warnings

Providers:
  espeak      offline. Default voice "mb-de6" (MBROLA, male; "mb-de7" female) — clearer than plain espeak
              but still synthetic: drafts or budget option. Needs apt packages mbrola mbrola-de6/de7.
  elevenlabs  needs ELEVENLABS_API_KEY and network access to api.elevenlabs.io. Real per-character timestamps.
--fit  speeds a segment up (max 1.25x, via ffmpeg atempo) if it is longer than its slot.
"""
import argparse, base64, json, os, re, subprocess, sys, tempfile, urllib.request, wave

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
SR = 44100


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"command failed: {' '.join(cmd)}\n{r.stderr[-800:]}")
    return r


def dur(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).stdout)


def to_wav(src, dst, tempo=1.0):
    af = f"atempo={tempo:.4f}," if abs(tempo - 1) > 1e-3 else ""
    run(["ffmpeg", "-y", "-v", "error", "-i", src, "-af", af + f"aresample={SR}", "-ac", "1", dst])


def even_words(text, start, length):
    ws = text.split()
    weights = [2 + len(w) for w in ws]
    tot = sum(weights)
    out, t = [], start
    for w, wt in zip(ws, weights):
        d = length * wt / tot
        out.append({"text": w, "s": t, "e": t + d})
        t += d
    return out


def tts_espeak(text, cfg, tmp):
    p = os.path.join(tmp, "e.wav")
    raw = os.path.join(tmp, "raw.wav")
    run(["espeak-ng", "-v", cfg.get("espeak_voice", "mb-de6"), "-s", str(cfg.get("espeak_speed", 145)),
         "-p", str(cfg.get("espeak_pitch", 45)), "-g", str(cfg.get("espeak_wordgap", 2)), "-w", raw, text])
    # clarity chain: remove rumble, gentle presence boost, compression, normalize
    run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af",
         "highpass=f=90,equalizer=f=3000:t=q:w=1.2:g=4,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5",
         "-ar", str(SR), p])
    d = dur(p)
    return p, even_words(text, 0, d)


def tts_elevenlabs(text, cfg, tmp):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        sys.exit("ELEVENLABS_API_KEY not set")
    vid = cfg["elevenlabs_voice_id"]
    body = json.dumps({
        "text": text,
        "model_id": cfg.get("elevenlabs_model", "eleven_multilingual_v2"),
        "voice_settings": cfg.get("voice_settings", {"stability": 0.45, "similarity_boost": 0.8, "style": 0.3}),
    }).encode()
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps?output_format=mp3_44100_128",
        data=body, headers={"xi-api-key": key, "Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.loads(r.read())
    p = os.path.join(tmp, "e.mp3")
    open(p, "wb").write(base64.b64decode(data["audio_base64"]))
    al = data.get("alignment") or data.get("normalized_alignment")
    words, cur, cs = [], "", None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append({"text": cur, "s": cs, "e": last_e})
            cur, cs = "", None
        else:
            if cs is None:
                cs = s
            cur += ch
            last_e = e
    if cur:
        words.append({"text": cur, "s": cs, "e": last_e})
    return p, words


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--provider")
    ap.add_argument("--fit", action="store_true")
    a = ap.parse_args()
    sc = json.load(open(a.script))
    fps, eid = sc["fps"], sc["id"]
    cfg = sc.get("voice", {})
    prov = a.provider or cfg.get("provider", "espeak")
    tts = {"espeak": tts_espeak, "elevenlabs": tts_elevenlabs}[prov]
    total = sc["durationInFrames"] / fps

    pub = os.path.join(ROOT, "remotion", "public", "episodes", eid)
    os.makedirs(pub, exist_ok=True)
    caps, report = [], [f"# Voice report — {eid} ({prov})", "", "| # | Slot s | Audio s | Tempo | Status |", "|---|---|---|---|---|"]
    import numpy as np
    mix = np.zeros(int(total * SR) + SR)
    with tempfile.TemporaryDirectory() as tmp:
        for i, seg in enumerate(sc["segments"]):
            src, words = tts(seg["text"], cfg, tmp)
            d = dur(src)
            slot = (seg["to"] - seg["from"]) / fps
            tempo = 1.0
            if a.fit and d > slot * 0.95:
                tempo = min(cfg.get("max_tempo", 1.25), d / (slot * 0.95))
            w = os.path.join(tmp, f"s{i}.wav")
            to_wav(src, w, tempo)
            d2 = dur(w)
            status = "OK" if d2 <= slot else f"ÜBERLAUF +{d2 - slot:.2f}s → Slot verlängern oder Text kürzen"
            report.append(f"| {i+1} | {slot:.2f} | {d2:.2f} | {tempo:.2f} | {status} |")
            with wave.open(w) as wf:
                x = np.frombuffer(wf.readframes(wf.getnframes()), np.int16).astype(np.float32) / 32767
            s0 = int(seg["from"] / fps * SR)
            mix[s0:s0 + len(x)] += x[: len(mix) - s0]
            caps.append({
                "from": seg["from"], "to": seg["to"], "text": seg["text"], "hidden": bool(seg.get("hidden", False)),
                "words": [{"text": wd["text"], "from": round(seg["from"] + wd["s"] / tempo * fps, 2),
                           "to": round(seg["from"] + wd["e"] / tempo * fps, 2)} for wd in words],
            })
    mix = np.clip(mix[: int(total * SR)], -1, 1)
    out = os.path.join(pub, "voice.wav")
    with wave.open(out, "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes((mix * 32767).astype(np.int16).tobytes())
    capf = os.path.join(ROOT, "remotion", "src", "episodes", f"{eid}.captions.json")
    json.dump(caps, open(capf, "w"), ensure_ascii=False, indent=1)
    rep = os.path.join(os.path.dirname(os.path.abspath(a.script)), "voice-report.md")
    open(rep, "w").write("\n".join(report) + "\n")
    print("\n".join(report))
    print(f"\nvoice → {out}\ncaptions → {capf}")


if __name__ == "__main__":
    main()
