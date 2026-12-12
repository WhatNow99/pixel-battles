# Pixel Arena #2: Höhlenbär vs. Grizzly

Staffel „Urzeit gegen Heute“. Bühne: links Eiszeit, rechts **Bergwald** (Kiefern, Fluss mit Lachsen, Bisons, Wapiti, Wolf).
Neu in dieser Folge: Spezial-Attacke **RIESENTATZE** (riesige Pfote kracht vom Himmel), **STAMPFER** mit Schockwelle,
langsamere Walze (Stopps bei 1,4 s und 2,1 s statt 0,9 s und 1,3 s). Kein Rückwärtssalto.

## Fakten (alle Zahlen sind Schätzungen)
- Höhlenbär (*Ursus spelaeus*): Männchen ca. 350–500 kg (Einzelschätzungen höher), Weibchen deutlich leichter.
  Kuppelförmige, steile Stirn. Laut Isotopen- und Zahnabrieb-Studien überwiegend Pflanzenfresser
  (Bocherens et al.; Einzelpopulationen fraßen auch Fleisch). Ausgestorben vor ca. 24.000 Jahren
  (Pacher & Stuart 2009, Boreas).
- Grizzly (*Ursus arctos horribilis*): Männchen ca. 180–360 kg, Sprint bis ca. 55 km/h,
  Vorderkrallen ca. 5–10 cm, Allesfresser und Jäger (Elche, Lachse, Aas).
- Sieger: Grizzly, ausdrücklich „wahrscheinlich – was meinst du?“ (Gewicht spricht für den Höhlenbären,
  Tempo, Krallen und Jagd-Erfahrung für den Grizzly). Soll Diskussion in den Kommentaren auslösen.

## Dialog (Schiri Quak)
Siehe `remotion/src/arena/episodes/hoehlenbaer-grizzly.dialog.json`.

## Ablauf (Frames, 30 fps, 990 = 33 s)
0–76 Walze · 76–136 VS · 136–860 Kampf (Clash 192, Pranken-Hieb 210, Krallen-Combo 256–270, Stampfer 316,
Sprung-Angriff 366, Luft-Combo 392–422, SUPER Höhlen-Wucht 474, Wurf 546, SUPER Riesentatze 586 → Einschlag 628,
Bären-Combo 660–672, K.O. 692) · Sieger 738 · Outro 860–990 (Loop zurück zu Frame 0).
