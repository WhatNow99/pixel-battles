# Pipeline: von der Idee zum fertigen Short

Standard-Track. Alles läuft lokal per Code und ist reproduzierbar. Pfade relativ zu `video-studio/`.

## 0. Vorbereitung (einmal pro Session)
```bash
cd remotion && npm install      # nur falls node_modules fehlt
npx tsc                          # muss fehlerfrei sein
```
Falls ein neuer Container: `SETUP.md` → „Neue Session“.

## 1. Thema und Fakten (≈ 10 min)
- Thema aus `07-episodes/backlog.md` nehmen oder vom Nutzer.
- `productions/<id>/script.md` anlegen mit:
  - Eckdaten: Datum, Ort, Gegner, Feldherren, Truppenstärken (Spanne), Verluste (Spanne)
  - **Der eine Trick** in einem Satz
  - 3–4 Phasen mit räumlicher Beschreibung (wer steht wo, wer bewegt sich wohin)
  - Quellen (Wikipedia DE/EN plus eine Fachquelle)
- Bei Unsicherheit die Websuche nutzen. Nie Zahlen erfinden.

## 2. Skript (≈ 10 min) → **Freigabe durch den Nutzer**
- Hook nach Formel (`03-format/format-playbook.md`), 4–5 Sätze, ≤ 90 Wörter.
- Jede Zeile bekommt einen Frame-Slot (`from`/`to`) passend zur Phase.
- Ergebnis als `productions/<id>/script.json` (Format siehe Kopf von `tools/voice.py`). Das Hook-Segment bekommt `"hidden": true`.

## 3. Choreografie (≈ 20–40 min)
1. `cp remotion/src/episodes/_template.ts remotion/src/episodes/<id>.ts`, Export umbenennen, in `episodes/index.ts` eintragen.
2. Gelände (`terrain`), Armeen (`armies`: Blockgröße = Stärke im Verhältnis, z. B. 1 Soldat ≈ 400 Mann), Pfeile, `clashes`, `phases`, `camera`, `sides` (HUD mit historischen Verlusten).
3. Faustregeln:
   - Hauptaktion in Brett-y 120–300, horizontal in x 40–230. Kamera Grundzoom 1,3, `y` ≈ Aktionsmitte + 15–20.
   - Pro Phase **eine** Bewegung plus ein Pfeil. Pfeil startet 5–10 Frames vor der Bewegung.
   - Zoom auf den Trick (1,2–1,35). Bei Zoom > 1,3 darf nichts Wichtiges am Rand liegen.
   - Gegner rot und blau, Labels kurz (≤ 8 Zeichen, Großbuchstaben).
   - **Effekte setzen** (Style Bible „Effekte“): `shakes` auf jeden Zusammenstoß, `flash` auf den Höhepunkt, 2–4 `pops`. Fliegende Soldaten entstehen automatisch aus `losses`.
4. Schnellprüfung mit Stills:
```bash
cd remotion
for f in 0 150 300 450 600; do npx remotion still src/index.ts <id> out/s-$f.png --frame=$f --scale=0.5 --log=error; done
cd out && convert s-0.png s-150.png s-300.png s-450.png s-600.png +append -resize 50% sheet.png
```
   Danach `out/sheet.png` mit dem Read-Tool ansehen und korrigieren. **Mindestens eine Iteration einplanen.**

## 4. Stimme und Captions
```bash
python3 tools/voice.py productions/<id>/script.json --fit                 # Entwurf (espeak)
python3 tools/voice.py productions/<id>/script.json --fit --provider elevenlabs   # final
```
- Erzeugt `remotion/public/episodes/<id>/voice.wav` und `remotion/src/episodes/<id>.captions.json`.
- In `<id>.ts`: `import captions from "./<id>.captions.json";` und `captions: captions as CaptionSeg[]`.
- `voice-report.md` lesen: Bei ÜBERLAUF den Slot verlängern (Animation anpassen) oder den Text kürzen.
- Alternative mit eigener Stimme: Aufnahme als `voice.wav` ablegen und Captions per Hand timen oder (auf dem PC) mit Whisper transkribieren.

