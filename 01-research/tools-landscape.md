# Tool-Landschaft: Shorts mit Claude erstellen (Recherche 05.12.2026)

**Methode:** Websuche mit Fokus auf Erfahrungsberichte von Nutzern (Hacker News, GitHub-Repos mit Nutzung, Foren) statt Herstellerseiten. **Einschränkung:** Reddit und Hacker News sind für Claudes Suchwerkzeug gesperrt bzw. nicht abrufbar. Community-Stimmen stammen daher aus Suchzusammenfassungen von HN-Threads und aus GitHub-Projekten echter Nutzer. Herstellerangaben sind als solche markiert.

## TL;DR: Was wir nutzen und warum

| Baustein | Unsere Wahl | Warum | Alternative |
|---|---|---|---|
| Video-Engine | **Remotion** (React → MP4) + offizielle **Remotion Agent Skills** | De-facto-Standard für „Claude baut Videos aus Code“. Offiziell gepflegte Skills; deterministisch, also perfekt für eine Serie mit festem Look | Manim (eher Mathe), HyperFrames (in mcp-video enthalten) |
| Pixel-Look | **Eigene SVG-Pixel-Komponenten** (Brett, Armeen, Pfeile) | KI-Videogeneratoren verwischen Pixelkanten bei Bewegung (siehe unten). Code hält das Raster exakt und die Einheiten konsistent | PixelLab / Retro Diffusion für Sprites, Kling/Seedance für B-Roll |
| Schnitt und Nachbearbeitung | **ffmpeg** direkt + MCP **mcp-video** | ffmpeg ist schneller als Remotion für simple Jobs (HN-Kritik am Chromium-Overhead). mcp-video bündelt über 80 ffmpeg-Werkzeuge als MCP | ClaudeClip MCP, OpusClip MCP (gehostet, kostenpflichtig) |
| Stimme | **ElevenLabs** (`/with-timestamps`) final, **espeak-ng** als Entwurf | ElevenLabs liefert Zeitstempel pro Zeichen, damit sind wortgenaue Captions möglich (Muster aus `claude-faceless-shorts-creator`) | Kokoro + deutsches Thorsten-Fine-Tune (lokal, gratis), Piper DE, eigene Stimme |
| Captions | **Eigene Remotion-Komponente** aus TTS-Zeitstempeln | Kein extra Speech-to-Text nötig, wenn TTS die Timings liefert | `@remotion/captions` + Whisper (HF blockiert im Container) |
| Musik und SFX | **`tools/chiptune.py`** (selbst synthetisiert) | 100 % original und lizenzfrei, passt exakt zum 8-Bit-Look, keine API nötig | ElevenLabs Sound Effects API, lizenzfreie Bibliotheken |
| Referenzanalyse | **`tools/analyze_video.py`** (PySceneDetect + OpenCV + k-means) | Schnittfrequenz, Palette, Hook-Frames, Lautheit in einer Minute | mcp-video `detect-scenes`, `video-analyze` |

## Remotion + Claude Code: was echte Nutzer berichten
- **Funktioniert gut für Vorlagen und Automatisierung.** Ein HN-„Show HN“ beschreibt eine Pipeline „Thema → vertontes Erklärvideo“ in 3 Tagen, gesteuert von Claude Code headless. Feedback läuft per CLI und Claude überarbeitet das Video.
- **Die Designqualität schwankt.** Ein Entwickler fand Opus selbst mit Remotion-Skills im Design schwächer als erwartet. Gute Ergebnisse brauchen Design-Vokabular im Prompt, vage Prompts sind „ein Glücksspiel“. Ein anderer fand erste Ergebnisse „mittelmäßig“. **Konsequenz für uns:** Der Look ist fest in Komponenten und Style Bible codiert. Claude choreografiert nur noch und erfindet das Design nicht jedes Mal neu.
- **Kosten:** Das Plugin `framecraft` braucht für einen 15-s-Teaser ca. 1 $ Tokens, ~49 LLM-Turns, ~1,8 Mio. Input-Tokens und ~14 min. Mit fertigen Komponenten sind wir deutlich günstiger.
- **Setup-Reibung:** Lokal braucht man Node, Abhängigkeiten und den Browser-Download. Im Container ist das gelöst (siehe `remotion.config.ts`).
- **Performance:** Remotion rendert über Chromium. Für reine Untertitel- oder Schnittjobs ist ffmpeg schneller. Unsere 25-s-Demo rendert in ca. 1 min (1080×1920).
- **Lizenz:** Remotion ist für Einzelpersonen und kleine Firmen (≤ 3 Mitarbeiter) kostenlos, größere Firmen brauchen eine Company License. Skill `remotion-license` bzw. remotion.dev/license prüfen.
- **Produktiver Einsatz:** Kino AI (YC) und Keet (YC, Lern-Erklärvideos) bauen auf Remotion. Keet sagt ausdrücklich, das sei günstiger als KI-Videomodelle wie Veo.

