# Style Bible: Pixel Battles

Verbindlich für jede Folge. Code-Gegenstück: `remotion/src/lib/palette.ts`, `remotion/src/fonts.ts`, `remotion/src/components/*`. Wer hier etwas ändert, ändert auch den Code.

## Grundidee
Ein **hölzernes Spielbrett**, senkrecht von oben gesehen, darauf eine Pixel-Landschaft (16-Bit-Ära) mit Strategie-Raster. Kleine Pixel-Soldaten in Blöcken bewegen sich wie Spielfiguren. Eine kurze **Kamera-Neigung am Anfang** (32° → 0° in 1,5 s) verrät „das ist ein Brett“, danach bleibt die Kamera senkrecht und zoomt nur sanft auf den entscheidenden Moment.

Genre-Gefühl: Top-down Retro-Adventure/Strategie. **Keine** fremden Spiel-Assets, -Figuren, -Logos oder -Melodien.

## Raster und Maße
- Video 1080×1920, 30 fps. Brett = **270×480 Brett-Pixel**, 1 Brett-px = 4 Video-px (`SCALE = 4`).
- Holzrahmen 8 Brett-px. Spielfeld ≈ x 10–260, y 10–470.
- Raster-Linien alle 30 Brett-px, 7 % Deckkraft.
- Soldat = 3×3 px (+1 px Schatten), Abstand 4 px. Reiter = 5×3. Schiff = 5×5.
- Alles auf ganze Pixel runden (`shapeRendering="crispEdges"`), kein Anti-Aliasing auf dem Brett.

## Palette (Hex)
| Rolle | Farbe |
|---|---|
| Tinte / Outline | `#1b1b24` |
| Papier | `#f4ecd8` · Weiß `#ffffff` |
| Gold (Akzent, aktives Wort) | `#f2c14e` · dunkel `#b8862b` |
| Gras | `#4f8f3a` · dunkel `#3b6e2c` · hell `#6aad48` |
| Erde / Sand | `#9c7a4b` · `#e2c482` · `#c9a663` |
| Wasser | `#3a6fb0` · hell `#5a95d6` · tief `#2a4f86` |
| Fels / Wald | `#7d7f86` · `#2d5a27` |
| Holz | `#7a4a26` · dunkel `#4e2e17` · hell `#a8683a` |

**Fraktionen** (Haupt / hell / dunkel):
- `red` `#c8392b` / `#ff8a6b` / `#7a1f17`: z. B. Rom, England
- `blue` `#3d6fd9` / `#8fb3ff` / `#22408a`: z. B. Karthago, Frankreich, Alliierte
- `green` `#3aa35b` / …: z. B. Germanen, Alliierte (Commonwealth)
- `purple` `#7d4bc4` / …: z. B. Perser, Byzanz
- `grey` `#8a8f99` / …: z. B. Wehrmacht (statt Symbolen!)
- `yellow` `#e0b62e` / …: z. B. Mongolen, Spanien

Regel: **zwei Hauptgegner = zwei klar unterscheidbare Farben** (rot gegen blau ist am lesbarsten). Wenn die historischen Farben unklar sind, rot und blau nehmen.

## Typografie
| Einsatz | Font | Größe (Video-px) |
|---|---|---|
| Hook, Titel, Outro | **Press Start 2P** | 46–54 |
| Untertitel (Captions) | **Pixelify Sans Bold** | 82 |
| Labels, Phasen, HUD-Namen | **Silkscreen** | 28–32 (auf dem Brett: 6 Brett-px) |
Alle drei sind OFL-lizenziert (Google Fonts via @fontsource) und liegen unter `remotion/public/fonts/`.
Text immer mit harter 6-px-Outline in Tinte plus 4 px Schlagschatten nach unten (Funktion `outline()`).

## Layout (Video-px) und Safe Zones
```
  0 ┌──────────────────────────┐
108 │ TikTok-UI (frei lassen)  │
140 │   [ TITEL-BANNER ]       │  Titel + Jahr
315 │ ROM 86.000   KARTH 50.000│  HUD: Zähler + Balken
470 │ [PHASE 2 · DER KÖDER]    │  Phasen-Label (fährt von links rein)
    │                          │
520 │      SCHLACHTFELD        │  Hauptaktion: Brett-y ≈ 120–300
    │                          │
1390│   Wort  WORT  Wort       │  Captions, max. 3 Wörter, aktives Wort gold
1600│ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─ ─  │  ab hier TikTok-Caption und Buttons
1920└──────────────────────────┘
```
- Text horizontal nur zwischen x 90 und 990. Rechte Button-Leiste (x > 960, y 700–1600) frei halten.
- Hook-Box: y ≈ 620, mittig, Gold-Rahmen, halbtransparent dunkel.
- Prüfen mit `python3 tools/safezone.py <still.png>`.

