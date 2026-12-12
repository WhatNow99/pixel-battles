# Pixel Arena (Zweitkanal): Konzept

**Format:** Tier-Duelle im 8-Bit-Kampfspiel-Look (Seitenansicht, Lebensbalken, Timer, K.o.). Hochkant 1080×1920, 30 fps, ~33 s, deutsch, kein Sprecher.
**Erste Staffel:** *Urzeit gegen Heute*, also ein ausgestorbenes Tier gegen ein heutiges.
**Maskottchen:** **Schiri Quak**, ein Frosch-Schiedsrichter mit Streifenhemd und Trillerpfeife (`remotion/src/arena/sprites/beasts.ts`, `drawFrog`).
**Engine:** `remotion/src/arena/`, Composition-ID `arena-<id>` (+ `-cover`). Referenzfolge: `episodes/saebelzahn-loewe.ts`.

## Beat-Struktur (Frames bei 30 fps)
| Frames | Beat |
|---|---|
| 0–52 | **Walzen-Hook:** „WER GEWINNT?“, zwei Slot-Walzen (URZEIT/HEUTE) drehen sich, links rastet bei ~26 ein, rechts bei ~40. Frame 0 = Thumbnail. |
| 52–112 | **VS-Screen:** beide Kämpfer, 4 Werte-Balken (Gewicht, Zähne, Tempo, Biss); der bessere Wert ist gold. |
| 112–860 | **Kampf:** RUNDE 1 → Pfiff → LOS!, 6–9 Treffer, jede Aktion belegt einen echten Fakt (Dialogbox mit Schiri Quak). K.o. bei ~660. Danach Sieger-Banner mit „(wahrscheinlich – was meinst du?)“. |
| 860–990 | **Outro:** Walzen drehen „???“, Frage an die Community („Wen soll die Walze als Nächstes ziehen?“). |

## Kampf-Bausteine (seit Überarbeitung 12.12.2026, Pflicht in jeder Folge)
Alle 1–2 s eine echte Attacke, nie zwei Sekunden Stillstand. Bausteine in `types.ts`/`ui/FightFx.tsx`:
- **Keys mit Höhe/Rotation** (`y`, `r`, `lin`), Helfer `arc()` für Sprünge, Saltos, Würfe; `ghost: true` = Dash mit Nachbildern.
- **Posen:** idle (mit Kampf-Wippen), run, pounce, jump, tuck (Salto), swipe, bite, gape, block, hit, roar, ko.
- **Treffer:** `combo` (Zähler „N HITS!“), `block` (blaue Funken, „GEBLOCKT!“), `miss` („VERFEHLT!“), `big` (Shake + Blitz).
- **Pro Folge:** 1 Clash, 1 Sprung-Attacke, 1 Combo am Boden, 1 Block, 1 Luft-Combo (Launcher + 3–5 Hits + Spike), 2 Spezialattacken (`supers` = Bildschirm dunkel + Porträt-Cut-in, `auras` = Aufladen), 1 Wurf, K.o. mit Kamera-Zoom (`camera`), Blitzen und Musik-Break.
- **Hook/Outro:** Stadion (`ui/Stadium.tsx`), Walzen mit Tierbildern (`sprites/icons.ts`); das Outro endet im Bild von Frame 0 (nahtloser Loop).
- **Ton:** `tools/arena_music.py` (Steigerung `--intense`, Ducking `--duck` bei Supers, `--break` zur K.o.), SFX mit `episode_audio.py --soft-limit`. Neue SFX: crowd, cheer, stab, impact.

## Regeln
- Kampfspiel-*Gefühl* ja, Kopie nein: keine Figuren, Logos, Schriften, Sounds oder Namen bekannter Kampfspiele.
- **Kein Blut, kein Gore.** Treffer = weißes Aufblitzen, Funken und Pixel-Trümmer. K.o. = auf dem Rücken liegen mit Sternchen.
- Jede Kampfaktion braucht einen Fakt. Zahlen als „ca.“/„bis“ kennzeichnen, das Ergebnis als „wahrscheinlich“ markieren (spaltet die Kommentare).
- Dialog: 6–8 Zeilen, ≤ 70 Zeichen, ~3,2 s je Box (CPS 26, wie Pixel Battles).
- Detail-Ebenen gehören in jede Folge: Wetter je Bühnenhälfte, Zuschauer-Tiere, Requisiten im Vordergrund, Staub/Speedlines/Atemwolken, Trümmer-Pixel, Erdschichten mit Fossilien (`scenes/StageDetail.tsx`).

## Neue Folge
1. Fakten + Werte (4 Balken) recherchieren, Quellen in `productions/arena-<id>/script.md`.
2. Neue Art(en) in `sprites/beasts.ts` (Rig: `LOOKS` + ggf. eigener Zeichenteil), mit `arena-sprites` prüfen.
3. `saebelzahn-loewe.ts` kopieren, Walzen-Einträge, Stats, Keys, Treffer, Dialog anpassen, in `episodes/index.ts` registrieren.
4. Ton: `productions/arena-<id>/cues.json` → `python3 tools/episode_audio.py --dialog … --cues … --seconds 33 --out remotion/public/arena/<id>/sfx.wav --soft-limit` und `python3 tools/arena_music.py --seconds 33 --out …/music.wav --intense a:b --duck a:b,c:d --break a:b` (Sekunden: Klimax, Super-Cut-ins, K.O.). Arena-SFX: `whistle`, `roar`, `reel`, `klack`, `ko`, `crowd`, `cheer`, `stab`, `impact`.
   Nutzer-Wunsch (12.12.2026): **Walze langsamer** (#2: stopAt 42/64, spins 14/22, `teaseSpeed: 1`), **kein Rückwärtssalto**, stattdessen Spezialeffekte wie `paws` (RIESENTATZE) und `shockwaves` (Stampfer). Bühne rechts wählbar: `stage: "savanne" | "bergwald"`.
5. `npx tsc`, Stills prüfen, `tools/render.sh arena-<id>`.

## Backlog „Urzeit gegen Heute“
Mammut vs. Elefant · ~~Höhlenbär vs. Grizzly~~ (#2, fertig) · Wollnashorn vs. Nashorn · Terrorvogel vs. Strauß · Riesenfaultier vs. Gorilla · Megalodon vs. Weißer Hai · T-Rex vs. Krokodil (Sonderfolge)
