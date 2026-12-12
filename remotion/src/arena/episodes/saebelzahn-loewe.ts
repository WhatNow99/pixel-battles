// PIXEL ARENA #1 — Säbelzahntiger (Smilodon populator) vs. Löwe. Urzeit gegen Heute.
// Fakten (Schätzungen, Quellen in productions/arena-saebelzahn-loewe/script.md):
//  Smilodon populator ca. 220–400 kg, Eckzähne bis ~28 cm (inkl. Wurzel), Kiefer-Öffnung ~110–120°,
//  Beißkraft deutlich schwächer als beim Löwen (McHenry et al. 2007), sehr kräftige Vorderbeine.
//  Löwe (Männchen) ca. 150–250 kg, Eckzähne ca. 10 cm, Kiefer-Öffnung ~65–70°, schneller & wendiger.
//
// Choreografie v2 (Fighting-Game-Tempo): alle 1–2 s eine echte Attacke. Beats folgen dem Dialog:
//  A Clash + Sprung-Attacke · B Säbel-Combo, Block, Rückwärtssalto · C schwacher Biss, Speed-Dashes
//  D Launcher + Luft-Combo (5 Hits) · E SUPER Pranken-Griff + Wurf · F SUPER Säbelbiss → K.O. (Zeitlupe)
import { ArenaEpisode, DialogLine, FKey } from "../types";
import { BeastPose } from "../sprites/beasts";
import dialog from "./saebelzahn-loewe.dialog.json";

/** Jump/flight arc as dense linear keys (parabola), optional spin. */
const arc = (f0: number, f1: number, x0: number, x1: number, h: number, pose: BeastPose, spin = 0, y0 = 0, y1 = 0, ghost = false): FKey[] => {
  const out: FKey[] = [];
  const n = Math.max(2, Math.round((f1 - f0) / 2));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    out.push({ f: Math.round(f0 + (f1 - f0) * t), x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t + 4 * h * t * (1 - t), r: spin * t, pose, lin: true, ghost });
  }
  out[out.length - 1].r = 0;
  return out;
};

// ---------------- SÄBELZAHN (left)
const S: FKey[] = [
  { f: 0, x: 0, pose: "idle" },
  { f: 150, x: 0, pose: "run" },
  { f: 164, x: 24, pose: "swipe", ghost: true }, // A: dash-in clash
  { f: 172, x: 24, pose: "block" },
  { f: 180, x: 14, pose: "idle" },
  { f: 209, x: 14, pose: "hit" }, // hit by the jump attack
  { f: 220, x: 6, pose: "idle" },
  { f: 222, x: 6, pose: "roar" }, // B: roar, then combo
  { f: 236, x: 6, pose: "run" },
  { f: 240, x: 9, pose: "bite", ghost: true },
  { f: 246, x: 9, pose: "swipe" },
  { f: 254, x: 10, pose: "bite" },
  { f: 262, x: 12, pose: "idle" },
  { f: 270, x: 12, pose: "pounce" },
  ...arc(270, 282, 12, 17, 12, "pounce"),
  ...arc(282, 296, 17, 4, 26, "tuck", -360), // blocked → back flip
  { f: 297, x: 4, pose: "idle" },
  { f: 324, x: 4, pose: "run" }, // C: weak bite
  { f: 330, x: 13, pose: "bite", ghost: true },
  { f: 346, x: 13, pose: "idle" },
  { f: 374, x: 13, pose: "swipe" }, // whiffs: lion is too fast
  { f: 384, x: 10, pose: "idle" },
  { f: 400, x: 10, pose: "hit" },
  { f: 410, x: 4, pose: "idle" },
  { f: 432, x: 4, pose: "hit" }, // D: launched into the air
  { f: 440, x: 3, y: 40, r: -120, pose: "hit", lin: true },
  { f: 448, x: 2, y: 62, r: -240, pose: "hit", lin: true },
  { f: 456, x: 1, y: 70, r: -360, pose: "hit", lin: true },
  { f: 462, x: 1, y: 64, r: -450, pose: "hit", lin: true },
  { f: 470, x: 0, y: 0, r: -540, pose: "hit", lin: true }, // spiked down
  { f: 476, x: 0, y: 12, r: -600, pose: "hit", lin: true }, // bounce
  { f: 482, x: 0, y: 0, r: -720, pose: "hit", lin: true },
  { f: 494, x: 0, r: 0, pose: "idle" },
  { f: 522, x: 0, pose: "roar" }, // E: charge → SUPER cut-in (540–562) → leap + pin
  { f: 562, x: 0, pose: "pounce" },
  ...arc(562, 576, 0, 40, 40, "pounce", 0, 0, 0, true),
  { f: 584, x: 40, pose: "swipe" },
  { f: 592, x: 40, pose: "swipe" },
  { f: 600, x: 40, pose: "bite" },
  { f: 612, x: 36, pose: "idle" },
  { f: 622, x: 31, pose: "idle" },
  { f: 636, x: 31, pose: "block" }, // F: blocks the lion's desperate rush
  { f: 646, x: 26, pose: "idle" },
  { f: 648, x: 18, pose: "gape" }, // charge → SUPER cut-in (650–670)
  { f: 670, x: 18, pose: "run" },
  { f: 676, x: 33, pose: "bite", ghost: true },
  { f: 690, x: 33, pose: "idle" },
  { f: 700, x: 33, pose: "roar" },
  { f: 730, x: 33, pose: "idle" },
];

