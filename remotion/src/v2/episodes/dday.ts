// Pixel Battles #2 — D-Day, Normandie 1944 (v2 system with Feldmarschall Fips). 30 fps.
// Frames below are the 33-s BASE timeline; RETIME stretches the board phases ×1.4 (→ 1268 frames ≈ 42 s, more reading time)
// while hook, title card and duels keep their pace. Audio cues use the same anchors (tools/episode_audio.py --remap).
// World 240 x 427 board px. Top: England strip (y 0–40), Channel (40–172), beach (172–204), German line (~212–236), Normandy inland.
// Allies come from the top (US = green, UK/Canada = blue), Wehrmacht = grey (no insignia, no flags with symbols).
// Beaches west → east = left → right: Utah 26, Omaha 74, Gold 122, Juno 170, Sword 216.
import { Army2, DialogLine, Episode2 } from "../types";
import { Anchors, retime } from "../retime";
import dialog from "./dday.dialog.json";

const BEACH = [
  { id: "utah", x: 26, style: "us" },
  { id: "omaha", x: 74, style: "us" },
  { id: "gold", x: 122, style: "uk" },
  { id: "juno", x: 170, style: "uk" },
  { id: "sword", x: 216, style: "uk" },
];
const LAND = 392; // boats hit the beach

const boats: Army2[] = BEACH.map((b, i) => ({
  id: `boat-${b.id}`, style: b.style, kind: "boat", cols: 2, rows: 1, spacing: [16, 0], facing: "down", openAt: LAND,
  path: [ { f: 0, x: b.x, y: 66 + (i % 2) * 8 }, { f: LAND, x: b.x, y: 160 } ],
}));

const troops: Army2[] = BEACH.map((b) => {
  const omaha = b.id === "omaha";
  return {
    id: `troops-${b.id}`, style: b.style, cols: 4, rows: 2, facing: "down", from: LAND, attackFrom: LAND + 8, flyChance: 0.6,
    path: [ { f: LAND, x: b.x, y: 176 }, { f: 470, x: b.x, y: omaha ? 186 : 190 }, { f: 790, x: b.x, y: omaha ? 188 : 192 }, { f: 868, x: b.x, y: 222 } ],
    losses: omaha ? [ { f: 402, v: 0 }, { f: 486, v: 0.3 } ] : [ { f: 402, v: 0 }, { f: 480, v: 0.06 } ],
  };
});

export const DDAY_RETIME: Anchors = [[0, 0], [88, 88], [288, 368], [388, 468], [488, 608], [588, 708], [988, 1268]];

