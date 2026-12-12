# Video Studio: Betriebshandbuch für Claude

Diese Datei wird automatisch geladen, wenn Claude in diesem Ordner arbeitet. Hier steht alles, was Claude braucht, um ohne neue Recherche ein Video zu produzieren. Der Nutzer spricht Deutsch, also antworte auf Deutsch.

## Projekt in einem Satz
**„Pixel Battles“:** historische Schlachten und Kriegstaktiken als 8-Bit-Brettspiel, senkrecht von oben gefilmt. Kleine Pixel-Heere kämpfen gegeneinander, erklärt von unserem Serien-Maskottchen **Feldmarschall Fips** (Maus-General, `02-style/character-fips.md`) mit Dialogboxen, dazu Duell-Zwischenschnitte und Chiptune-Sound. Kein Sprecher. Ausgabe sind Hochkant-Shorts für TikTok, Reels und YouTube Shorts (1080×1920, 30 fps, 30–35 s). **Rezept: `PROMPT.md`.**

Inspiration ist das Erfolgsrezept von @8bit_sciences (siehe `06-references/8bit_sciences.md`): Serie, ein einziges Hook-Format, fester Look. **Themen, Figuren und Assets sind komplett eigene.** Wir übernehmen keine fremden Spiel-Assets oder -Namen (kein Zelda o. Ä.), nur das Genre-Gefühl „Top-down Retro-Strategie“.

## Ordnerkarte
| Ordner | Inhalt |
|---|---|
| `01-research/` | Tool-Landschaft mit Bewertung und Quellen. Erst lesen, wenn ein neues Tool gebraucht wird |
| `02-style/style-bible.md` | Look: Palette, Fonts, Layout und Safe Zones, Bewegung, Sound. **Verbindlich** |
| `03-format/format-playbook.md` | Beat-Struktur, Hook-Formeln, Captions, Hashtags, Plattform-Regeln |
| `04-workflows/` | Schritt-für-Schritt-Pipelines (`pipeline.md` ist der Standard) |
| `05-prompts/` | Prompt-Vorlagen für externe KI-Bild- und Video-Tools |
| `06-references/` | Analysen von Referenz-Kanälen und -Videos (`analyses/<name>/`) |
| `07-episodes/backlog.md` | Themenliste mit Status |
| `productions/<id>/` | Arbeitsdateien je Folge: `script.md`, `script.json`, `cues.json`, `voice-report.md` |
| `remotion/` | Render-Engine (React/Remotion). Folgen = `src/episodes/<id>.ts` |
| `tools/` | Python- und Bash-Helfer (siehe `tools/README.md`) |
| `media/library/sfx/` | Synthetisierte 8-Bit-SFX (lizenzfrei, selbst erzeugt) |
| `PROMPT.md` | **Master-Prompt/Rezept** der Serie zum Wiederverwenden |
| `exports/<id>/` | Fertige MP4s und Cover |
| `.claude/skills/remotion-*` | Offizielle Remotion Agent Skills: **vor Remotion-Code `remotion-best-practices` lesen** |
| `.mcp.json` | MCP-Server `mcp-video` (FFmpeg-Werkzeugkasten, Python-Paket `mcp-video`) |

## Standard-Ablauf v2 (seit 10.12.2026, **aktuell**): „Mach ein Video über X“
Engine: `remotion/src/v2/` (Composition-ID `<id>-v2`, Referenzfolge `episodes/cannae2.ts`). Details in `04-workflows/pipeline.md`, Abschnitt v2.
1. **Fakten:** Schlacht, Jahr, Stärken, 4–5 Phasen, der *eine* Trick, passender Fips-Hut (`roman`, `tricorne`, `brodie`, `viking`, `crown`, `none`).
2. **Dialog:** `episodes/<id>.dialog.json` mit 6–8 Fips-Sätzen (≤ 70 Zeichen je Box, Lesetempo CPS 26, je ~3,3 s). Erster Satz = direkt die Zahlen/Ausgangslage (keine Begrüßung, siehe Tempo-Regeln), letzter = Frage an die Community. **Dem Nutzer zur Freigabe zeigen.**
3. **Choreo:** `cannae2.ts` nach `<id>.ts` kopieren: Hook-Frage (Frame 0 = Thumbnail, Fips groß), TitleCard, Armeen (`Army2`), Terrain, Phasen, Pops/Shakes, Fips-Keys (Position neben den Armeen, nie auf Truppen!), 1–2 Duelle (`DuelSpec`, je 3–4 s, mit K.O.-Flug). In `src/v2/episodes/index.ts` registrieren.
4. **Ton:** `productions/<id>/cues.json` (Frame-basiert) → `python3 tools/episode_audio.py --dialog … --cues … --seconds N --out remotion/public/episodes/<id>-v2/sfx.wav` (SFX + Tipp-Blips + Fips-Jingle) und `tools/chiptune.py music …` → `…/music.wav`; Pfade im Feld `audio` der Episode.
5. **Kontrolle:** `npx tsc`, Stills an Hook/Board/Duell/Outro prüfen (Fips nicht auf Truppen, Text in Safe Zone, keine Überlappung mit Dialogbox ab y 1310).
6. **Render:** `tools/render.sh <id>-v2` → `exports/<id>-v2/`. Raw-Datei danach löschen.