// ---------------- LÖWE (right, mirrored). Touching distance: lion x = sabertooth x + 61.
const L: FKey[] = [
  { f: 0, x: 109, pose: "idle" },
  { f: 150, x: 109, pose: "run" },
  { f: 164, x: 85, pose: "swipe", ghost: true }, // A: clash
  { f: 172, x: 85, pose: "block" },
  { f: 180, x: 98, pose: "idle" },
  { f: 186, x: 98, pose: "block" }, // crouch …
  { f: 190, x: 98, pose: "jump" },
  ...arc(190, 204, 98, 82, 62, "tuck", 360), // … somersault high in the air …
  { f: 210, x: 75, y: 0, pose: "pounce", lin: true }, // … and dive onto the sabertooth
  { f: 214, x: 75, pose: "idle" },
  { f: 222, x: 70, pose: "idle" },
  { f: 243, x: 70, pose: "hit" }, // B: eats the saber combo
  { f: 250, x: 72, pose: "hit" },
  { f: 258, x: 74, pose: "hit" },
  { f: 266, x: 78, pose: "idle" },
  { f: 272, x: 78, pose: "block" },
  { f: 288, x: 78, pose: "idle" },
  { f: 318, x: 74, pose: "idle" },
  { f: 334, x: 74, pose: "hit" }, // C: weak bite — barely hurts
  { f: 342, x: 74, pose: "idle" },
  { f: 346, x: 74, pose: "roar" }, // taunt
  { f: 362, x: 74, pose: "idle" },
  { f: 364, x: 74, pose: "run" },
  { f: 370, x: 100, pose: "run", ghost: true }, // speed: dash back …
  { f: 376, x: 76, pose: "run", ghost: true }, // … forward …
  { f: 384, x: 94, pose: "run", ghost: true }, // … sidestep, sabertooth whiffs
  { f: 390, x: 94, pose: "idle" },
  { f: 392, x: 94, pose: "run" },
  { f: 398, x: 71, pose: "swipe", ghost: true }, // too fast!
  { f: 408, x: 71, pose: "idle" },
  { f: 424, x: 66, pose: "block" }, // D: crouch …
  { f: 428, x: 66, pose: "jump" },
  { f: 434, x: 64, y: 22, pose: "swipe", lin: true }, // launcher uppercut
  { f: 442, x: 63, y: 44, pose: "jump", lin: true },
  { f: 444, x: 62, y: 50, pose: "bite", lin: true },
  { f: 450, x: 62, y: 62, pose: "swipe", lin: true },
  { f: 456, x: 62, y: 70, pose: "bite", lin: true },
  { f: 462, x: 62, y: 70, pose: "pounce", lin: true }, // spike!
  { f: 478, x: 64, y: 0, pose: "jump", lin: true },
  { f: 482, x: 64, pose: "idle" },
  { f: 496, x: 64, pose: "roar" },
  { f: 514, x: 64, pose: "idle" },
  { f: 576, x: 64, pose: "hit" }, // E: pinned
  { f: 600, x: 64, pose: "hit" },
  ...arc(600, 616, 64, 92, 50, "hit", 360), // thrown!
  { f: 620, x: 92, y: 0, pose: "block" },
  { f: 628, x: 92, pose: "idle" },
  { f: 630, x: 92, pose: "run" },
  { f: 638, x: 82, pose: "swipe", ghost: true }, // F: desperate rush … blocked
  { f: 646, x: 92, pose: "idle" },
  { f: 678, x: 92, pose: "hit" },
];

