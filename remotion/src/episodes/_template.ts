// TEMPLATE — copy to <id>.ts, fill in, then register in ./index.ts.
// Board space: 270 x 480 board px. Wooden frame = 8 px. Usable field ≈ x 10..260, y 10..470.
// Put the action roughly in y 120..300 so it sits between the HUD (top) and captions (bottom).
// 30 fps: 1 s = 30 frames. Target 25–45 s total.
import { CaptionSeg, Episode } from "./types";
// import captions from "./<id>.captions.json";   // created by tools/voice.py

export const template: Episode = {
  id: "template",
  title: "SCHLACHT",
  subtitle: "Jahr",
  fps: 30,
  durationInFrames: 900,
  hook: { text: "Hook-Satz in max. 8 Wörtern", to: 90 },
  terrain: [
    // { type: "river", x: 238, amp: 8, width: 14 },
    // { type: "sea", edge: "bottom", size: 120 },
    // { type: "hill", x: 60, y: 80, r: 18 },
    // { type: "forest", x: 20, y: 300, w: 60, h: 50 },
    // { type: "road", points: [{x:10,y:200},{x:260,y:220}] },
    // { type: "wall", points: [{x:40,y:100},{x:230,y:100}] },
    // { type: "camp", x: 110, y: 40, faction: "red" },
  ],
  armies: [
    { id: "a", faction: "red", label: "SEITE A", cols: 16, rows: 6, facing: 1,
      path: [ { f: 0, x: 135, y: 140 }, { f: 300, x: 135, y: 190 } ],
      losses: [ { f: 400, v: 0 }, { f: 800, v: 0.5 } ] },
    { id: "b", faction: "blue", label: "SEITE B", cols: 16, rows: 6,
      path: [ { f: 0, x: 135, y: 280 }, { f: 300, x: 135, y: 230 } ] },
    // kind: "cavalry" | "archer" | "ship"; bend: [{f, v}] for crescents; from/to for (dis)appearing units
  ],
  arrows: [ { faction: "red", points: [ { x: 135, y: 150 }, { x: 135, y: 205 } ], from: 120, draw: 20, to: 300 } ],
  clashes: [ { from: 300, to: 800, x1: 100, x2: 170, y: 210 } ],
  // Game-feel (see style bible "Effekte"): 3–6 shakes, exactly 1 flash, 2–4 pops
  shakes: [ { f: 300, power: 3, dur: 10 }, { f: 600, power: 7, dur: 18, flash: true } ],
  pops: [ { f: 302, text: "BUMM!", x: 135, y: 205, faction: "red" } ],
  phases: [ { from: 90, label: "1 · AUFSTELLUNG" } ],
  captions: [ { from: 95, to: 300, text: "Platzhalter bis voice.py läuft." } ] as CaptionSeg[],
  camera: [
    { f: 0, zoom: 1.12, x: 135, y: 205, tilt: 32 },
    { f: 45, zoom: 1.0, x: 135, y: 222, tilt: 0 },
  ],
  sides: [
    { name: "SEITE A", faction: "red", count: 10000, losses: [ { f: 400, v: 0 }, { f: 800, v: 4000 } ] },
    { name: "SEITE B", faction: "blue", count: 8000 },
  ],
  outro: { from: 820, text: "KURZES FAZIT" },
  // audio: { voice: "episodes/<id>/voice.wav", music: "episodes/<id>/music.wav", sfx: "episodes/<id>/sfx.wav" },
};