## 5. Musik und SFX
```bash
python3 tools/chiptune.py music --seconds <dauer> --bpm 128 --mood march --seed <n> --out remotion/public/episodes/<id>/music.wav
python3 tools/chiptune.py track productions/<id>/cues.json --seconds <dauer> --out remotion/public/episodes/<id>/sfx.wav
```
- `cues.json`: `[{"t": Sekunden, "sfx": "clash", "gain": 0.6, "repeat": 1}]`. Cues an Phasenstarts (`select`), Pfeile (`whoosh`), Kämpfe (`clash`/`sword`/`hit`), Hero-Moment (`riser` → `explosion`), Ende (`fanfare`).
- Andere `--seed` = andere Melodie. Für jede Folge eine eigene, aber die Mood bleibt gleich.
- In `<id>.ts`: `audio: { voice, music, sfx, musicVolume: 0.2 }`.

## 6. QA-Checkliste
- [ ] Frame 0 ist ein gutes Thumbnail (Hook lesbar, Brett sichtbar)
- [ ] `python3 tools/safezone.py` auf 2–3 Frames: kein Text im roten Bereich
- [ ] Gesagtes und Gezeigtes synchron (Stichproben-Stills an den Satzanfängen)
- [ ] Zahlen im HUD stimmen mit dem Skript überein
- [ ] Keine verbotenen Symbole, kein Blut
- [ ] Ton: Stimme gut verständlich über Musik (Musik 0,18–0,22)

## 7. Render und Auslieferung
```bash
tools/render.sh <id>            # final mit Sprecher, ca. 1 min pro 25 s im Container
tools/render.sh <id>-untertitel # ohne Sprecher, nur Untertitel
tools/render.sh <id> --draft    # halbe Auflösung zum Ansehen
```
- Ergebnis: `exports/<id>/<id>-final.mp4` und `<id>-cover.jpg`
- Dem Nutzer schicken (SendUserFile) mit Post-Text und Hashtags (Format im Playbook).
- `07-episodes/backlog.md` → Status „fertig“. Committen und pushen.

## Optional: KI-B-Roll einbauen
Siehe `05-prompts/prompts.md`. Clip (MP4) nach `remotion/public/episodes/<id>/` legen und in der Episode als `<OffthreadVideo>` in einer `<Sequence>` vor oder nach dem Brett einbinden. Dazu die Skills `remotion-multimedia` und `remotion-best-practices` lesen.

## v2-Pipeline (Fips-System, Standard seit 10.12.2026)
Referenz: `remotion/src/v2/episodes/cannae2.ts` + `cannae2.dialog.json`, Ton aus `productions/cannae-v2/cues.json`.

| Baustein | Datei | Hinweise |
|---|---|---|
| Brett, Tisch, Requisiten | `v2/board/World.tsx` | Welt 240×427, Scale 4,5; Terrain über `Terrain2` |
| Armeen | `v2/board/Armies.tsx` | `Army2`: style, kind (inf/cav), cols×rows, path, losses, flyChance, banner. Gruppen mit Abstand setzen, sonst verschwimmen sie |
| Fips | `v2/board/FipsActor.tsx` | Keys `{f,x,y,pose,expr?,flip?,jump?}`; springt in den letzten ≤ 18 Frames zum nächsten Key. Immer auf freier Fläche |
| Dialog | `v2/ui/DialogBox.tsx` | JSON-Zeilen `{from, text}`; Box ab y 1310, Schreibmaschine 26 Zeichen/s |
| Hook / Titel | `v2/ui/Intro.tsx` | Hook bis ~f100 (Frage „FIPS FRAGT:“), TitleCard ~60 Frames |
| Duelle | `v2/scenes/Duel.tsx` | `DuelSpec` 90–120 Frames, bg day/sunset/dusk, hits + K.O.-Flug (`flyAt`); PixelWipe automatisch |
| Ton | `tools/episode_audio.py` | Cues mit `f` (Frame), `gain`, `repeat`, `every`; SFX inkl. `jingle`, `gallop`, `wipe`, `slam` |

Ablauf: Dialog schreiben → Choreo → `npx tsc` → Stills (Hook, jede Phase, beide Duelle, Outro) → Audio → `tools/render.sh <id>-v2`.
Bekannte Stolpersteine: weißer Blitz bei großen Shakes ist sehr hell (sparsam einsetzen); Fips-Endposition prüfen, damit er nicht auf Truppen steht.

