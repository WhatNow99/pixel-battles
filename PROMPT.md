# Pixel Battles: Master-Prompt (das „Rezept“ der Videos)

Diesen Text kann man 1:1 an Claude geben (oder den Agenten `pixel-battles-regisseur` nutzen), um eine neue Folge im exakt gleichen Stil zu bekommen. Referenzfolge: **Cannae v2** (`remotion/src/v2/episodes/cannae2.ts`, Stand 10.12.2026, vom Creator abgenommen).

---

> Erstelle eine neue Folge „Pixel Battles“ über **[SCHLACHT / TAKTIK]**.
>
> **Format:** Hochkant-Short 1080×1920, 30 fps, **30–35 s**, für TikTok, Reels und Shorts. Kein Sprecher: Text nur über Dialogboxen, dazu Chiptune-Musik und 8-Bit-SFX (selbst synthetisiert, lizenzfrei). Alles per Code (Remotion/React), keine Bild- oder Video-KI.
>
> **Look:** 8-Bit-Pixel-Art, Kamera **senkrecht von oben** auf ein Spielbrett. Das Brett liegt auf einem Holztisch mit Rahmen, Messingecken und Requisiten (Würfel, Kerze, Schriftrolle). Auf dem Brett: Gras mit Blumen, Fluss, Wald, Felsen, Straße, Hügel, Zeltlager mit Lagerfeuer und Rauch, Wolkenschatten, ein vorbeiziehender Vogelschwarm. Armeen sind viele kleine Sprite-Soldaten in Fraktionsfarben, mit Fahnenträgern, Staub und Schatten. Am Anfang ist das Brett leicht gekippt (3D-Tilt) und richtet sich dann auf.
>
> **Moderator:** **Feldmarschall Fips**, ein Maus-General (graues Fell, blauer Rock, goldene Epauletten, roter Umhang, Zahnstocher-Degen) mit passendem Epochen-Hut (`roman`, `tricorne`, `brodie`, `viking`, `crown`). Er steht neben den Truppen auf dem Brett (**nie auf Soldaten**), zeigt, jubelt und erschrickt, springt zwischen Positionen und erklärt in einer Dialogbox mit Porträt (Schreibmaschinentext, Tipp-Blips, blinkendes ▼).
>
> **Ablauf (Tempo ist Pflicht):**
> 1. **Hook ≤ 1,8 s:** „FIPS FRAGT:“ plus eine provokante Themenfrage (Schlüsselwörter gold), Fips groß im Bild. Frame 0 ist voll komponiert, weil er das Thumbnail ist.
> 2. **Titelkarte ≤ 1 s:** „SCHLACHT #n / NAME / Jahr“ mit Slam.
> 3. Keine Begrüßung. Fips startet direkt mit den Zahlen („Rom: 86.000 Mann. Hannibal: nur 50.000, aber mit Plan!“). **Armeen bewegen sich ab Frame 0.**
> 4. **4 Phasen** mit Label oben links (z. B. „1 · AUFSTELLUNG“, „2 · DER KÖDER“ …), HUD mit beiden Seiten, Truppenzahl und Balken, die bei Verlusten runterzählen. Pfeile zeigen Bewegungen.
> 5. **Erster Treffer bis ~8 s**, Comic-Pop („BUMM!“, „ZACK!“, „KESSEL!“), Screen-Shake, wegfliegende Soldaten (kein Blut: Getroffene blinken weiß und verschwinden). Pfeilsalven im Bogen vor dem Zusammenprall, Metall-Funken an der Front.
> 6. **Zwei Duell-Zwischenschnitte** à ~3,5 s (erstes bis ~10 s): seitliche Nahaufnahme zweier Kämpfer vor Himmel und Bergen (Tag, Sonnenuntergang oder Dämmerung), VS-Einblendung, Lebensbalken, Treffer-Funken, im zweiten ein **K.O.-Flug** mit „K.O.!“. Übergänge mit Pixel-Wipe. Titelzeile fasst den Moment zusammen („DIE FALLE IST ZU!“).
> 7. **Outro:** Ergebnis-Label („SIEG FÜR …“), Fips jubelt, letzte Zeile = Frage an die Community („Welche Schlacht soll ich als Nächstes erklären? Wegtreten!“). Fips-Jingle am Ende.
>
> **Dialog:** 6–8 Boxen à ~3,3 s, ≤ 70 Zeichen, Lesetempo 26 Zeichen/s. Box bleibt zwischen direkt folgenden Zeilen offen.
>
> **Bewegung:** Alles weich (Spline-Kurven durch Wegpunkte, Easing mit leichtem Overshoot bei UI). Weißer Blitz nur sparsam beim Höhepunkt.
>
> **Regeln:** Fakten korrekt, Schätzungen als „ca.“ / „bis zu“. Keine Seite glorifizieren. **Keine NS-Symbole** (Wehrmacht = neutrales Grau). Kein Blut. Keine fremden Spiel-Assets, Namen oder Musik. Text nur in der Safe Zone (x 90–990, y 130–1600).
>
> **Liefern:** fertige MP4 (−14 LUFS), **Titelbild** (Composition `<id>-v2-cover`: Board im Höhepunkt-Moment, „PIXEL BATTLES #n“, großer Titel, Jahr, Hook-Frage, Fips, Truppenzahlen ROM-VS-KARTHAGO-Stil; wichtige Inhalte in y 285–1635 für das Instagram-Raster) und `productions/<id>/post.md` mit Beschreibung + Hashtags für TikTok/Reels und Titel + Beschreibung für YouTube Shorts.

---

## Technische Umsetzung
Ausführliches Handbuch: `CLAUDE.md` (Ablauf v2), `04-workflows/pipeline.md` (Bausteine, Feinschliff), `02-style/` (Style Bible, Fips-Bible).

Kurz: `cannae2.ts` + `cannae2.dialog.json` nach `<id>.ts` kopieren und anpassen → `productions/<id>/cues.json` → `tools/episode_audio.py` + `tools/chiptune.py music` → `npx tsc` → Stills prüfen → `tools/render.sh <id>-v2`.

## Feedback-Verlauf des Creators (warum es so aussieht)
1. Hochformat besser ausfüllen, Sprecher unverständlich → **kein Sprecher**, nur Text.
2. Mehr Kurzweil → wegfliegende Figuren, Shake, Comic-Pops.
3. Viel professioneller, mehr Details, Duell-Zwischenschnitte, Themenfrage, wiederkehrende Figur → **v2 mit Fips**.
4. Schneller zum Punkt → Tempo-Regeln (Hook ≤ 1,8 s, erster Treffer ~8 s, 33 s gesamt).
5. Runder und mehr Details → Spline-Bewegung, weiche UI, Pfeilsalven, Funken, Vögel, Lagerfeuer.