## Bewegung
- Armeen: gleichmäßig per Keyframes (`Easing.inOut(quad)`), beim Marschieren 2-Frame-Wackeln (1 px).
- Krümmung (`bend`) für Halbmond- und Zangenformationen.
- Verluste: Soldat blinkt 6 Frames weiß und verschwindet. **Kein Blut.**
- Pfeile zeichnen sich in 15–30 Frames, abwechselnd Haupt- und Hellfarbe, Pfeilspitze aus Pixeln.
- Kampf = Staub- und Funkenpartikel (Weiß, Gold, Staubfarbe) entlang der Front.
- Kamera: Start-Neigung 32° bei Zoom 1,12 → 0° bei **Zoom 1,3** in 45 Frames (füllt das Hochformat, die Einheiten sind auf dem Handy groß genug). Danach Zoom 1,3–1,5 und langsame Schwenks. Keine schnellen Fahrten. Bei Zoom 1,3 sind nur Brett-x ≈ 31–239 sichtbar, also Einheiten nicht weiter außen platzieren.
- Phasen-Label: Slide-in in 8 Frames. Captions: aktives Wort skaliert 1,25 → 1,08 in 4 Frames.

## Effekte (Game-Feel, Pflicht in jeder Folge)
Der Nutzer will es „kurzweilig“. Dosierung: pro Folge 3–6 Shakes, 2–4 Pops, genau 1 Flash.
- **Wegfliegende Soldaten:** automatisch. Ein Anteil der Verluste (`flyChance`, Standard 0,45) wird im Bogen vom Block weggeschleudert: Schatten am Boden, Figur wächst im Flug (Richtung Kamera), überschlägt sich, landet, blinkt aus. Für Massen-Momente `flyChance: 0.7`, für ruhige Verluste `0.2`.
- **Screen-Shake** (`shakes: [{ f, power, dur }]`): power 3 = Zusammenstoß, 4 = Treffer, 6–7 = Hero-Moment. dur 10–18 Frames. Nur das Brett wackelt, Text bleibt ruhig (Lesbarkeit).
- **Flash** (`flash: true` an einem Shake): weißer Blitz über 5 Frames, **nur beim Höhepunkt**.
- **Comic-Pops** (`pops: [{ f, text, x, y, faction, dur }]`): gelbe Pixel-Explosion mit Text in Press Start 2P, ploppt in 5 Frames auf und verschwindet nach ~26 Frames. Kurze deutsche Lautwörter: BUMM!, ZACK!, KRACH!, WUMMS!, oder ein Schlüsselwort: KESSEL!, FALLE!, DURCHBRUCH! (≤ 10 Zeichen). Position in Brett-px direkt über dem Ereignis. Nicht auf wichtige Labels legen.
- Jeder Shake bekommt einen passenden SFX-Cue (`hit`, beim Hero-Moment `explosion` + `cannon`). Während Massenverlusten alle ~1 s ein leises `sword` (gain 0,35).

## Sound
- **Musik:** `tools/chiptune.py music` mit Mood `march` (Standard), `tense` (Belagerung, Hinterhalt), `epic` (Finale), 120–132 BPM, Lautstärke 0,18–0,22 unter der Stimme.
- **SFX** (alle synthetisiert): `horn` (Start), `select` (Phasenwechsel), `whoosh` (Pfeil, Bewegung), `clash`/`sword`/`hit` (Kampf), `riser` → `explosion` (Hero-Moment), `fanfare` (Sieg), `defeat` (Niederlage), `cannon` (ab Neuzeit), `march`/`drum`.
- Regel nach claude-faceless-shorts-creator: SFX sind Würze. Build-and-drop (riser → impact) nur für 2–3 Hero-Beats, die Stimme liegt immer oben.
- Master: −14 LUFS, True Peak −1,5 dB (`tools/render.sh`).

## Stimme
- Deutsch, männlich oder weiblich, ruhig-erzählend mit Spannung („Dokumentar-Erzähler, aber jung“), Tempo ca. 150–165 Wörter/min.
- Final: ElevenLabs `eleven_multilingual_v2`. Stability 0,45, Similarity 0,8, Style 0,3. Voice-ID in `script.json`.
- Offline: espeak-ng MBROLA `mb-de6`/`mb-de7`, 140 Wörter/min, Pitch 40, Wortpause 3 (siehe `productions/cannae/script.json`). Reines espeak `de+m3` = unverständlich, nicht verwenden.
- Alternative ohne Stimme: Variante `<id>-untertitel`.