### Feinschliff-Bausteine (seit 10.12.2026, Nutzerwunsch „runder + mehr Details“)
- **Weiche Bewegungen:** Armeepfade, `bend` und Kamera laufen über `kfs()` (monotone kubische Kurve in `lib/anim.ts`): Bewegungen fließen durch Wegpunkte ohne Stopp, Halte-Keys bleiben ruhig. Für Wegpunkte einfach mehrere Keys setzen.
- **Dialogbox:** Direkt aufeinanderfolgende Zeilen (`to` = nächstes `from`) bleiben offen, nur kurzer „Seitenwechsel“-Bump. Öffnen mit Overshoot.
- **Phasen-Label** gleitet mit Overshoot rein; **Blitz** bei `flash: true` ist weicher (0,55, 8 Frames).
- **Ambient automatisch:** Vogelschwarm mit Schatten, Lagerfeuer mit Rauch an jedem `camp`, Metall-Funken an jeder `clash`-Linie (`v2/board/Ambient.tsx`).
- **Pfeilsalven:** `volleys: [{ from, to, x1, y1, x2, y2, w, every, faction }]` in der Episode, Pfeile fliegen im Bogen mit Schatten und Einschlagstaub. Pro Folge 2–4 Salven (z. B. Plänkler vor dem Zusammenprall).

### Moderne Kriege / WWII-Bausteine (seit 10.12.2026, Referenz `normandie.ts`)
- **Uniform-Styles:** `us` (oliv, M1-Helm), `brit` (khaki, flacher Helm), `wehr` (feldgrau, Stahlhelm). Gewehr statt Speer, kein Schild. **Keine Abzeichen/Symbole.**
- **Fahrzeuge** (`kind`): `tank`, `rubber` (Gummipanzer, `inflate: { from, dur }`), `boat` (Landungsboot mit Bugwelle, `ramp`), `ship` (Schlachtschiff, quer). Drehung über `heading` (Grad, 0 = hoch, 90 = rechts). `fireEvery` = Mündungsfeuer.
- **Terrain:** `sea {y1,y2}` (Wellen, Gischt), `beach {y1,y2}`, `bunker {x,y,destroyAt}` (wird zu Krater + Rauch), `hedgehogs`, `sign {x,y,text}` (Ortsschilder).
- **Effekte:** `blasts [{f,x,y,size}]` (Pixel-Explosion + Krater), `volleys` mit `kind: "shell"` (Granaten im Bogen mit Einschlag) oder `"tracer"` (Leuchtspur, flach), `flyovers [{from,dur,x,n,color,drop}]` (Flugzeuge mit Schatten, optional Fallschirmjäger), `night [{f,v}]` (Brett abdunkeln).
- **Duelle:** WWII-Kämpfer prügeln sich cartoonhaft mit Fäusten (Gewehr auf dem Rücken), Hintergründe `beach` / `dawnbeach`.
- **HUD:** `approx: true` an einer Seite zeigt „ca.“. Hook-Hervorhebung über `hook.highlight`.
- **Kamera-Faustregel:** Sichtbarer Bereich über der Dialogbox ≈ Kamera-y −160 bis +68 (bei Zoom 1,15). Fips-y ≤ Kamera-y + 55, Fips-x ≥ 30 (sonst am Rand abgeschnitten). Explosionen nie in Duell-Zeitfenster legen.
- **Titelbild:** `cover: { frame, pose, shift }`, `shift` verschiebt das Brett (Standard 330), damit der Höhepunkt im freien Band liegt.

### Gelände-Bausteine Engpass (seit 12.12.2026, Referenz `thermopylen.ts`)
- **`cliffs`** `{ side, edge }`: Bergflanke von links/rechts bis zur Kantenlinie `edge` (Punkte `{x,y}`, linear interpoliert), mit Felskante, Schatten und Bergkiefern.
- **`coast`** `{ side, edge }`: senkrechte Küste/Meer mit Sandstreifen, Gischt und Wellen. Zusammen mit `cliffs` ergibt das einen Pass.
- **`wall`** `{ x1, x2, y, gaps }`: alte Steinmauer, `gaps` = eingestürzte Stellen.
- **`trail`** `{ points }`: gestrichelter Bergpfad (für Umgehungen, z. B. nachts mit `night`).
- **Fips-Hut `greek`**: Hoplitenhelm aus Bronze mit breitem rotem Rosshaarkamm (Antikes Griechenland).
- Lange Titel (> 7 Zeichen) werden auf Cover und TitleCard automatisch kleiner gesetzt.