## Alter Ablauf v1 (nur Brett + Untertitel, Engine `remotion/src/`)
Details stehen in `04-workflows/pipeline.md`. Kurzfassung:
1. **Recherche und Fakten:** Schlacht, Jahr, Truppenstärken (Schätzungen als „ca.“), 3–4 Phasen, der *eine* Trick. Quellen in `productions/<id>/script.md` notieren.
2. **Skript:** Hook plus 4–5 Sätze, insgesamt ≤ 90 Wörter bei 30–40 s. Nach `03-format/format-playbook.md` schreiben und **dem Nutzer zur Freigabe zeigen**.
3. **Choreografie:** `remotion/src/episodes/_template.ts` → `<id>.ts` kopieren, Armeen, Pfeile, Kamera und Phasen in Frames planen und in `episodes/index.ts` registrieren.
4. **Stimme und Timings:** `productions/<id>/script.json` → `python3 tools/voice.py productions/<id>/script.json --fit` (erzeugt `voice.wav` und `<id>.captions.json`). Die Episode importiert die JSON-Datei.
5. **Sound:** `tools/chiptune.py music …` und `tools/chiptune.py track productions/<id>/cues.json …`
6. **Kontrolle:** Stills rendern (`npx remotion still src/index.ts <id> out/x.png --frame=N --scale=0.5`), mit `convert +append` zu einem Kontaktbogen zusammensetzen und mit dem Read-Tool ansehen. `tools/safezone.py` auf kritische Frames anwenden.
7. **Render:** `tools/render.sh <id>-untertitel` (Standard). Mit Sprecher nur auf Wunsch: `tools/render.sh <id>` → `exports/…/…-final.mp4` (−14 LUFS) und `-cover.jpg`
8. **Caption und Hashtags** für den Post liefern (Format im Playbook).

## Nutzer-Feedback (Verlauf)
- 05.12.2026: Demo gefällt. Wünsche: (1) Hochformat besser ausfüllen → Kamera-Grundzoom 1,3 statt 1,0, Untertitel bei y 1390. (2) Sprecher unverständlich → MBROLA-Stimme plus Variante nur mit Untertiteln.
- 05.12.2026: **Version ohne Sprecher gewählt.** Wunsch nach mehr Kurzweil → Game-Feel-Effekte eingebaut: wegfliegende Soldaten, Screen-Shake, weißer Blitz, Comic-Explosionen („BUMM!“, „ZACK!“, „KESSEL!“). In jeder Folge verwenden (siehe Style Bible, Abschnitt „Effekte“).

- 10.12.2026: „Viel professioneller, mehr Details, 8-Bit und Top-down beibehalten, Duell-Zwischenschnitte, Themenfrage am Anfang, wiederkehrende Erklär-Figur.“ → System v2 mit **Fips** gebaut, Konzept freigegeben („Fips passt“). Cannae v2 = Referenzfolge.

- 10.12.2026: Cannae v2 „gefällt super, aber muss schneller zum Punkt kommen“ → **Tempo-Regeln:** Hook ≤ 1,8 s, TitleCard ≤ 1 s, keine Begrüßungszeile, Armeen bewegen sich ab Frame 0, erster Treffer (BUMM) bis ~8 s, erstes Duell bis ~10 s, Dialogboxen ~3,3 s, Gesamtlänge ~30–35 s.

- 10.12.2026: Nutzer wünscht eine WWII-Folge → **#2 D-Day** (`normandie-v2`) gebaut, mit neuen Bausteinen (Meer, Strand, Bunker, Panzer, Boote, Flugzeuge, Explosionen, Nacht), siehe `04-workflows/pipeline.md`.

