# Setup

## Wichtig: Der Cloud-Container ist flüchtig
Dieser Ordner liegt in einer Claude-Code-Cloud-Session. Wird der Container abgeräumt, ist alles weg, was nicht **in ein GitHub-Repo gepusht** wurde. Deshalb:
1. Ein (privates) Repo anlegen, z. B. `pixel-battles-studio`, und es der Session hinzufügen.
2. Claude pusht diesen Ordner dorthin (`node_modules/`, `out/` und Roh-Renders sind per `.gitignore` ausgeschlossen).
3. Neue Sessions mit diesem Repo starten, dann lädt `CLAUDE.md` automatisch.

## Neue Session / neuer Rechner
```bash
# System (Ubuntu/Debian)
sudo apt-get install -y ffmpeg espeak-ng mbrola mbrola-de6 mbrola-de7 imagemagick sox
# Python
pip install numpy opencv-python-headless scenedetect scikit-learn pillow yt-dlp mcp-video
# Remotion
cd remotion && npm install && npx tsc
```
- Cloud-Container: Die Remotion-Browser-Quelle `remotion.media` ist blockiert. `remotion.config.ts` nutzt automatisch `/opt/pw-browsers/chromium_headless_shell-*/…`, falls vorhanden. Falls sich die Versionsnummer im Pfad ändert: `ls /opt/pw-browsers` und den Pfad anpassen.
- Eigener PC (Mac/Windows): einfach `npm install`. Remotion lädt seinen Browser selbst. Unter Windows `render.sh` über Git Bash oder WSL ausführen.
- Remotion-Skills liegen bereits in `.claude/skills/`. Aktualisieren: `npx remotion skills add` (im Ordner `remotion/`) oder den Skill `/remotion-upgrade`.
- MCP `mcp-video` ist in `.mcp.json` eingetragen (benötigt `pip install mcp-video`). Claude Code fragt beim ersten Start nach Freigabe.

## API-Keys und Netz (optional, für Profi-Qualität)
| Dienst | Wofür | Host freischalten | Key |
|---|---|---|---|
| ElevenLabs | finale deutsche Stimme + Wort-Zeitstempel | `api.elevenlabs.io` | `ELEVENLABS_API_KEY` (in der Cloud als Netzwerk-Secret anlegen, **nie in den Chat**) |
| PixelLab | Pixel-Sprites (Feldherren, Einheiten) | `api.pixellab.ai` | `PIXELLAB_SECRET` |
| fal / Kling | KI-B-Roll | `fal.run` / Anbieter | `FAL_KEY` |
| HuggingFace | lokale Modelle (Whisper, Kokoro-DE, Piper) | `huggingface.co`, `cdn-lfs.huggingface.co` | keiner |

In der Cloud-Session: Claude kann das Freischalten eines Hosts und das Speichern eines Keys über ein Bestätigungsfenster anfragen. Der Nutzer muss beides bestätigen.

## Versionen (getestet am 05.12.2026)
Node 22.23 · Remotion 4.0.548 · React 19 · Python 3.13 · ffmpeg 6.1.1 · @fontsource press-start-2p / pixelify-sans / silkscreen