### HD-Duelle (seit 12.12.2026, Nutzerwunsch „viel mehr Details, Mann gegen Mann“)
- **Kämpfer in doppelter Pixeldichte** (`drawFighterHD`, 104×88, mit 0,5 skaliert): Gesicht mit Augen, Brauen, Bart, Mund; Rüstung (`armor`: `muscle` / `bands` / `scale` / `linen`), Umhang (`cape`), Beinschienen (`greaves`), Hosen (`trousers`), Helm mit Kamm, Speer oder Schwert (`duelWeapon`), Schild mit Rand und Emblem, Schlag-Bogen beim Angriff. Felder optional pro Style in `STYLES`. WWII-Kämpfer werden vorerst 2× hochskaliert.
- **Szene:** engerer Bildausschnitt (Kämpfer größer), Trefferstopp (Zeit friert 2–5 Frames ein), Kamera-Ruck, Funken und Splitter mit Schwerkraft, Speedlines, Staub an den Füßen, kämpfende Paare und Fahnen im Hintergrund, Vordergrund-Gras, Vignette.
- **Neue Hintergründe:** `troy` (Stadtmauer bei Tag), `troynight` (Mauer mit Fackeln bei Nacht).

### Troja-Bausteine (seit 12.12.2026, Referenz `troja.ts`)
- **`city`** `{ wallY, gateX, towers, gate }`: Stadt mit Häusern, Tempel, Straßen, Mauer mit Zinnen und Türmen; `gate` = Keyframes 0 (zu) bis 1 (offen).
- **Einheiten:** `kind: "galley"` (antikes Ruderschiff mit Segel in Bannerfarbe, rudert, Kielwasser), `kind: "woodhorse"` (Holzpferd auf Rädern, `inflate` = Aufbau-Animation, `ramp` = Luke öffnet sich).
- **Styles:** `achaean` (Griechen, blau) und `trojan` (Trojaner, rot), beide mit HD-Details.
- **Nacht:** `night`-Werte bis ca. 1,4 für richtig dunkle Szenen.

### Retention-Feinschliff (seit 12.12.2026, Referenz Troja v2)
- **Hook mit Star-Requisite:** `hook.prop: "woodhorse"` zeigt das Holzpferd groß in der Mitte, Fips zeigt darauf, Fragezeichen wippen, langsamer Push-in. Regel: **Das Bild, um das sich die Folge dreht, gehört in Frame 0.** Frage direkt dazu („Wie besiegt ein Holzpferd eine ganze Stadt?“).
- **Kamera-Zooms auf die Wendepunkte** (Enthüllung, Tor auf) und am Ende eine Fahrt auf das Star-Motiv; die letzte Dialogzeile läuft bis über das Ende hinaus (kein Zuklappen), damit das Video sauber in den Hook zurückloopt.
- **Schlussfrage binär** („Ja oder Nein?“) → mehr Kommentare.
- **`torches`** `[{x,y}]` in der Episode: flackernde Fackeln, die mit `night` aufleuchten.
- **Dialogbox** rechts 116 px eingerückt: bleibt frei von TikToks Like/Kommentar-Leiste.
- **Ton:** neue SFX `neigh`, `waves` (Meer-Ambience 6 s), `crowd` (Jubel), `creak` (Holz), `boom` (tiefer Aufprall), `crickets` (Nacht). Musik in Abschnitten mit Stimmungswechsel und Stille-Drop vor dem Höhepunkt: `tools/music_mix.py --sections "0:epic:1184,21.83:tense:7,24.13:-:0,24.53:epic:33" …`. `episode_audio.py` hat einen weichen Limiter (kein Clipping), `render.sh` einen Limiter nach loudnorm (−14 LUFS, Peak ≤ −1 dBFS).