- 12.12.2026: Thermopylen (#3) fertig, aber Nutzer: „die kennt fast keiner, das ist schlecht“. → **Nur noch Schlachten, die wirklich jeder kennt** (D-Day war super). Außerdem **viel mehr Details**, vor allem in der Duell-Ansicht Mann gegen Mann. An Thermopylen nicht weiterarbeiten. Top-10-Liste bekannter Schlachten steht oben im Backlog.

- 12.12.2026: Troja v2 (Holzpferd im Hook, Feinschliff) „sehr gut, passt“. Wunsch: **Themen erweitern** auf alles rund um Kriege/Kämpfe, auch **einzelne Aktionen und Taktiken** (Beispiel Cu-Chi-Tunnel im Vietnamkrieg). Ideenliste oben im Backlog. Gleiche Regeln: bekannt, kein Gore, keine Seite glorifizieren.

## Harte Regeln
- **Keine NS-Symbole** (Hakenkreuz, SS-Runen, Reichskriegsflagge) und keine verfassungsfeindlichen Kennzeichen, auch nicht gepixelt. Für den 2. Weltkrieg neutrale Fraktionsfarben (`grey` für die Wehrmacht, `green`/`blue` für die Alliierten).
- **Kein Blut, kein Gore.** Verluste = Pixel blinken weiß und verschwinden. Das hält es familienfreundlich und monetarisierbar.
- Keine Seite glorifizieren. Zahlen als Schätzung kennzeichnen, wenn die Quellen streiten.
- Kein fremdes geschütztes Material (Spielgrafiken, Musik, Logos, Kanalnamen). Unsere SFX und Musik kommen aus `tools/chiptune.py`.
- Frame 0 ist das Thumbnail: Er muss voll komponiert sein (Hook-Text plus Brett), kein Schwarzbild.
- Text nur innerhalb x 90–990 und y 130–1600 (siehe Style Bible).
- Vor dem Rendern einer neuen Folge immer `npx tsc` im Ordner `remotion/` ausführen.

## Umgebung (Stand der Einrichtung: 05.12.2026)
- Node 22, Remotion **4.0.548**, React 19, Python 3.13, ffmpeg 6.1, ImageMagick, espeak-ng + mbrola (de2/de4/de6/de7), sox
- Python-Pakete: scenedetect, opencv-python-headless, scikit-learn, pillow, numpy, yt-dlp, mcp-video
- **Cloud-Container:** `remotion.media` ist blockiert. `remotion/remotion.config.ts` nutzt deshalb automatisch die vorinstallierte Chromium-Headless-Shell unter `/opt/pw-browsers/...`. Auf einem normalen PC lädt Remotion seinen Browser selbst.
- Gesperrt im Container: HuggingFace (keine lokalen Whisper-, Kokoro- oder Piper-Modelle), `api.elevenlabs.io`, `fal.run`, Reddit, Hacker News. Hosts freischalten bzw. Keys setzen: siehe `SETUP.md`.
- Offline-Stimme: espeak-ng mit **MBROLA `mb-de6`** (männlich, `mb-de7` weiblich), 140 Wörter/min, mit Klarheits-Filter in `voice.py`. Das reine espeak (`de+m3`) war für den Nutzer **unverständlich, nicht verwenden**. Beste Qualität: ElevenLabs (oder die eigene Stimme des Nutzers).
- Jede Folge wird automatisch auch als **`<id>-untertitel`** registriert: ohne Sprecher, nur Untertitel, Musik lauter. **Das ist seit 05.12.2026 die Standard-Auslieferung** (Nutzer-Entscheidung). Die Stimme (`voice.py`) wird trotzdem erzeugt, weil sie die Untertitel-Timings in Lesetempo liefert. Die Sprecher-Version nur auf Wunsch rendern.
- Wenn die Stimme nicht in die Slots passt: `timeScale` in der Episode erhöhen (verlangsamt die ganze Choreografie) und die Slots in `script.json` mit demselben Faktor skalieren. Nicht über 1,1× beschleunigen (`max_tempo`), sonst leidet die Verständlichkeit.
- Der Container ist **flüchtig**: Alles Wichtige muss ins Git-Repo gepusht werden. **Repo:** eigenes GitHub-Repo `pixel-battles` (Sicherungskopie auch in `WhatNow99/kampfvideo-studio`, Branch `pixel-battles`). Rezept: `PROMPT.md`, Agent: `.claude/agents/pixel-battles-regisseur.md` (in Claude Code auswählbar). MP4-Exporte sind nicht im Repo (lassen sich neu rendern).
- 12.12.2026: **#5 Cu-Chi-Tunnel** (`cuchi-v2`) gebaut, erste Folge zu einer Taktik statt einer Schlacht. Neuer Baustein: Querschnitt-Szenen (`sections`), siehe `04-workflows/pipeline.md`.
- 12.12.2026: Cu Chi Feedback: „viel mehr Details (Tunnelsysteme), besser beschrieben, Sound nicht rund, etwas langsamer (Hook nicht)“ → Querschnitt mit Detail-Raster und Info-Callouts, Kamera-Tour, 11 Sätze à ~3,7 s (50 s), neuer durchgehender Soundtrack `tools/score.py` + Atmo. **Erklär-Tempo ist jetzt der Standard für Taktik-Folgen.**
- 12.12.2026: Cu Chi v3 nach Feedback „bessere Hook (Tunnelkrieg Vietnam), noch mehr Details, Ton hinten raus schief, man soll sehen, worum es geht“ → Themen-Badge im Hook, Titel „TUNNELKRIEG“, Vietnam-Karte, Nahaufnahmen jedes Raums, Grabstelle, mehr Leben; Score endet auf Schlussakkord (Jingle in C-Dur war schief). 59 s.
- 12.12.2026: Cu Chi auf **61 s** verlängert (Nutzer-Wunsch, TikTok Creator Rewards zahlt erst ab > 1 min): zusätzlicher Inhalts-Satz statt Füllzeit. Für künftige Folgen gilt: wenn sinnvoll, knapp über 60 s planen.
