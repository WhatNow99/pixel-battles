// PIXEL ARENA #2 — Höhlenbär (Ursus spelaeus) vs. Grizzly. Urzeit gegen Heute.
// Fakten (Schätzungen, Quellen in productions/arena-hoehlenbaer-grizzly/script.md):
//  Höhlenbär: Männchen ca. 350–500 kg (Einzelschätzungen höher), kuppelförmige Stirn, laut Isotopen-
//  Studien überwiegend Pflanzenfresser, ausgestorben vor ca. 24.000 Jahren.
//  Grizzly: Männchen ca. 180–360 kg, Sprint bis ca. 55 km/h, Krallen ca. 5–10 cm, Allesfresser & Jäger.
//
// Choreografie (Fighting-Game-Tempo, kein Rückwärtssalto): Beats folgen dem Dialog:
//  A Clash + Pranken-Hieb · B Krallen-Combo, Block, STAMPFER (Schockwelle)
//  C Sprung-Angriff + Launcher + Luft-Combo · D SUPER Höhlen-Wucht → Pin-Combo + Wurf
//  E SUPER RIESENTATZE (Riesenpfote vom Himmel) · F Bären-Combo → K.O.
import { ArenaEpisode, DialogLine, FKey } from "../types";
import { BeastPose } from "../sprites/beasts";
import dialog from "./hoehlenbaer-grizzly.dialog.json";
import { shiftEp } from "./shift";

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

// ---------------- HÖHLENBÄR (left)
const C: FKey[] = [
  { f: 0, x: 0, pose: "idle" },
  { f: 174, x: 0, pose: "run" },
  { f: 188, x: 26, pose: "swipe", ghost: true }, // A: clash
  { f: 196, x: 26, pose: "block" },
  { f: 204, x: 18, pose: "idle" },
  { f: 206, x: 18, pose: "run" },
  { f: 210, x: 24, pose: "swipe" }, // heavy paw strike
  { f: 218, x: 22, pose: "idle" },
  { f: 252, x: 22, pose: "idle" },
  { f: 256, x: 22, pose: "hit" }, // B: eats the claw combo
  { f: 263, x: 20, pose: "hit" },
  { f: 270, x: 18, pose: "hit" },
  { f: 278, x: 16, pose: "idle" },
  { f: 286, x: 16, pose: "block" },
  { f: 296, x: 16, pose: "idle" },
  { f: 300, x: 16, pose: "rear" }, // rises up …
  { f: 312, x: 18, pose: "rear" },
  { f: 316, x: 20, pose: "swipe" }, // … STOMP
  { f: 324, x: 20, pose: "idle" },
  { f: 365, x: 20, pose: "idle" },
  { f: 366, x: 20, pose: "hit" }, // C: jump attack lands on him
  { f: 374, x: 14, pose: "idle" },
  { f: 391, x: 14, pose: "idle" },
  { f: 392, x: 14, pose: "hit" }, // launched
  { f: 398, x: 13, y: 30, r: -90, pose: "hit", lin: true },
  { f: 404, x: 12, y: 48, r: -180, pose: "hit", lin: true },
  { f: 410, x: 12, y: 58, r: -270, pose: "hit", lin: true },
  { f: 416, x: 12, y: 58, r: -360, pose: "hit", lin: true },
  { f: 422, x: 12, y: 0, r: -450, pose: "hit", lin: true }, // spiked
  { f: 428, x: 12, y: 10, r: -540, pose: "hit", lin: true },
  { f: 434, x: 12, y: 0, r: -720, pose: "hit", lin: true },
  { f: 444, x: 12, r: 0, pose: "idle" },
  { f: 448, x: 12, pose: "rear" }, // D: rage → SUPER cut-in (474–494)
  { f: 494, x: 12, pose: "pounce" },
  ...arc(494, 508, 12, 30, 30, "pounce", 0, 0, 0, true),
  { f: 516, x: 30, pose: "swipe" },
  { f: 524, x: 30, pose: "swipe" },
  { f: 530, x: 30, pose: "bite" },
  { f: 540, x: 28, pose: "idle" },
  { f: 548, x: 28, pose: "rear" }, // victory roar … too early
  { f: 566, x: 28, pose: "idle" },
  { f: 627, x: 28, pose: "idle" },
  { f: 628, x: 28, pose: "hit" }, // E: RIESENTATZE
  { f: 640, x: 24, pose: "hit" },
  { f: 650, x: 24, pose: "idle" },
  { f: 659, x: 24, pose: "idle" },
  { f: 660, x: 24, pose: "hit" }, // F: bear combo
  { f: 666, x: 23, pose: "hit" },
  { f: 672, x: 22, pose: "hit" },
  { f: 680, x: 22, pose: "idle" },
  { f: 692, x: 22, pose: "hit" },
];

