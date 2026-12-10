# tools/

Alle Skripte vom Ordner `video-studio/` aus aufrufen.

| Skript | Zweck | Beispiel |
|---|---|---|
| `analyze_video.py` | Referenzvideo zerlegen: Dauer, fps, Shotliste, Schnitte pro Sekunde, Palette, Lautheit, Kontaktbogen, Hook-Frames | `python3 tools/analyze_video.py ref.mp4 --threshold 20` |
| `voice.py` | Stimme pro Segment (espeak oder ElevenLabs), am Frame-Slot platziert, `--fit` beschleunigt bis 1,25×. Schreibt `voice.wav` und `<id>.captions.json` mit Wort-Timings | `python3 tools/voice.py productions/cannae/script.json --fit` |
| `chiptune.py` | 8-Bit-SFX-Bibliothek, Musik (march/tense/epic) und SFX-Spur aus Cues, alles synthetisiert | `python3 tools/chiptune.py music --seconds 30 --mood epic --seed 4 --out x.wav` |
| `safezone.py` | TikTok- und Reels-UI-Zonen über ein Still legen | `python3 tools/safezone.py still.png` |
| `render.sh` | Remotion-Render → Lautheit −14 LUFS → MP4 (faststart) und Cover aus Frame 0 | `tools/render.sh cannae [--draft]` |

## Abhängigkeiten
- System: `ffmpeg`, `ffprobe`, `espeak-ng`, `convert` (ImageMagick)
- Python: `numpy opencv-python-headless scenedetect scikit-learn pillow`
- ElevenLabs: Umgebungsvariable `ELEVENLABS_API_KEY` plus Netzzugang zu `api.elevenlabs.io`

## Ungetestet
- `voice.py --provider elevenlabs`: Der Code folgt der dokumentierten API (`/v1/text-to-speech/{voice_id}/with-timestamps`, Felder `audio_base64` und `alignment.characters/character_start_times_seconds/character_end_times_seconds`). Im Container war der Host blockiert, deshalb beim ersten echten Lauf prüfen.