export const saebelzahnLoewe: ArenaEpisode = {
  id: "arena-saebelzahn-loewe",
  number: 1,
  fps: 30,
  durationInFrames: 990,
  hook: { question: "WER GEWINNT?", to: 52 },
  reels: [
    { label: "URZEIT", color: "#3d6fd9", items: ["MAMMUT", "HÖHLEN-BÄR", "WOLL-NASHORN", "RIESEN-FAULTIER", "TERROR-VOGEL", "SÄBELZAHN-TIGER"], pick: 5, stopAt: 26, spins: 23 },
    { label: "HEUTE", color: "#c8392b", items: ["GORILLA", "GRIZZLY", "NASHORN", "KROKODIL", "ELEFANT", "LÖWE"], pick: 5, stopAt: 40, spins: 35 },
  ],
  vs: { from: 52, to: 112 },
  fight: { from: 112, to: 860, timerFrom: 150 },
  outro: { from: 860, teaser: "NÄCHSTES DUELL?" },
  statLabels: ["GEWICHT", "ZÄHNE", "TEMPO", "BISS"],
  fighters: [
    {
      species: "smilodon",
      name: "SÄBELZAHN",
      fullName: "SÄBELZAHN-TIGER",
      era: "URZEIT",
      color: "#3d6fd9",
      stats: [
        { value: "bis 400 kg", bar: 1 },
        { value: "bis 28 cm", bar: 1 },
        { value: "mittel", bar: 0.55 },
        { value: "schwach", bar: 0.35 },
      ],
      keys: S,
      hp: [
        { f: 208, v: 1 },
        { f: 214, v: 0.86 },
        { f: 399, v: 0.86 },
        { f: 404, v: 0.8 },
        { f: 431, v: 0.8 },
        { f: 436, v: 0.74 },
        { f: 444, v: 0.68 },
        { f: 450, v: 0.62 },
        { f: 456, v: 0.56 },
        { f: 466, v: 0.44 },
      ],
    },
    {
      species: "lion",
      name: "LÖWE",
      fullName: "LÖWE",
      era: "HEUTE",
      color: "#c8392b",
      stats: [
        { value: "bis 250 kg", bar: 0.62 },
        { value: "ca. 10 cm", bar: 0.36 },
        { value: "schnell", bar: 0.95 },
        { value: "stark", bar: 0.9 },
      ],
      keys: L,
      hp: [
        { f: 242, v: 1 },
        { f: 246, v: 0.94 },
        { f: 252, v: 0.88 },
        { f: 260, v: 0.82 },
        { f: 333, v: 0.82 },
        { f: 337, v: 0.8 },
        { f: 575, v: 0.8 },
        { f: 580, v: 0.7 },
        { f: 588, v: 0.63 },
        { f: 596, v: 0.56 },
        { f: 615, v: 0.56 },
        { f: 620, v: 0.42 },
        { f: 677, v: 0.42 },
        { f: 686, v: 0 },
      ],
      ko: { f: 680, dx: 14 },
    },
  ],
  hits: [
    { f: 168, target: 0, block: true, big: true, text: "CLASH!" },
    { f: 168, target: 1, block: true },
    { f: 209, target: 0, big: true, text: "SPRUNG-ATTACKE!" },
    { f: 243, target: 1, combo: 1 },
    { f: 250, target: 1, combo: 2 },
    { f: 258, target: 1, combo: 3, text: "SÄBEL-COMBO!" },
    { f: 276, target: 1, block: true, text: "GEBLOCKT!" },
    { f: 334, target: 1, text: "KNABBER?" },
    { f: 378, target: 1, miss: true, text: "VERFEHLT!" },
    { f: 400, target: 0, text: "ZU SCHNELL!" },
    { f: 432, target: 0, combo: 1, text: "LAUNCHER!" },
    { f: 444, target: 0, combo: 2 },
    { f: 450, target: 0, combo: 3 },
    { f: 456, target: 0, combo: 4 },
    { f: 462, target: 0, combo: 5, big: true, text: "LUFT-COMBO!" },
    { f: 576, target: 1, combo: 1, big: true },
    { f: 584, target: 1, combo: 2 },
    { f: 592, target: 1, combo: 3 },
    { f: 616, target: 1, combo: 4, big: true, text: "WURF!" },
    { f: 640, target: 0, block: true, text: "GEBLOCKT!" },
    { f: 678, target: 1, big: true },
  ],
  banners: [
    { f: 114, dur: 30, text: "RUNDE 1", color: "#ffffff", size: 96 },
    { f: 144, dur: 22, text: "LOS!", color: "#f2c14e", size: 150 },
    { f: 686, dur: 50, text: "K.O.!", color: "#c8392b", size: 180 },
  ],
  shakes: [
    { f: 168, power: 2.5, flash: true },
    { f: 209, power: 3.5, dur: 14, flash: true },
    { f: 243, power: 1.2 },
    { f: 250, power: 1.2 },
    { f: 258, power: 2 },
    { f: 276, power: 1.5 },
    { f: 334, power: 0.8 },
    { f: 400, power: 2 },
    { f: 432, power: 2.5 },
    { f: 444, power: 1 },
    { f: 450, power: 1 },
    { f: 456, power: 1 },
    { f: 470, power: 4, dur: 14, flash: true },
    { f: 576, power: 4, dur: 14, flash: true },
    { f: 584, power: 1.5 },
    { f: 592, power: 1.5 },
    { f: 616, power: 4, dur: 16 },
    { f: 640, power: 1.5 },
    { f: 678, power: 5, dur: 22, flash: true },
    { f: 686, power: 2, flash: true },
    { f: 706, power: 3, dur: 14 },
  ],
  supers: [
    { f: 540, dur: 22, side: 0, name: "PRANKEN-GRIFF" },
    { f: 650, dur: 20, side: 0, name: "SÄBELBISS" },
  ],
  auras: [
    { from: 522, to: 576, side: 0, color: "#ff7a2e" },
    { from: 646, to: 680, side: 0, color: "#ffe14e" },
  ],
  camera: [
    { f: 112, zoom: 1, x: 90, y: 165 },
    { f: 186, zoom: 1, x: 90, y: 165 },
    { f: 198, zoom: 1.14, x: 84, y: 150 },
    { f: 216, zoom: 1, x: 90, y: 165 },
    { f: 562, zoom: 1, x: 90, y: 165 },
    { f: 578, zoom: 1.2, x: 74, y: 172 },
    { f: 612, zoom: 1.08, x: 84, y: 168 },
    { f: 626, zoom: 1, x: 90, y: 165 },
    { f: 668, zoom: 1, x: 90, y: 165 },
    { f: 680, zoom: 1.38, x: 88, y: 170 },
    { f: 704, zoom: 1.15, x: 92, y: 168 },
    { f: 730, zoom: 1, x: 90, y: 165 },
  ],
  frog: [
    { f: 112, x: 70, y: 150, pose: "idle", expr: "normal" },
    { f: 130, x: 70, y: 150, pose: "whistle" },
    { f: 150, x: 70, y: 150, pose: "point", expr: "happy" },
    { f: 156, x: 120, y: 150, pose: "cheer", expr: "happy", jump: 60 },
    { f: 168, x: 200, y: 150, pose: "cheer", expr: "happy" },
  ],
  winner: { f: 724, side: 0, text: "SÄBELZAHN GEWINNT!", note: "(wahrscheinlich – was meinst du?)" },
  dialog: dialog as DialogLine[],
  audio: { music: "arena/saebelzahn-loewe/music.wav", sfx: "arena/saebelzahn-loewe/sfx.wav", musicVolume: 0.34 },
};