// ---------------- GRIZZLY (right, mirrored). Touching distance: right x = left x + 61.
const G: FKey[] = [
  { f: 0, x: 109, pose: "idle" },
  { f: 174, x: 109, pose: "run" },
  { f: 188, x: 87, pose: "swipe", ghost: true },
  { f: 196, x: 87, pose: "block" },
  { f: 204, x: 92, pose: "idle" },
  { f: 207, x: 86, pose: "idle" },
  { f: 210, x: 86, pose: "hit" }, // PRANKEN-HIEB
  { f: 218, x: 94, pose: "idle" },
  { f: 222, x: 94, pose: "rear" }, // stands up, roars
  { f: 240, x: 94, pose: "idle" },
  { f: 244, x: 94, pose: "run" },
  { f: 252, x: 83, pose: "swipe", ghost: true }, // B: claw combo
  { f: 259, x: 81, pose: "bite" },
  { f: 266, x: 80, pose: "swipe" },
  { f: 274, x: 80, pose: "idle" },
  { f: 282, x: 80, pose: "idle" },
  { f: 287, x: 78, pose: "swipe", ghost: true }, // blocked
  { f: 296, x: 86, pose: "idle" },
  { f: 317, x: 86, pose: "idle" },
  { f: 318, x: 86, pose: "hit" }, // stomp shockwave
  { f: 326, x: 94, pose: "hit" },
  { f: 334, x: 94, pose: "idle" },
  { f: 340, x: 94, pose: "block" }, // C: crouch …
  { f: 344, x: 94, pose: "jump" },
  ...arc(344, 360, 94, 84, 58, "tuck", 360), // … somersault …
  { f: 366, x: 81, y: 0, pose: "pounce", lin: true }, // … dives onto the cave bear
  { f: 372, x: 81, pose: "idle" },
  { f: 382, x: 76, pose: "idle" },
  { f: 384, x: 76, pose: "block" },
  { f: 388, x: 76, pose: "jump" },
  { f: 392, x: 74, y: 20, pose: "swipe", lin: true }, // launcher
  { f: 398, x: 73, y: 36, pose: "bite", lin: true },
  { f: 404, x: 73, y: 50, pose: "swipe", lin: true },
  { f: 410, x: 73, y: 58, pose: "bite", lin: true },
  { f: 416, x: 73, y: 58, pose: "pounce", lin: true }, // spike!
  { f: 426, x: 76, y: 0, pose: "jump", lin: true },
  { f: 430, x: 78, pose: "idle" },
  { f: 450, x: 84, pose: "rear" }, // taunt
  { f: 468, x: 86, pose: "idle" },
  { f: 490, x: 91, pose: "idle" },
  { f: 508, x: 91, pose: "hit" }, // D: pinned
  { f: 530, x: 91, pose: "hit" },
  ...arc(530, 546, 91, 112, 44, "hit", 360), // thrown!
  { f: 550, x: 112, y: 0, pose: "block" },
  { f: 558, x: 112, pose: "idle" },
  { f: 562, x: 110, pose: "idle" },
  { f: 568, x: 108, pose: "rear" }, // E: stands tall → SUPER cut-in (586–608)
  { f: 608, x: 108, pose: "rear" },
  { f: 612, x: 108, pose: "swipe" }, // summons the giant paw
  { f: 632, x: 108, pose: "swipe" },
  { f: 638, x: 108, pose: "idle" },
  { f: 650, x: 108, pose: "run" },
  { f: 660, x: 85, pose: "swipe", ghost: true }, // F: bear combo
  { f: 666, x: 84, pose: "bite" },
  { f: 672, x: 83, pose: "swipe" },
  { f: 678, x: 83, pose: "rear" },
  { f: 689, x: 83, pose: "rear" },
  { f: 692, x: 83, pose: "swipe" }, // KO strike
  { f: 702, x: 83, pose: "idle" },
  { f: 716, x: 104, pose: "idle", lin: true }, // steps back from the knocked-out cave bear
  { f: 724, x: 104, pose: "rear" }, // victory roar as the winner title lands
  { f: 750, x: 104, pose: "idle" },
  { f: 788, x: 104, pose: "rear" }, // second roar with the referee
  { f: 810, x: 104, pose: "idle" },
  { f: 832, x: 104, pose: "rear" },
  { f: 850, x: 104, pose: "idle" },
];

