// Pixel Battles #5 — Die Cu-Chi-Tunnel (Vietnamkrieg, Operation Cedar Falls, Januar 1967). 30 fps, 1020 frames = 34 s.
// Mostly cross-section scenes ("ant farm"): the jungle surface on top, the tunnel town underground.
// US + South Vietnamese troops = olive ("usv", HUD green), Viet Cong = dark ("vc", HUD grey, count hidden "???").
// No gore, no traps shown, neither side glorified. Numbers are estimates ("ca.").
import { DialogLine, Episode2, SectionSpec, SecFigure } from "../types";
import dialog from "./cuchi.dialog.json";

const G = 110; // ground line in the cross-section
const L1 = 152; // feet on level 1 (y 150 tunnel / room floors)
const L2 = 202;
const L3 = 254;

const base: Omit<SectionSpec, "from" | "to" | "figures"> = {
  ground: G,
  tunnels: [
    { x1: 60, y1: G, x2: 60, y2: 150 }, // trapdoor shaft
    { x1: 16, y1: 150, x2: 224, y2: 150 }, // level 1
    { x1: 86, y1: 150, x2: 86, y2: 200 },
    { x1: 16, y1: 200, x2: 222, y2: 200 }, // level 2
    { x1: 212, y1: 200, x2: 212, y2: 252 },
    { x1: 50, y1: 252, x2: 218, y2: 252 }, // level 3
  ],
  rooms: [
    { x: 96, y: 137, w: 46, h: 18, label: "SCHLAFRAUM", kind: "sleep" },
    { x: 176, y: 139, w: 36, h: 16, label: "LAGER", kind: "store" },
    { x: 26, y: 187, w: 40, h: 18, label: "KÜCHE", kind: "kitchen" },
    { x: 148, y: 187, w: 52, h: 18, label: "BESPRECHUNG", kind: "meet" },
    { x: 92, y: 239, w: 50, h: 18, label: "LAZARETT", kind: "aid" },
  ],
  entrances: [ { x: 60, kind: "trapdoor" }, { x: 130, kind: "mound" } ],
  duct: [ { x: 46, y: 189 }, { x: 46, y: 172 }, { x: 226, y: 172 }, { x: 226, y: G } ],
  water: { x: 160, y: 251, w: 14, h: 4 },
  trees: [ 8, 30, 76, 104, 150, 176 ],
};

