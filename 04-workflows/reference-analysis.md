# Workflow: Referenzvideo analysieren

## Was der Nutzer schicken soll
- **MP4** (Bildschirmaufnahme am Handy oder Reel-Downloader). **Keine gespeicherten Instagram-HTML-Seiten:** Die enthalten nur einen `blob:`-Link, kein Video (das haben wir am 05.12.2026 erlebt).
- Notlösung: 4–6 Screenshots (Anfang, Mitte, Ende) plus ein Screenshot vom Profil-Grid.
- Einen öffentlichen Reel-Link kann `yt-dlp` evtl. laden (`yt-dlp -o ref.mp4 <url>`). Instagram blockiert das aber oft ohne Login, und im Container ist instagram.com nicht freigeschaltet.

## Ablauf
```bash
python3 tools/analyze_video.py uploads/ref.mp4 --out 06-references/analyses/<name> --threshold 20
```
- Für Pixel-Art und Animationen `--threshold 15–20` (harte Pixel-Wechsel, wenig Bewegungsunschärfe).
- Danach `contact.jpg` und `hook.jpg` mit dem Read-Tool **ansehen** und den Abschnitt „Manuell ergänzen“ im `report.md` ausfüllen.
- Zusätzlich möglich über das MCP `mcp-video`: `detect-scenes`, `video-analyze`, `storyboard`, `audio-waveform`.
- Ergebnisse in `06-references/<kanal>.md` zusammenführen: Was übernehmen wir, was machen wir anders?

## Analyse-Raster (Profi-Checkliste)
1. **Hook (0–2 s):** Text? Bild? Ton? Was erzeugt Neugier?
2. **Länge, Schnitte pro Sekunde, Ø Shotlänge** (Report)
3. **Struktur:** Beats und Wendepunkte mit Zeitstempeln
4. **Look:** Palette (Report), Auflösung bzw. Pixelgröße, Kamera, Bewegung
5. **Text:** Font, Größe, Position, Farbe, Animation, Wörter pro Einblendung
6. **Sound:** Stimme ja/nein, Musikstil, SFX-Dichte, Lautheit (Report)
7. **Ende:** Loop? CTA? Frage?
8. **Post:** Caption, Hashtags, Posting-Frequenz, Engagement (Likes/Kommentare im Verhältnis zu Followern)