const base: ArenaEpisode = {
  id: "arena-hoehlenbaer-grizzly",
  number: 2,
  fps: 30,
  durationInFrames: 990,
  hook: { question: "WER GEWINNT?", to: 76 },
  reels: [
    { label: "URZEIT", color: "#3d6fd9", items: ["MAMMUT", "HÖHLEN-BÄR", "WOLL-NASHORN", "RIESEN-FAULTIER", "TERROR-VOGEL", "SÄBELZAHN-TIGER"], pick: 1, stopAt: 42, spins: 14, teaseSpeed: 1 },
    { label: "HEUTE", color: "#c8392b", items: ["GORILLA", "GRIZZLY", "NASHORN", "KROKODIL", "ELEFANT", "LÖWE"], pick: 1, stopAt: 64, spins: 22, teaseSpeed: 1 },
  ],
  vs: { from: 76, to: 136 },
  fight: { from: 136, to: 860, timerFrom: 174 },
  outro: { from: 860, teaser: "NÄCHSTES DUELL?" },
  statLabels: ["GEWICHT", "KRALLEN", "TEMPO", "KRAFT"],
  stage: "bergwald",
  fighters: [
    {
      species: "cavebear",
      name: "HÖHLENBÄR",
      fullName: "HÖHLEN-BÄR",
      era: "URZEIT",
      color: "#3d6fd9",
      stats: [
        { value: "bis 500 kg", bar: 1 },
        { value: "stumpf", bar: 0.55 },
        { value: "langsam", bar: 0.4 },
        { value: "gewaltig", bar: 0.95 },
      ],
      keys: C,
      hp: [
        { f: 255, v: 1 },
        { f: 259, v: 0.95 },
        { f: 266, v: 0.9 },
        { f: 274, v: 0.84 },
        { f: 365, v: 0.84 },
        { f: 370, v: 0.75 },
        { f: 391, v: 0.75 },
        { f: 396, v: 0.71 },
        { f: 402, v: 0.67 },
        { f: 408, v: 0.63 },
        { f: 414, v: 0.59 },
        { f: 420, v: 0.5 },
        { f: 627, v: 0.5 },
        { f: 634, v: 0.28 },
        { f: 659, v: 0.28 },
        { f: 663, v: 0.22 },
        { f: 669, v: 0.17 },
        { f: 675, v: 0.12 },
        { f: 691, v: 0.12 },
        { f: 698, v: 0 },
      ],
      ko: { f: 694, dx: 22 },
    },
    {
      species: "grizzly",
      name: "GRIZZLY",
      fullName: "GRIZZLY",
      era: "HEUTE",
      color: "#c8392b",
      stats: [
        { value: "bis 360 kg", bar: 0.72 },
        { value: "bis 10 cm", bar: 0.95 },
        { value: "55 km/h", bar: 0.95 },
        { value: "stark", bar: 0.85 },
      ],
      keys: G,
      hp: [
        { f: 209, v: 1 },
        { f: 214, v: 0.9 },
        { f: 317, v: 0.9 },
        { f: 322, v: 0.8 },
        { f: 507, v: 0.8 },
        { f: 512, v: 0.72 },
        { f: 520, v: 0.66 },
        { f: 528, v: 0.6 },
        { f: 545, v: 0.6 },
        { f: 550, v: 0.46 },
      ],
    },
  ],
  hits: [
    { f: 192, target: 0, block: true, big: true, text: "CLASH!" },
    { f: 192, target: 1, block: true },
    { f: 210, target: 1, big: true, text: "PRANKEN-HIEB!" },
    { f: 256, target: 0, combo: 1 },
    { f: 263, target: 0, combo: 2 },
    { f: 270, target: 0, combo: 3, text: "KRALLEN-COMBO!" },
    { f: 290, target: 0, block: true, text: "GEBLOCKT!" },
    { f: 318, target: 1, big: true, text: "STAMPFER!" },
    { f: 366, target: 0, big: true, text: "SPRUNG-ANGRIFF!" },
    { f: 392, target: 0, combo: 1, text: "LAUNCHER!" },
    { f: 398, target: 0, combo: 2 },
    { f: 404, target: 0, combo: 3 },
    { f: 410, target: 0, combo: 4 },
    { f: 416, target: 0, combo: 5, big: true, text: "LUFT-COMBO!" },
    { f: 508, target: 1, combo: 1, big: true },
    { f: 516, target: 1, combo: 2 },
    { f: 524, target: 1, combo: 3 },
    { f: 546, target: 1, combo: 4, big: true, text: "WURF!" },
    { f: 628, target: 0, big: true, text: "RIESENTATZE!" },
    { f: 660, target: 0, combo: 1 },
    { f: 666, target: 0, combo: 2 },
    { f: 672, target: 0, combo: 3, text: "BÄREN-COMBO!" },
    { f: 692, target: 0, big: true },
  ],
  banners: [
    { f: 138, dur: 30, text: "RUNDE 1", color: "#ffffff", size: 96 },
    { f: 168, dur: 22, text: "LOS!", color: "#f2c14e", size: 150 },
    { f: 700, dur: 36, text: "K.O.!", color: "#c8392b", size: 180 }, // gone before the winner title (no overlap)
  ],
  shakes: [
    { f: 192, power: 2.5, flash: true },
    { f: 210, power: 3.5, dur: 14, flash: true },
    { f: 256, power: 1.2 },
    { f: 263, power: 1.2 },
    { f: 270, power: 2 },
    { f: 290, power: 1.5 },
    { f: 316, power: 4.5, dur: 18, flash: true },
    { f: 366, power: 3.5, dur: 14, flash: true },
    { f: 392, power: 2.5 },
    { f: 398, power: 1 },
    { f: 404, power: 1 },
    { f: 410, power: 1 },
    { f: 422, power: 4, dur: 14, flash: true },
    { f: 508, power: 4, dur: 14, flash: true },
    { f: 516, power: 1.5 },
    { f: 524, power: 1.5 },
    { f: 546, power: 4, dur: 16 },
    { f: 628, power: 6, dur: 22, flash: true },
    { f: 660, power: 1.2 },
    { f: 666, power: 1.2 },
    { f: 672, power: 2 },
    { f: 692, power: 5, dur: 22, flash: true },
    { f: 700, power: 2, flash: true },
    { f: 724, power: 2.5, dur: 14 },
    { f: 762, power: 1.2 },
    { f: 788, power: 2, dur: 12 },
    { f: 832, power: 2, dur: 12 },
  ],
  supers: [
    { f: 474, dur: 20, side: 0, name: "HÖHLEN-WUCHT" },
    { f: 586, dur: 22, side: 1, name: "RIESENTATZE" },
  ],
  auras: [
    { from: 448, to: 508, side: 0, color: "#ff7a2e" },
    { from: 566, to: 634, side: 1, color: "#ff4e6a" },
  ],
  paws: [{ f: 610, dur: 34, side: 1 }],
  shockwaves: [
    { f: 316, x: 82 },
    { f: 422, x: 48 },
    { f: 546, x: 150 },
    { f: 629, x: 64 },
  ],
  camera: [
    { f: 136, zoom: 1, x: 90, y: 165 },
    { f: 342, zoom: 1, x: 90, y: 165 },
    { f: 354, zoom: 1.14, x: 86, y: 150 },
    { f: 372, zoom: 1, x: 90, y: 165 },
    { f: 496, zoom: 1, x: 90, y: 165 },
    { f: 510, zoom: 1.2, x: 76, y: 172 },
    { f: 542, zoom: 1.08, x: 88, y: 168 },
    { f: 556, zoom: 1, x: 90, y: 165 },
    { f: 626, zoom: 1, x: 90, y: 165 },
    { f: 632, zoom: 1.22, x: 66, y: 172 },
    { f: 652, zoom: 1, x: 90, y: 165 },
    { f: 684, zoom: 1, x: 90, y: 165 },
    { f: 696, zoom: 1.35, x: 64, y: 172 },
    { f: 718, zoom: 1.15, x: 80, y: 168 },
    { f: 744, zoom: 1, x: 90, y: 165 },
    { f: 856, zoom: 1.12, x: 104, y: 168 }, // slow push-in on the winner
  ],
  frog: [
    { f: 136, x: 70, y: 150, pose: "idle", expr: "normal" },
    { f: 154, x: 70, y: 150, pose: "whistle" },
    { f: 174, x: 70, y: 150, pose: "point", expr: "happy" },
    { f: 180, x: 120, y: 150, pose: "cheer", expr: "happy", jump: 60 },
    { f: 192, x: 200, y: 150, pose: "cheer", expr: "happy" },
    { f: 744, x: 200, y: 159, pose: "cheer", expr: "happy", scale: 0.8 },
    { f: 762, x: 72, y: 159, pose: "whistle", expr: "normal", scale: 0.8, jump: 30 }, // hops over the grizzly
    { f: 780, x: 72, y: 159, pose: "point", expr: "happy", scale: 0.8 },
    { f: 800, x: 72, y: 159, pose: "cheer", expr: "happy", scale: 0.8 },
    { f: 812, x: 72, y: 159, pose: "cheer", expr: "happy", scale: 0.8, jump: 12 },
    { f: 824, x: 72, y: 159, pose: "cheer", expr: "happy", scale: 0.8, jump: 12 },
    { f: 836, x: 72, y: 159, pose: "cheer", expr: "happy", scale: 0.8, jump: 12 },
    { f: 848, x: 72, y: 159, pose: "cheer", expr: "happy", scale: 0.8, jump: 12 },
  ],
  winner: { f: 738, side: 1, text: "GRIZZLY GEWINNT!", note: "(wahrscheinlich – was meinst du?)" },
  dialog: dialog as DialogLine[],
  audio: { music: "arena/hoehlenbaer-grizzly/music.wav", sfx: "arena/hoehlenbaer-grizzly/sfx.wav", musicVolume: 0.34 },
};

// Nutzer-Wunsch: Stats länger lesbar → VS-Screen 2 s länger (alles ab Frame 136 rückt um 60 Frames).
export const hoehlenbaerGrizzly = shiftEp(base, 136, 60);
