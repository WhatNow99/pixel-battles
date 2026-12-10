# Prompt-Vorlagen

Für **externe** KI-Tools (Bild: Midjourney, Gemini, Retro Diffusion, PixelLab · Video: Kling, Seedance, Veo, Wan, Runway). Unsere Schlachten selbst rendern wir per Code (Remotion). KI nur für Zusatzmaterial: Intro-B-Roll, Feldherren-Porträts, Thumbnail-Varianten.

## Stil-Anker (in jeden Prompt)
> 16-bit pixel art, retro strategy game aesthetic, crisp hard pixel edges, limited warm palette (grass #4f8f3a, wood #7a4a26, gold #f2c14e, ink #1b1b24), no anti-aliasing, no blur, vertical 9:16

## 1. Spielbrett-Totale (Bild)
> Top-down overhead view of a wooden tabletop game board, 16-bit pixel art, retro strategy game aesthetic. [TERRAIN: grassy plain with a winding river on the right]. Two armies of tiny pixel soldiers in tight rectangular formations, [SIDE A] in red, [SIDE B] in blue, facing each other. Wooden board frame visible, subtle grid overlay, crisp hard pixel edges, limited warm palette, vertical 9:16.

## 2. Feldherr-Porträt (Bild, für Intro oder Thumbnail)
> Pixel art portrait of [Hannibal Barca, Carthaginian general, 3rd century BC, bronze helmet, red cloak], 64x64 sprite upscaled with nearest neighbor, 16-bit RPG dialogue portrait style, dark ink outline, limited palette, plain [gold] background.
> Tipp: Retro Diffusion oder PixelLab für echtes Raster. Mit Referenzbild arbeiten, damit die Figur in allen Folgen gleich aussieht. Danach in Aseprite aufräumen.

## 3. Intro-B-Roll (Video, 3–5 s)
> Animate this pixel art image: [the general looks down at a map on a table, candle flickers]. Small looping ambient motion only, camera static, preserve composition and crisp clean 16-bit pixel-art style, no motion blur.
- Regeln aus der Community: **geringe Bewegungsstärke, 3–5 s, eine Bewegung pro Prompt**, keine Kamerafahrten (verwischen die Pixel). Nur Nearest-Neighbor hochskalieren:
```bash
ffmpeg -i in.mp4 -vf "scale=1080:1920:flags=neighbor" out.mp4
```

## 4. Thumbnail-Variante (Bild)
> Vertical 9:16 pixel art poster: top-down battlefield on a wooden game board, red army surrounded by blue army in a pincer, big bold pixel text area at top, dramatic, 16-bit retro strategy game style, crisp edges.
> Text immer selbst drübersetzen (KI-Text ist unzuverlässig). Standard ist ohnehin Frame 0 aus `render.sh`.

## 5. Claude-Prompt: Skript schreiben (für eine neue Session)
> Lies `CLAUDE.md`, `03-format/format-playbook.md` und `02-style/style-bible.md`. Schreibe ein Skript für „[SCHLACHT]“: Hook nach Formel [N], 4–5 Sätze, ≤ 90 Wörter, mit Frame-Slots für 30 fps. Liste zuerst die Fakten mit Quellen, dann die 3–4 Phasen räumlich (wer steht wo, wer bewegt sich wohin), dann das Skript als `script.json`.

## 6. Claude-Prompt: Ganze Folge produzieren
> Produziere eine Pixel-Battles-Folge über „[SCHLACHT]“ nach `04-workflows/pipeline.md`. Zeig mir zuerst das Skript zur Freigabe.