## Querschnitt-Szenen (seit Cu Chi #5)
- `sections: SectionSpec[]` in der Episode zeigt zwischen `from` und `to` statt des Bretts einen **Querschnitt** („Ameisenfarm“): Dschungel oben, Erde mit Gängen (`tunnels`), Räumen (`rooms`, kind sleep/kitchen/aid/store/meet, Schilder ab `labelsFrom`), Falltür/Termitenhügel (`entrances`), Rauchkanal (`duct` + `smoke`), Wassersperre, Bäume, Bomben (`blasts`), Hubschrauber (`helis`), Figuren (`figures`, side vc/us, `crawl`, `light`), Dunkelheit (`dark`) und eigene Kamera (`camera`, Zoom ~1,15 füllt das Hochformat).
- Hook mit `prop: "scene"`: der Querschnitt bleibt sichtbar, nur oben abgedunkelt; kleiner Fips unten links.
- Side mit `hidden: true` zeigt „???“ (HUD und Cover). Neue SFX: `heli`, `drip`. Duell-Hintergründe `jungle`, `tunnel`. Stile `usv`, `vc`.

## Querschnitt v2 + neuer Soundtrack (Cu Chi Überarbeitung, 12.12.2026)
- Section-Renderer zeichnet Details im Halb-Pixel-Raster (Kamera-Zoom bis ~2,2 bleibt scharf): Laterit-Erdschichten, Wurzeln, Steine, gezackte Gänge mit Stützbalken, Fußtritte in Schächten, Öllampen (`lamps`), Wassersperre als U-Bogen (`trap`), Rauchkammern (`chambers`), Luft im Termitenhügel (`air`), Tiefen-Skala (`depth`), Krater/Stümpfe, getarnte Falltür (`open: K[]`), detaillierte Figuren mit Posen (`pose`: sleep/sit/point/climb; Kletterpose automatisch bei senkrechter Bewegung).
- **Info-Callouts** (`callouts`): Box in Bildschirm-Koordinaten (oben y 500 / unten y 1200) mit Linie zum Ziel in der Welt, immer gleich groß lesbar. Fips wird im Querschnitt ab Zoom > 1,3 ausgeblendet.
- **Musik: `tools/score.py`** statt `music_mix.py`: ein Stück, eine Tonart, ein Thema; nur die Intensität (0–4) wechselt weich je Szene. Atmo-Teppiche `jungle` und `cave` (4-s-Körner, `every: 2` = nahtlos). `episode_audio.py --blip-every 3 --blip-gain 0.6` für ruhigere Tipp-Blips.
- Tempo für Erklär-Folgen: Dialogboxen ~3,7 s (110 Frames), Gesamtlänge ~50 s ist ok, wenn die Folge viel erklärt.

## Cu Chi v3 (12.12.2026): Hook-Badge, Karte, Lebendigkeit, sauberes Ende
- `hook.tag` = großes Themen-Badge über der Hook-Frage (z. B. „TUNNELKRIEG · VIETNAM“), damit man sofort sieht, worum es geht. Titel der Folge = Thema, nicht der Ortsname.
- `mapInset` = Pixel-Karte „WO?“ (gerastert, aktuell `shape: "vietnam"`) am Anfang des Bretts.
- Section: `digs` (Grabstelle mit Hacke + Korb), `bats`, `drips`, automatisch Vögel, Schmetterlinge, Farne, Lianen, Staub im Lampenlicht; Figuren-Pose `dig`, Kriechen mit Korb (`crawl` + `carry`). Tiefen-Skala nur in Übersichten (Zoom ≤ 1,6).
- Raum-Tour mit Zoom 2,2 pro Raum (~30–45 Frames je Raum) + Callout.
- **Musik-Ende:** `score.py --end <s>` stoppt den Groove auf dem nächsten Takt und endet auf einem Schlussakkord in a-Moll. Den Fips-`jingle` (C-Dur) nicht über den Score legen, das klingt schief.
- Nach `render.sh` Lautheit prüfen; falls I < −14,5 LUFS: `ffmpeg -i x.mp4 -c:v copy -af "volume=1.1dB,alimiter=limit=0.8:level=false" -c:a aac -b:a 192k …`.