// people living underground (static or pacing in their rooms)
const town: SecFigure[] = [
  { id: "sl1", side: "vc", path: [ { f: 0, x: 110, y: L1 } ], face: 1 },
  { id: "sl2", side: "vc", path: [ { f: 0, x: 128, y: L1 } ], face: -1 },
  { id: "ki1", side: "vc", path: [ { f: 0, x: 40, y: L2 }, { f: 1020, x: 40, y: L2 } ], face: 1 },
  { id: "me1", side: "vc", path: [ { f: 0, x: 162, y: L2 } ], face: 1 },
  { id: "me2", side: "vc", path: [ { f: 0, x: 186, y: L2 } ], face: -1 },
  { id: "st1", side: "vc", carry: true, path: [ { f: 0, x: 200, y: 153 } ], face: -1 },
  { id: "ai1", side: "vc", path: [ { f: 0, x: 128, y: L3 } ], face: -1 },
];
// a messenger crawling along level 2 (loops a few times over the whole episode)
const crawler = (from: number, to: number, id: string): SecFigure => ({ id, side: "vc", crawl: true, from, to, path: [ { f: from, x: 72, y: L2 }, { f: to, x: 142, y: L2 } ] });
// US patrol walking across the surface (feet on the grass line)
const patrol = (from: number, to: number, x1: number, x2: number, n: number, tag: string): SecFigure[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${tag}${i}`, side: "us" as const, from, to, path: [ { f: from, x: x1 + i * 13, y: G - 2 }, { f: to, x: x2 + i * 13, y: G - 2 } ] }));

export const cuchi: Episode2 = {
  id: "cuchi-v2",
  number: 5,
  title: "CU CHI",
  subtitle: "Vietnam 1967",
  hat: "none",
  fps: 30,
  durationInFrames: 1020,
  hook: { text: "Wie versteckt man eine ganze Armee unter der Erde?", to: 52, highlight: ["unter der Erde"], prop: "scene" },
  titleCard: { from: 52, to: 82 },
  cover: { frame: 440, pose: "point" },
  outroFrom: 852,
  sections: [
    // S0 hook + title: soldiers above, a whole town below
    { ...base, from: 0, to: 82, labelsFrom: -30, dark: [ { f: 0, v: 0.25 } ],
      figures: [ ...town, crawler(0, 82, "cr0"), ...patrol(0, 82, 150, 120, 3, "h") ],
      camera: [ { f: 0, zoom: 1.15, x: 120, y: 176 }, { f: 52, zoom: 1.15, x: 120, y: 176 }, { f: 82, zoom: 1.15, x: 120, y: 200 } ] },
    // S1 the soldiers walk right over the hidden entrance, bombs fall: nobody there
    { ...base, from: 186, to: 272, dark: [ { f: 186, v: 0.45 } ],
      figures: [ ...town, crawler(186, 272, "cr1"), ...patrol(186, 272, 250, 20, 4, "p") ],
      blasts: [ { f: 232, x: 120, y: G, size: 1.2 }, { f: 244, x: 40, y: G } ],
      pops: [ { f: 233, text: "BUMM!", x: 120, y: 86, faction: "green" } ],
      helis: [ { from: 190, dur: 80, y: 40, dir: -1 } ],
      camera: [ { f: 186, zoom: 1.25, x: 120, y: 190 }, { f: 272, zoom: 1.15, x: 120, y: 200 } ] },
    // S2 the tunnel town: labels pop, kitchen smoke leaves far away
    { ...base, from: 372, to: 560, labelsFrom: 384, smoke: 466, dark: [ { f: 372, v: 0.3 } ],
      figures: [ ...town, crawler(372, 470, "cr2"), crawler(470, 560, "cr3"), ...patrol(492, 560, 250, 150, 3, "q") ],
      pops: [ { f: 470, text: "RAUCH", x: 46, y: 176 }, { f: 520, text: "NICHTS ZU SEHEN!", x: 168, y: 78, faction: "green", dur: 34 } ],
      camera: [ { f: 372, zoom: 1.15, x: 120, y: 200 }, { f: 452, zoom: 1.15, x: 120, y: 200 }, { f: 474, zoom: 1.35, x: 112, y: 190 }, { f: 506, zoom: 1.35, x: 146, y: 172 }, { f: 560, zoom: 1.2, x: 120, y: 190 } ] },
    // S3 the tunnel rats: trapdoor found, a soldier climbs down and crawls in with a flashlight
    { ...base, from: 560, to: 750, entrances: [ { x: 60, kind: "trapdoor", openAt: 590 }, { x: 130, kind: "mound" } ],
      dark: [ { f: 560, v: 0.4 }, { f: 600, v: 0.62 } ],
      figures: [
        ...town.filter((t) => t.id !== "sl1" && t.id !== "sl2"),
        { id: "fl1", side: "vc", from: 560, path: [ { f: 560, x: 110, y: L1 }, { f: 650, x: 110, y: L1 }, { f: 664, x: 92, y: L1 }, { f: 672, x: 86, y: L1 }, { f: 700, x: 86, y: L2 }, { f: 750, x: 62, y: L2 } ] },
        { id: "fl2", side: "vc", from: 560, path: [ { f: 560, x: 128, y: L1 }, { f: 655, x: 128, y: L1 }, { f: 676, x: 92, y: L1 }, { f: 684, x: 86, y: L1 }, { f: 712, x: 86, y: L2 }, { f: 750, x: 70, y: L2 } ] },
        ...patrol(560, 590, 120, 66, 2, "t"),
        { id: "t2", side: "us", from: 560, path: [ { f: 560, x: 150, y: G - 2 }, { f: 590, x: 92, y: G - 2 } ] },
        { id: "rat", side: "us", light: true, from: 596, to: 618, path: [ { f: 596, x: 60, y: G - 2 }, { f: 618, x: 60, y: L1 } ] },
        { id: "rat2", side: "us", crawl: true, light: true, from: 618, face: 1, path: [ { f: 618, x: 62, y: L1 }, { f: 750, x: 142, y: L1 } ] },
      ],
      pops: [ { f: 590, text: "LUKE!", x: 60, y: 92, faction: "green" }, { f: 652, text: "DA KOMMT WER!", x: 112, y: 126, dur: 30 } ],
      camera: [ { f: 560, zoom: 1.15, x: 100, y: 170 }, { f: 620, zoom: 1.35, x: 96, y: 170 }, { f: 700, zoom: 1.35, x: 110, y: 180 }, { f: 750, zoom: 1.2, x: 110, y: 186 } ] },
    // S4 the outcome: jungle cleared and bombed, the tunnels underneath are still there
    { ...base, from: 852, to: 1020, trees: [ 30, 176 ], labelsFrom: 852, dark: [ { f: 852, v: 0.35 } ],
      figures: [ ...town, crawler(852, 940, "cr4"), crawler(940, 1020, "cr5") ],
      blasts: [ { f: 866, x: 90, y: G, size: 1.3 }, { f: 884, x: 180, y: G }, { f: 900, x: 30, y: G } ],
      helis: [ { from: 856, dur: 90, y: 36 } ],
      pops: [ { f: 920, text: "NOCH DA!", x: 120, y: 226, faction: "grey", dur: 40 } ],
      camera: [ { f: 852, zoom: 1.25, x: 120, y: 190 }, { f: 1000, zoom: 1.15, x: 120, y: 182 } ] },
  ],
  // board segment 82-186: top-down jungle sweep (Operation Cedar Falls)
  terrain: [
    { type: "flowers", n: 40 },
    { type: "river", x: 196, amp: 10, width: 14, freq: 2 },
    { type: "trees", x: 60, y: 90, w: 110, h: 70, density: 1.3 },
    { type: "trees", x: 150, y: 150, w: 70, h: 60, density: 1.2 },
    { type: "trees", x: 40, y: 300, w: 60, h: 80, density: 1.2 },
    { type: "trees", x: 200, y: 330, w: 50, h: 60 },
    { type: "trees", x: 110, y: 220, w: 40, h: 30 },
    { type: "road", points: [ { x: 120, y: 427 }, { x: 116, y: 330 }, { x: 128, y: 250 } ] },
  ],
  armies: [
    { id: "sweep", style: "usv", cols: 8, rows: 2, facing: "up", banner: "green", from: 0, to: 190,
      path: [ { f: 0, x: 124, y: 380 }, { f: 186, x: 124, y: 260 } ] },
    { id: "sweep2", style: "usv", cols: 6, rows: 2, facing: "up", from: 0, to: 190,
      path: [ { f: 0, x: 134, y: 430 }, { f: 186, x: 134, y: 320 } ] },
  ],
  flyovers: [
    { from: 84, dur: 70, x: 168, n: 2, heli: true },
    { from: 118, dur: 70, x: 70, n: 3, heli: true },
  ],
  arrows: [ { faction: "green", points: [ { x: 124, y: 290 }, { x: 124, y: 220 } ], from: 96, draw: 18, to: 186 } ],
  clashes: [],
  shakes: [
    { f: 233, power: 5, dur: 12, flash: true },
    { f: 245, power: 3, dur: 8 },
    { f: 591, power: 2, dur: 6 },
    { f: 867, power: 5, dur: 12 },
    { f: 885, power: 3, dur: 8 },
  ],
  pops: [ { f: 160, text: "WO SIND SIE?", x: 124, y: 220, faction: "green", dur: 26 } ],
  phases: [
    { from: 85, label: "1 · DIE SUCHE" },
    { from: 186, label: "2 · UNTER DER ERDE" },
    { from: 372, label: "3 · DIE TUNNELSTADT" },
    { from: 560, label: "4 · DIE TUNNELRATTEN" },
    { from: 852, label: "DIE TUNNEL BLEIBEN" },
  ],
  camera: [
    { f: 0, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 82, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 186, zoom: 1.3, x: 124, y: 250, tilt: 0 },
    { f: 1020, zoom: 1.3, x: 124, y: 250, tilt: 0 },
  ],
  sides: [
    { name: "USA + SÜD", faction: "green", count: 30000, approx: true },
    { name: "VIETCONG", faction: "grey", count: 1, hidden: true },
  ],
  fips: [
    { f: 76, x: 196, y: 108, pose: "idle" },
    { f: 82, x: 36, y: 268, pose: "idle" },
    { f: 85, x: 36, y: 268, pose: "point" },
    { f: 150, x: 36, y: 268, pose: "shock", expr: "shock", jump: 10 },
    { f: 186, x: 196, y: 108, pose: "point" },
    { f: 372, x: 196, y: 108, pose: "point" },
    { f: 466, x: 196, y: 108, pose: "think" },
    { f: 560, x: 196, y: 108, pose: "point" },
    { f: 655, x: 150, y: 108, pose: "shock", expr: "shock", jump: 12 },
    { f: 852, x: 196, y: 108, pose: "point" },
    { f: 938, x: 196, y: 108, pose: "cheer", jump: 16 },
  ],
  dialog: dialog as DialogLine[],
  duels: [
    {
      from: 272, dur: 100, bg: "jungle", title: "ÜBERFALL AUS DEM NICHTS!",
      left: { style: "vc", name: "VIETCONG",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 12, x: 14, pose: "idle" }, { f: 24, x: 20, pose: "attack" }, { f: 30, x: 20, pose: "idle" }, { f: 44, x: 21, pose: "block" }, { f: 50, x: 21, pose: "idle" }, { f: 66, x: 24, pose: "attack" }, { f: 74, x: 24, pose: "idle" } ],
        hp: [ { f: 0, v: 1 }, { f: 44, v: 0.85 } ] },
      right: { style: "usv", name: "US-SOLDAT", flyAt: 68,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 12, x: 50, pose: "idle" }, { f: 24, x: 46, pose: "hit" }, { f: 30, x: 48, pose: "idle" }, { f: 44, x: 45, pose: "attack" }, { f: 50, x: 47, pose: "idle" }, { f: 66, x: 50, pose: "hit" } ],
        hp: [ { f: 0, v: 1 }, { f: 24, v: 0.55 }, { f: 66, v: 0 } ] },
      hits: [ { f: 24, x: 66, y: 134 }, { f: 44, x: 64, y: 134 }, { f: 66, x: 70, y: 134, big: true } ],
      pops: [ { f: 68, text: "K.O.!", x: 70, y: 100 } ],
    },
    {
      from: 750, dur: 102, bg: "tunnel", title: "DUELL IM DUNKELN!",
      left: { style: "usv", name: "TUNNELRATTE",
        keys: [ { f: 0, x: 4, pose: "idle" }, { f: 12, x: 14, pose: "idle" }, { f: 22, x: 20, pose: "attack" }, { f: 28, x: 20, pose: "idle" }, { f: 42, x: 18, pose: "hit" }, { f: 48, x: 18, pose: "idle" }, { f: 64, x: 24, pose: "attack" }, { f: 72, x: 24, pose: "idle" } ],
        hp: [ { f: 0, v: 1 }, { f: 42, v: 0.6 } ] },
      right: { style: "vc", name: "VIETCONG", flyAt: 66,
        keys: [ { f: 0, x: 62, pose: "idle" }, { f: 12, x: 50, pose: "idle" }, { f: 22, x: 46, pose: "block" }, { f: 30, x: 46, pose: "idle" }, { f: 42, x: 42, pose: "attack" }, { f: 48, x: 44, pose: "idle" }, { f: 64, x: 48, pose: "hit" } ],
        hp: [ { f: 0, v: 1 }, { f: 22, v: 0.85 }, { f: 64, v: 0 } ] },
      hits: [ { f: 22, x: 66, y: 134 }, { f: 42, x: 62, y: 134 }, { f: 64, x: 70, y: 134, big: true } ],
      pops: [ { f: 66, text: "K.O.!", x: 70, y: 100 } ],
    },
  ],
  audio: { music: "episodes/cuchi-v2/music.wav", sfx: "episodes/cuchi-v2/sfx.wav", musicVolume: 0.32 },
};