### Installation der offiziellen Skills
- Im Projekt: `npx remotion skills add` (legt sie unter `.agents/skills` mit Symlink nach `.claude/skills` an)
- Ohne Remotion: `npx skills add remotion-dev/skills`
- Als Claude-Code-Plugin: `claude plugin marketplace add remotion-dev/claude-code-plugin` und danach `claude plugin install remotion@remotion`
- **Bei uns:** per `git clone` nach `.claude/skills/` kopiert (Stand Commit `10b5cd0`, 30.11.2026). Aktualisieren: Skill `/remotion-upgrade` oder neu klonen.
- Skills: best-practices, captions, create, docs, elements, interactivity, license, maps, markup, multimedia, render, saas, studio, upgrade

## Referenzprojekte (GitHub, echte Nutzung)
- **hassancs91/claude-faceless-shorts-creator** (MIT, ~430 Sterne): die beste Blaupause. Drei Tracks (TSX-Visuals, KI-Clips mit fixiertem Charakter, Vox-Collage). Daraus übernommene Muster:
  - `brand.md` als **Stil-Vertrag**, den jede Folge liest → bei uns `02-style/style-bible.md`
  - `beats.json` als Vertrag pro Folge → bei uns `productions/<id>/script.json` + `<id>.ts`
  - Beat-Grammatik **HOOK → SETUP → (QUIZ) → REVEAL → TWIST → LOOP**, 38–42 s, Frame 0 = Thumbnail, kein CTA-Outro
  - ElevenLabs pro Zeile mit echten Wort-Zeitstempeln → wortgenaue Hervorhebung
  - Sound „felt not heard“: Funktionen Motion (Whoosh), Tension (Riser), Emphasis (Impact), Snap (Klick). Build-and-drop nur bei 2–3 Hero-Beats. Bibliothek auf ca. −20 LUFS normalisiert
  - QA Frame für Frame in Handygröße
- **wilwaldon/Claude-Code-Video-Toolkit** (Liste): Remotion Skills, digitalsamba/claude-code-video-toolkit (Projektvorlage mit `/video`, `/brand`), Manim-Skills, YouTube-Clipper-Skill (`npx skills add https://github.com/op7418/Youtube-clipper-skill`, braucht yt-dlp und ffmpeg mit libass), Playwright MCP `--save-video`
- **sasharun/awesome-faceless:** Liste mit über 100 Tools. Typischer Billig-Stack: Claude/ChatGPT → ElevenLabs/Fish Audio → CapCut + Kling/Hailuo-B-Roll → Canva. Warnt vor YPP-Prüfung bei „Reddit-Story“-Inhalten, daher originellen Kommentar hinzufügen.

