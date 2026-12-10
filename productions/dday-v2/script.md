# #2 D-Day, Normandie (6. Juni 1944): v2 mit Fips

**Composition:** `dday-v2` (1268 Frames, 42 s; Basis-Timeline 988 Frames, per `DDAY_RETIME` gestreckt) · Episode: `remotion/src/v2/episodes/dday.ts` · Dialog: `dday.dialog.json` · Ton: `cues.json`
**Hook:** „Der größte Bluff des D-Day?“ · **Hut:** `brodie` · **Trick:** Operation Fortitude (Gummipanzer-Armee, Angriff bei Calais erwartet)

## Fakten (Schätzungen als „ca.“)
- ca. 156.000 Alliierte am ersten Tag (ca. 133.000 über See, ca. 23.000 aus der Luft), ca. 7.000 Schiffe, ca. 11.000 Flugzeuge
- 5 Strände: Utah, Omaha (USA), Gold, Sword (GB), Juno (Kanada)
- Alliierte Verluste am D-Day: ca. 10.000 (davon ca. 4.400 Tote). Deutsche Verluste: Schätzungen 4.000–9.000 (im HUD 6.000)
- Deutsche im Landungsraum: Schätzung ca. 50.000 (HUD-Wert; Quellen variieren stark)
- Fortitude South: Scheinarmee FUSAG mit aufblasbaren Panzern und falschem Funkverkehr in Südostengland; die 15. Armee blieb wochenlang bei Calais
- Quellen: D-Day Center Portsmouth / National WWII Museum (Zahlen), Imperial War Museum (Fortitude), Wikipedia „Operation Overlord“ und „Operation Fortitude“

## Ablauf (Basis-Frames; Brett-Phasen ×1,4 gestreckt, Duelle/Hook unverändert)
Audio: `python3 tools/episode_audio.py --dialog remotion/src/v2/episodes/dday.dialog.json --cues productions/dday-v2/cues.json --seconds 42.3 --remap 0:0,88:88,288:368,388:468,488:608,588:708,988:1268 --out remotion/public/episodes/dday-v2/sfx.wav`

| Frames | Inhalt |
|---|---|
| 0–54 | Hook (Frame 0 = Thumbnail), Boote fahren schon |
| 54–84 | TitleCard |
| 88–188 | Überfahrt, Strandschilder erscheinen |
| 188–288 | Luftlandung: C-47-Formation, Fallschirme, Schiffsbeschuss, BUMM bei f241 |
| 288–388 | Duell 1 (Nacht): Fallschirmjäger gegen Wachposten, K.O. |
| 388–488 | Omaha Beach: Rampen auf, MG-Leuchtspur, RATATAT |
| 488–588 | Duell 2 (Strand): GI gegen MG-Schütze, K.O. |
| 588–688 | Der Bluff: Gummipanzer poppen in England auf, Pfeil „nach Calais“ |
| 688–788 | Calais? Panzerreserve wartet (ZZZ…) |
| 788–888 | Durchbruch, Bunker zerstört, Brückenkopf steht |
| 888–988 | Community-Frage |

## Post-Text
```
Der größte Bluff des D-Day: eine Armee aus Gummipanzern 🎈 Normandie, 6. Juni 1944
Welche Schlacht soll ich als Nächstes zeigen? 👇

#geschichte #history #pixelart #8bit #dday #normandie #zweiterweltkrieg #strategie
```
