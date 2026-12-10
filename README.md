# Pixel Battles

Historische Schlachten als 8-Bit-Brettspiel von oben, erklärt von Maus-General **Feldmarschall Fips**, mit Duell-Zwischenschnitten. Hochkant-Shorts (TikTok, Reels, Shorts), komplett per Code (Remotion/React), ohne Bild- oder Video-KI.

**Neue Folge:** In Claude Code dieses Repo auswählen und z. B. schreiben: „Neue Folge Pixel Battles: Thermopylen“. Der Agent `pixel-battles-regisseur` (`.claude/agents/`) arbeitet nach dem Rezept.

- Rezept / Master-Prompt: `PROMPT.md`
- Handbuch für Claude: `CLAUDE.md`
- Referenzfolge: `remotion/src/v2/episodes/cannae2.ts`
- Einrichtung: `SETUP.md`

```
cd remotion && npm install
npx remotion studio
```
```
tools/render.sh cannae-v2
```

---

# Pixel Battles Studio

Werkstatt für Hochkant-Kurzvideos (TikTok, Reels, Shorts): **historische Schlachten als 8-Bit-Brettspiel von oben**, produziert mit Claude Code und Remotion.

**Demo:** `exports/cannae/cannae-final.mp4` (Cannae, 216 v. Chr., 25 s, Entwurfsstimme)

## Ein Video machen
Sag Claude einfach: *„Mach eine Pixel-Battles-Folge über [Schlacht].“* Claude folgt `CLAUDE.md` und `04-workflows/pipeline.md`, zeigt dir zuerst das Skript und liefert dann MP4, Cover, Post-Text und Hashtags.

## Inhalt
| | |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Betriebshandbuch für Claude (lädt automatisch) |
| [`SETUP.md`](SETUP.md) | Installation, API-Keys, **Speichern im GitHub-Repo** |
| [`01-research/`](01-research/tools-landscape.md) | Welche Tools, Skills und MCPs es gibt, was Nutzer berichten, mit Quellen |
| [`02-style/style-bible.md`](02-style/style-bible.md) | Look: Farben, Fonts, Layout, Bewegung, Sound |
| [`03-format/format-playbook.md`](03-format/format-playbook.md) | Beat-Struktur, Hooks, Captions, Hashtags, Regeln |
| [`04-workflows/`](04-workflows/pipeline.md) | Pipeline Schritt für Schritt, Referenzanalyse |
| [`05-prompts/prompts.md`](05-prompts/prompts.md) | Prompts für KI-Bild- und Video-Tools und für Claude |
| [`06-references/`](06-references/8bit_sciences.md) | Analyse @8bit_sciences und weitere Referenzen |
| [`07-episodes/backlog.md`](07-episodes/backlog.md) | 15 Themen mit Status |
| `remotion/` | Render-Engine: Brett, Armeen, Pfeile, Captions, HUD |
| `tools/` | Analyse, Stimme, 8-Bit-Sound, Safe-Zone-Prüfung, Render |
