// Pixel Battles #3 — Thermopylen, 480 v. Chr. 30 fps, 1045 frames ≈ 35 s.
// Board: Persians march in from the top, the narrow pass ("middle gate") between the mountain (left)
// and the sea (right), Greek phalanx holds it. Night: the Immortals take the mountain trail around.
// Greeks = red, Persians = purple. Numbers are estimates (sources disagree), HUD shows "ca.".
import { DialogLine, Episode2 } from "../types";
import dialog from "./thermopylen.dialog.json";

const CLIFF = [ { x: 40, y: 0 }, { x: 58, y: 120 }, { x: 92, y: 200 }, { x: 98, y: 240 }, { x: 92, y: 280 }, { x: 62, y: 340 }, { x: 42, y: 427 } ];
const COAST = [ { x: 205, y: 0 }, { x: 192, y: 120 }, { x: 160, y: 200 }, { x: 154, y: 240 }, { x: 160, y: 280 }, { x: 190, y: 340 }, { x: 205, y: 427 } ];
const TRAIL = [ { x: 40, y: 62 }, { x: 22, y: 160 }, { x: 18, y: 250 }, { x: 28, y: 330 }, { x: 80, y: 334 }, { x: 115, y: 304 } ];

export const thermopylen: Episode2 = {
  id: "thermopylen-v2",
  number: 3,
  title: "THERMOPYLEN",
  subtitle: "480 v. Chr.",
  hat: "greek",
  fps: 30,
  durationInFrames: 1045,
  hook: { text: "Wie hält man 150.000 Mann mit nur 7.000 auf?", to: 52, highlight: ["150.000", "7.000"] },
  titleCard: { from: 52, to: 82 },
  cover: { frame: 512, pose: "point" },
  outroFrom: 852,
  terrain: [
    { type: "flowers", n: 60 },
    { type: "road", points: [ { x: 124, y: 0 }, { x: 124, y: 150 }, { x: 126, y: 240 }, { x: 124, y: 340 }, { x: 122, y: 427 } ] },
    { type: "cliffs", side: "left", edge: CLIFF },
    { type: "coast", side: "right", edge: COAST },
    { type: "trail", points: TRAIL },
    { type: "wall", x1: 70, x2: 182, y: 322, gaps: [ 115, 125, 135 ] },
    { type: "rocks", x: 105, y: 160, n: 4, spread: 16 },
    { type: "rocks", x: 140, y: 380, n: 4, spread: 18 },
    { type: "trees", x: 100, y: 395, w: 40, h: 22 },
    { type: "camp", x: 110, y: 26, faction: "purple", tents: 5 },
    { type: "camp", x: 112, y: 360, faction: "red", tents: 3 },
    { type: "sign", x: 186, y: 262, text: "MEER", color: "#c9dbf0" },
  ],
  armies: [
    // the Persian host fills the plain in the north
    { id: "persia-main", style: "persia", cols: 12, rows: 4, facing: "down", banner: "purple",
      path: [ { f: 0, x: 122, y: 66 }, { f: 180, x: 122, y: 104 } ] },
    // wave 1: archers' cover, then the charge into the pass
    { id: "wave1", style: "persia", cols: 5, rows: 3, facing: "down", attackFrom: 232, to: 470,
      path: [ { f: 0, x: 124, y: 138 }, { f: 186, x: 124, y: 172 }, { f: 232, x: 125, y: 210 } ],
      losses: [ { f: 240, v: 0 }, { f: 460, v: 1 } ], flyChance: 0.6 },
    // wave 2: the Immortals try the front — and bounce
    { id: "wave2", style: "persia", cols: 5, rows: 3, facing: "down", banner: "purple", from: 440, to: 612, attackFrom: 470, attackTo: 555,
      path: [ { f: 440, x: 124, y: 126 }, { f: 470, x: 125, y: 210 }, { f: 555, x: 125, y: 210 }, { f: 610, x: 124, y: 132 } ],
      losses: [ { f: 470, v: 0 }, { f: 555, v: 0.5 } ], flyChance: 0.6 },
    // the Immortals take the mountain trail at night
    { id: "immortals", style: "persia", cols: 3, rows: 2, facing: "down", banner: "purple", from: 565, attackFrom: 715,
      path: [ { f: 565, x: 40, y: 66 }, { f: 600, x: 22, y: 160 }, { f: 630, x: 18, y: 250 }, { f: 660, x: 28, y: 328 }, { f: 690, x: 80, y: 330 }, { f: 715, x: 120, y: 298 } ] },
    // wave 3: the last frontal attack
    { id: "wave3", style: "persia", cols: 5, rows: 3, facing: "down", from: 690, attackFrom: 725,
      path: [ { f: 690, x: 124, y: 124 }, { f: 725, x: 125, y: 210 } ] },
    // Greeks: Spartans in front, allies behind; most allies leave on the last day
    { id: "sparta", style: "greek", cols: 5, rows: 2, facing: "up", banner: "red", attackFrom: 232,
      path: [ { f: 0, x: 125, y: 282 }, { f: 180, x: 125, y: 234 } ],
      losses: [ { f: 730, v: 0 }, { f: 930, v: 1 } ], flyChance: 0.3 },
    { id: "allies-stay", style: "greek", cols: 5, rows: 1, facing: "up",
      path: [ { f: 0, x: 125, y: 300 }, { f: 180, x: 125, y: 252 }, { f: 700, x: 125, y: 252 }, { f: 720, x: 125, y: 258 } ],
      losses: [ { f: 720, v: 0 }, { f: 900, v: 1 } ], flyChance: 0.3 },
    { id: "allies-go", style: "greek", cols: 5, rows: 2, facing: "up", to: 745,
      path: [ { f: 0, x: 125, y: 314 }, { f: 180, x: 125, y: 268 }, { f: 655, x: 125, y: 268 }, { f: 745, x: 125, y: 380 } ] },
  ],
  arrows: [
    { faction: "purple", points: [ { x: 125, y: 150 }, { x: 125, y: 200 } ], from: 184, draw: 18, to: 272 },
    { faction: "purple", points: [ { x: 42, y: 74 }, { x: 22, y: 170 }, { x: 22, y: 280 }, { x: 60, y: 332 }, { x: 108, y: 312 } ], from: 566, draw: 40, to: 700 },
    { faction: "red", points: [ { x: 150, y: 286 }, { x: 150, y: 350 } ], from: 660, draw: 16, to: 745 },
  ],
  volleys: [
    // "arrows darken the sky"
    { from: 186, to: 230, x1: 125, y1: 120, x2: 125, y2: 240, w: 46, every: 2, faction: "purple" },
    { from: 470, to: 520, x1: 125, y1: 120, x2: 125, y2: 236, w: 40, every: 4, faction: "purple" },
    { from: 700, to: 748, x1: 125, y1: 120, x2: 125, y2: 240, w: 40, every: 3, faction: "purple" },
  ],
  clashes: [
    { from: 232, to: 470, x1: 104, x2: 146, y: 224 },
    { from: 470, to: 555, x1: 104, x2: 146, y: 224 },
    { from: 725, to: 852, x1: 104, x2: 146, y: 224 },
    { from: 715, to: 852, x1: 106, x2: 144, y: 280, spread: 10 },
  ],
  shakes: [
    { f: 233, power: 4, dur: 10 },
    { f: 478, power: 4, dur: 10 },
    { f: 502, power: 3, dur: 8 },
    { f: 717, power: 6, dur: 16, flash: true },
    { f: 730, power: 4, dur: 10 },
  ],
  pops: [
    { f: 234, text: "BUMM!", x: 125, y: 204, faction: "purple" },
    { f: 400, text: "ZACK!", x: 125, y: 200, faction: "red" },
    { f: 500, text: "HÄLT!", x: 125, y: 196, faction: "red", dur: 30 },
    { f: 718, text: "UMZINGELT!", x: 125, y: 176, faction: "purple", dur: 34 },
  ],
  night: [ { f: 0, v: 0 }, { f: 560, v: 0 }, { f: 592, v: 1 }, { f: 648, v: 1 }, { f: 690, v: 0 } ],
  phases: [
    { from: 85, label: "1 · AUFSTELLUNG" },
    { from: 180, label: "2 · DER ENGPASS" },
    { from: 372, label: "3 · DIE PHALANX" },
    { from: 560, label: "4 · DER VERRAT" },
    { from: 655, label: "5 · DER LETZTE KAMPF" },
    { from: 852, label: "SIEG FÜR PERSIEN" },
  ],
  camera: [
    { f: 0, zoom: 0.9, x: 122, y: 232, tilt: 38 },
    { f: 52, zoom: 0.95, x: 122, y: 232, tilt: 34 },
    { f: 82, zoom: 1.15, x: 122, y: 238, tilt: 0 },
    { f: 560, zoom: 1.15, x: 122, y: 238, tilt: 0 },
    { f: 600, zoom: 1.0, x: 118, y: 250, tilt: 0 },
    { f: 700, zoom: 1.0, x: 118, y: 250, tilt: 0 },
    { f: 730, zoom: 1.2, x: 124, y: 244, tilt: 0 },
    { f: 852, zoom: 1.15, x: 122, y: 240, tilt: 0 },
    { f: 950, zoom: 1.2, x: 118, y: 244, tilt: 0 },
  ],
  sides: [
    { name: "GRIECHEN", faction: "red", count: 7000, approx: true, losses: [ { f: 730, v: 0 }, { f: 930, v: 4000 } ] },
    { name: "PERSER", faction: "purple", count: 150000, approx: true, losses: [ { f: 240, v: 0 }, { f: 555, v: 12000 }, { f: 730, v: 12000 }, { f: 930, v: 20000 } ] },
  ],
  fips: [
    { f: 76, x: 60, y: 288, pose: "idle" },
    { f: 85, x: 60, y: 288, pose: "point" },
    { f: 372, x: 60, y: 288, pose: "point" },
    { f: 466, x: 60, y: 288, pose: "cheer", jump: 18 },
    { f: 560, x: 62, y: 292, pose: "shock", expr: "shock", jump: 14 },
    { f: 655, x: 60, y: 288, pose: "point" },
    { f: 852, x: 60, y: 288, pose: "think" },
    { f: 950, x: 60, y: 288, pose: "idle" },
  ],
  dialog: dialog as DialogLine[],
  duels: [
    {
      from: 272, dur: 100, bg: "day", title: "DIE WAND HÄLT!",
      left: { style: "greek", name: "SPARTANER",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 12, x: 14, pose: "idle" }, { f: 22, x: 20, pose: "block" }, { f: 30, x: 20, pose: "idle" }, { f: 42, x: 22, pose: "attack" }, { f: 48, x: 22, pose: "idle" }, { f: 64, x: 24, pose: "attack" }, { f: 72, x: 24, pose: "idle" } ],
        hp: [ { f: 0, v: 1 }, { f: 22, v: 0.9 } ] },
      right: { style: "persia", name: "PERSER", flyAt: 66,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 12, x: 50, pose: "idle" }, { f: 22, x: 44, pose: "attack" }, { f: 30, x: 46, pose: "idle" }, { f: 42, x: 47, pose: "hit" }, { f: 48, x: 49, pose: "idle" }, { f: 64, x: 50, pose: "hit" } ],
        hp: [ { f: 0, v: 1 }, { f: 42, v: 0.5 }, { f: 64, v: 0 } ] },
      hits: [ { f: 22, x: 63, y: 134 }, { f: 42, x: 67, y: 134 }, { f: 64, x: 69, y: 134, big: true } ],
      pops: [ { f: 66, text: "K.O.!", x: 70, y: 98 } ],
    },
    {
      from: 750, dur: 102, bg: "dusk", title: "UMZINGELT!",
      left: { style: "persia", name: "UNSTERBLICHER",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 12, x: 14, pose: "idle" }, { f: 24, x: 20, pose: "attack" }, { f: 30, x: 20, pose: "idle" }, { f: 44, x: 21, pose: "hit" }, { f: 50, x: 20, pose: "idle" }, { f: 66, x: 24, pose: "attack" }, { f: 74, x: 24, pose: "idle" } ],
        hp: [ { f: 0, v: 1 }, { f: 44, v: 0.7 } ] },
      right: { style: "greek", name: "SPARTANER", flyAt: 68,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 12, x: 50, pose: "idle" }, { f: 24, x: 44, pose: "block" }, { f: 30, x: 46, pose: "idle" }, { f: 44, x: 44, pose: "attack" }, { f: 50, x: 47, pose: "idle" }, { f: 66, x: 50, pose: "hit" } ],
        hp: [ { f: 0, v: 0.5 }, { f: 24, v: 0.4 }, { f: 66, v: 0 } ] },
      hits: [ { f: 24, x: 65, y: 134 }, { f: 44, x: 63, y: 134 }, { f: 66, x: 69, y: 134, big: true } ],
      pops: [ { f: 68, text: "K.O.!", x: 70, y: 98 } ],
    },
  ],
  audio: { music: "episodes/thermopylen-v2/music.wav", sfx: "episodes/thermopylen-v2/sfx.wav", musicVolume: 0.32 },
};