const base: Episode2 = {
  id: "dday-v2",
  number: 2,
  title: "D-DAY",
  subtitle: "6. Juni 1944",
  hat: "brodie",
  fps: 30,
  durationInFrames: 988,
  hook: { text: "Der größte Bluff des D-Day?", to: 54 },
  titleCard: { from: 54, to: 84 },
  outroFrom: 788,
  terrain: [
    { type: "sea", y0: 40, y1: 172, beach: 32 },
    { type: "obstacles", y: 177, h: 8, n: 26 },
    // Normandy hinterland: hedgerows (bocage), road, a hill
    { type: "trees", x: 4, y: 300, w: 40, h: 36, density: 0.9 },
    { type: "trees", x: 100, y: 292, w: 46, h: 20, density: 0.9 },
    { type: "trees", x: 10, y: 380, w: 70, h: 40 },
    { type: "trees", x: 200, y: 395, w: 36, h: 26 },
    { type: "road", points: [{ x: 0, y: 346 }, { x: 90, y: 340 }, { x: 160, y: 350 }, { x: 240, y: 344 }] },
    { type: "hill", x: 70, y: 262, rx: 22, ry: 9 },
    { type: "rocks", x: 128, y: 252, n: 5, spread: 18 },
    // England (top strip)
    { type: "camp", x: 34, y: 10, faction: "blue", tents: 3 },
    { type: "sign", x: 96, y: 18, text: "ENGLAND" },
    // German bunkers along the bluff
    { type: "bunker", x: 26, y: 212, fireFrom: 396, fireTo: 470, destroyedAt: 800 },
    { type: "bunker", x: 74, y: 212, fireFrom: 396, fireTo: 488, destroyedAt: 806 },
    { type: "bunker", x: 122, y: 212, destroyedAt: 241 },
    { type: "bunker", x: 170, y: 212, fireFrom: 400, fireTo: 460, destroyedAt: 812 },
    { type: "bunker", x: 216, y: 212, fireFrom: 404, fireTo: 456, destroyedAt: 796 },
    // beach names pop up during the first line
    { type: "sign", x: 26, y: 198, text: "UTAH", color: "green", from: 96 },
    { type: "sign", x: 74, y: 198, text: "OMAHA", color: "green", from: 104 },
    { type: "sign", x: 122, y: 198, text: "GOLD", color: "blue", from: 112 },
    { type: "sign", x: 170, y: 198, text: "JUNO", color: "blue", from: 120 },
    { type: "sign", x: 216, y: 198, text: "SWORD", color: "blue", from: 128 },
    // where the Germans expect the attack
    { type: "sign", x: 212, y: 330, text: "CALAIS", arrow: 1, color: "grey" },
  ],
  armies: [
    { id: "ships", style: "navy", kind: "ship", cols: 3, rows: 1, spacing: [78, 0], facing: "down", attackFrom: 196, attackTo: 290,
      path: [ { f: 0, x: 116, y: 50 }, { f: 988, x: 124, y: 50 } ] },
    ...boats,
    ...troops,
    // Wehrmacht line on the bluff (leaves the right edge free for Fips)
    { id: "wehr", style: "wehr", cols: 15, rows: 2, spacing: [11, 9], facing: "up", attackFrom: 396, flyChance: 0.55,
      path: [ { f: 0, x: 96, y: 232 }, { f: 790, x: 96, y: 232 }, { f: 880, x: 96, y: 250 } ],
      losses: [ { f: 236, v: 0 }, { f: 300, v: 0.06 }, { f: 388, v: 0.12 }, { f: 790, v: 0.14 }, { f: 880, v: 0.72 } ] },
    // paratroopers behind the coast
    { id: "para-us", style: "us", cols: 4, rows: 2, spacing: [13, 11], facing: "up", from: 196, chute: 262, attackFrom: 268, flyChance: 0.6,
      path: [ { f: 196, x: 46, y: 276 }, { f: 262, x: 46, y: 276 } ], losses: [ { f: 300, v: 0 }, { f: 380, v: 0.1 } ] },
    { id: "para-uk", style: "uk", cols: 4, rows: 2, spacing: [13, 11], facing: "up", from: 202, chute: 268, attackFrom: 274,
      path: [ { f: 202, x: 144, y: 278 }, { f: 268, x: 144, y: 278 } ] },
    // Panzer reserve waiting for Calais
    { id: "panzer", style: "wehr", kind: "tank", cols: 2, rows: 2, spacing: [24, 18], facing: "up", dir: 1,
      path: [ { f: 0, x: 176, y: 372 } ] },
    // Operation Fortitude: inflatable dummy tanks in England
    { id: "dummies", style: "dummy", kind: "tank", cols: 4, rows: 1, spacing: [22, 0], facing: "up", dir: 1, pop: 598,
      path: [ { f: 0, x: 172, y: 22 } ] },
  ],
  planes: [ { from: 186, dur: 86, y: 262, dir: 1, n: 4 } ],
  arrows: [
    { faction: "green", points: [ { x: 74, y: 96 }, { x: 74, y: 150 } ], from: 100, draw: 22, to: 186 },
    { faction: "blue", points: [ { x: 170, y: 96 }, { x: 170, y: 150 } ], from: 108, draw: 22, to: 186 },
    { faction: "green", points: [ { x: 20, y: 200 }, { x: 34, y: 262 } ], from: 214, draw: 22, to: 286 },
    // the fake invasion plan: from the dummy army to Calais
    { faction: "blue", points: [ { x: 208, y: 34 }, { x: 232, y: 110 }, { x: 232, y: 290 }, { x: 222, y: 318 } ], from: 618, draw: 80, to: 786 },
    { faction: "green", points: [ { x: 74, y: 196 }, { x: 74, y: 228 } ], from: 792, draw: 18, to: 880 },
    { faction: "blue", points: [ { x: 122, y: 198 }, { x: 122, y: 230 } ], from: 796, draw: 18, to: 880 },
    { faction: "blue", points: [ { x: 216, y: 198 }, { x: 216, y: 230 } ], from: 800, draw: 18, to: 880 },
  ],
  volleys: [
    // naval bombardment
    { from: 196, to: 286, x1: 120, y1: 54, x2: 110, y2: 214, w: 200, every: 9, kind: "shell" },
    { from: 217, to: 217, x1: 120, y1: 54, x2: 122, y2: 212, w: 0, kind: "shell" },
    // German artillery answering into the surf (water geysers between the boats)
    { from: 300, to: 470, x1: 120, y1: 300, x2: 120, y2: 140, w: 220, every: 11, kind: "shell" },
    // paratroopers vs the rear of the line
    { from: 272, to: 384, x1: 46, y1: 266, x2: 46, y2: 240, w: 40, every: 4, kind: "tracer" },
    // Omaha: machine guns from the bluff
    { from: 396, to: 488, x1: 74, y1: 208, x2: 74, y2: 184, w: 34, every: 2, kind: "tracer" },
    { from: 400, to: 470, x1: 26, y1: 208, x2: 26, y2: 186, w: 26, every: 4, kind: "tracer" },
    { from: 404, to: 470, x1: 120, y1: 186, x2: 110, y2: 230, w: 60, every: 4, kind: "tracer" },
    // the breakout
    { from: 786, to: 850, x1: 120, y1: 54, x2: 100, y2: 236, w: 170, every: 6, kind: "shell" },
    { from: 796, to: 870, x1: 110, y1: 194, x2: 100, y2: 234, w: 170, every: 2, kind: "tracer" },
  ],
  clashes: [
    { from: 272, to: 388, x1: 26, x2: 70, y: 252, spread: 8 },
    { from: 400, to: 488, x1: 60, x2: 88, y: 200 },
    { from: 790, to: 888, x1: 20, x2: 188, y: 226 },
  ],
  shakes: [
    { f: 241, power: 5, dur: 12 },
    { f: 268, power: 2, dur: 8 },
    { f: 400, power: 3, dur: 10 },
    { f: 800, power: 6, dur: 16, flash: true },
    { f: 822, power: 3, dur: 10 },
  ],
  pops: [
    { f: 241, text: "BUMM!", x: 122, y: 196, faction: "blue" },
    { f: 268, text: "ZACK!", x: 46, y: 258, faction: "green" },
    { f: 402, text: "RATATAT!", x: 74, y: 172, faction: "grey" },
    { f: 616, text: "GUMMI!", x: 172, y: 4, faction: "blue", dur: 34 },
    { f: 712, text: "ZZZ…", x: 176, y: 352, faction: "grey", dur: 40 },
    { f: 802, text: "DURCHBRUCH!", x: 120, y: 202, faction: "blue", dur: 34 },
  ],
  phases: [
    { from: 88, label: "1 · ÜBERFAHRT" },
    { from: 188, label: "2 · LUFTLANDUNG" },
    { from: 388, label: "3 · OMAHA BEACH" },
    { from: 588, label: "4 · DER BLUFF" },
    { from: 688, label: "5 · CALAIS?" },
    { from: 788, label: "BRÜCKENKOPF STEHT" },
  ],
  camera: [
    { f: 0, zoom: 0.9, x: 120, y: 200, tilt: 38 },
    { f: 54, zoom: 0.95, x: 120, y: 200, tilt: 34 },
    { f: 84, zoom: 1.15, x: 120, y: 195, tilt: 0 },
    { f: 188, zoom: 1.15, x: 120, y: 195, tilt: 0 },
    { f: 226, zoom: 1.15, x: 120, y: 212, tilt: 0 },
    { f: 288, zoom: 1.15, x: 120, y: 212, tilt: 0 },
    { f: 388, zoom: 1.25, x: 120, y: 196, tilt: 0 },
    { f: 488, zoom: 1.25, x: 120, y: 196, tilt: 0 },
    { f: 588, zoom: 1.15, x: 128, y: 88, tilt: 0 },
    { f: 668, zoom: 1.15, x: 128, y: 88, tilt: 0 },
    { f: 712, zoom: 1.15, x: 140, y: 334, tilt: 0 },
    { f: 772, zoom: 1.15, x: 140, y: 334, tilt: 0 },
    { f: 808, zoom: 1.15, x: 120, y: 205, tilt: 0 },
    { f: 888, zoom: 1.15, x: 120, y: 205, tilt: 0 },
    { f: 988, zoom: 1.2, x: 124, y: 208, tilt: 0 },
  ],
  sides: [
    { name: "ALLIIERTE", faction: "blue", count: 156000, losses: [ { f: 402, v: 0 }, { f: 888, v: 10000 } ] },
    { name: "DEUTSCHE", faction: "grey", count: 50000, losses: [ { f: 236, v: 0 }, { f: 888, v: 6000 } ] },
  ],
  fips: [
    { f: 80, x: 200, y: 262, pose: "idle", flip: true },
    { f: 88, x: 200, y: 262, pose: "point", flip: true },
    { f: 188, x: 200, y: 262, pose: "point", flip: true },
    { f: 388, x: 200, y: 258, pose: "shock", expr: "shock", jump: 18 },
    { f: 588, x: 58, y: 38, pose: "point" },
    { f: 688, x: 116, y: 380, pose: "point" },
    { f: 788, x: 200, y: 268, pose: "cheer", jump: 22 },
    { f: 888, x: 200, y: 268, pose: "idle", flip: true },
  ],
  dialog: dialog as DialogLine[],
  duels: [
    {
      from: 288, dur: 100, bg: "night", title: "NACHTS HINTER DER KÜSTE!",
      left: { style: "us", name: "FALLSCHIRMJÄGER",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 12, x: 14, pose: "idle" }, { f: 22, x: 20, pose: "attack" }, { f: 28, x: 20, pose: "idle" }, { f: 42, x: 22, pose: "attack" }, { f: 48, x: 22, pose: "idle" }, { f: 64, x: 26, pose: "attack" }, { f: 72, x: 26, pose: "idle" } ],
        hp: [ { f: 0, v: 1 }, { f: 32, v: 1 }, { f: 34, v: 0.8 } ] },
      right: { style: "wehr", name: "WACHPOSTEN", flyAt: 66,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 12, x: 50, pose: "idle" }, { f: 22, x: 45, pose: "hit" }, { f: 28, x: 46, pose: "idle" }, { f: 32, x: 44, pose: "attack" }, { f: 38, x: 46, pose: "idle" }, { f: 42, x: 47, pose: "hit" }, { f: 48, x: 49, pose: "idle" }, { f: 64, x: 50, pose: "hit" } ],
        hp: [ { f: 0, v: 1 }, { f: 22, v: 0.65 }, { f: 42, v: 0.3 }, { f: 64, v: 0 } ] },
      hits: [ { f: 22, x: 65, y: 136 }, { f: 34, x: 52, y: 136 }, { f: 42, x: 67, y: 136 }, { f: 64, x: 70, y: 136, big: true } ],
      pops: [ { f: 66, text: "K.O.!", x: 70, y: 98 } ],
    },
    {
      from: 488, dur: 100, bg: "beach", title: "DURCH AM STRAND!",
      left: { style: "us", name: "GI",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 10, x: 10, pose: "block" }, { f: 22, x: 14, pose: "idle" }, { f: 30, x: 20, pose: "attack" }, { f: 36, x: 20, pose: "idle" }, { f: 48, x: 22, pose: "attack" }, { f: 54, x: 22, pose: "idle" }, { f: 66, x: 25, pose: "attack" }, { f: 74, x: 25, pose: "idle" } ],
        hp: [ { f: 0, v: 0.7 }, { f: 12, v: 0.7 }, { f: 14, v: 0.55 } ] },
      right: { style: "wehr", name: "MG-SCHÜTZE", flyAt: 68,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 8, x: 52, pose: "attack" }, { f: 16, x: 50, pose: "idle" }, { f: 30, x: 44, pose: "hit" }, { f: 36, x: 46, pose: "idle" }, { f: 48, x: 47, pose: "hit" }, { f: 54, x: 49, pose: "idle" }, { f: 66, x: 50, pose: "hit" } ],
        hp: [ { f: 0, v: 1 }, { f: 30, v: 0.6 }, { f: 48, v: 0.3 }, { f: 66, v: 0 } ] },
      hits: [ { f: 12, x: 46, y: 136 }, { f: 30, x: 65, y: 136 }, { f: 48, x: 67, y: 136 }, { f: 66, x: 70, y: 136, big: true } ],
      pops: [ { f: 68, text: "K.O.!", x: 70, y: 98 } ],
    },
  ],
  audio: { music: "episodes/dday-v2/music.wav", sfx: "episodes/dday-v2/sfx.wav", musicVolume: 0.32 },
};

export const dday: Episode2 = retime(base, DDAY_RETIME);