## MCP-Server für Video
| MCP | Art | Notiz |
|---|---|---|
| **mcp-video** (PyPI, CLI-Name `kino`/`mcp-video`) | lokal, ffmpeg | **Installiert**, in `.mcp.json` als `mcp-video --mcp`. Trimmen, Mergen, Text, Audio-Ducking, Szenenerkennung, Kontaktbögen, Effekte (Scanlines, Pixelate-Übergang), Shorts-Workflows, HyperFrames |
| ClaudeClip | lokal, ffmpeg | Kontaktbögen, damit Claude Frames „sieht“ |
| chuk-motion (chuk-mcp-remotion) | Remotion-MCP | Plattform-Presets inkl. TikTok-Safe-Margins |
| OpusClip MCP | gehostet, kostenpflichtig | Langvideo → Clips, Captions, 9:16, Planung |
| FFmpeg Micro | Cloud-API | `@ffmpeg-micro/mcp-server` |
| **pixellab-mcp** | API (Key nötig) | Pixel-Art-Sprites und -Animationen per KI, `npm i -g pixellab-mcp`, Key über `PIXELLAB_SECRET`. Option `no_background` für Sprites. Für spätere Charakter-Sprites (Feldherren) interessant |
| pixelforge-mcp | Gemini-Key | Sprites über Gemini |

## KI-Pixel-Art und KI-Video: Erkenntnisse
- **PixelLab:** meistgenanntes Sprite-Tool (Aseprite-Extension, API/MCP, 4/8-Richtungs-Rotationen, Skelett-Animation).
- **Retro Diffusion:** strikt rasterbasiert ab 16×16, Referenzbilder (bis 9) für Charakterkonsistenz, eigene Palette hochladbar.
- Konsens: **erst generieren, dann aufräumen** (Raster, Palette, verwaiste Pixel), meist in Aseprite. Bei kleinen Sprites ist Selberzeichnen oft schneller.
- **KI-Video mit Pixel-Art** (Kling, Seedance, Veo, Wan): große Kamerafahrten und schnelle Action **verwischen die Pixelkanten**. Tipps: wenig Bewegungsstärke, Clips von 3–5 s, *eine* Bewegung pro Prompt, „preserve crisp 16-bit pixel art“ in den Prompt, nur Nearest-Neighbor-Upscaling. Einen direkten Vergleich, welches Modell den Pixelstil am besten hält, habe ich nicht gefunden (Seedance-Claim stammt vom Hersteller). Eigener Test nötig.
- **Fazit:** Für Schlacht-Choreografie mit Hunderten Einheiten ist **Code (Remotion) dem KI-Video klar überlegen**: exakt, wiederholbar, billig. KI-Video höchstens für Intro-B-Roll (z. B. Feldherr im Zelt, 3 s).

## Stimme (Deutsch)
- **ElevenLabs** (`eleven_multilingual_v2`): beste fertige Qualität, Voice-Cloning, `/v1/text-to-speech/{voice_id}/with-timestamps` liefert Zeitstempel pro Zeichen. Abrechnung pro Zeichen.
- **Kokoro-82M:** lokal, auf CPU, englisch-fokussiert. Deutsch nur über das Community-Fine-Tune **Thorsten-Voice/Kokoro** (Apache 2.0). Einen unabhängigen Vergleich mit ElevenLabs auf Deutsch gibt es nicht.
- **Piper DE:** solide kostenlose deutsche Stimmen. **Qwen3-TTS:** Klonen möglich, langsamer (Blindtest-Claim kommt von Resemble, nicht unabhängig).
- Im Container sind alle drei lokalen Modelle **nicht ladbar** (HuggingFace blockiert). Auf dem eigenen PC möglich.

## Plattform-Specs (Konsens mehrerer Guides, keine offizielle Spezifikation)
- Export 1080×1920, 9:16, 30 fps, H.264, AAC, −14 LUFS
- Universeller Safe-Bereich ca. **900×1400 zentriert**. TikTok: oben ~108 px (Profil/Folgen), unten ~320 px (Caption, Hashtags), rechts ~120 px (Buttons). Reels konservativ: oben 220, unten 420.
- Vor dem Posten im TikTok-Entwurf mit eingeblendeter UI prüfen.

Quellen: siehe `sources.md`.
