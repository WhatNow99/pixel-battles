// Pixel Battles #5 — Die Cu-Chi-Tunnel (Vietnamkrieg, Operation Cedar Falls, Januar 1967). 30 fps, 1510 frames ≈ 50 s.
// v2 of the episode (user feedback 12.12.2026): slower, far more tunnel detail, a camera tour with info callouts.
// Mostly cross-section scenes ("ant farm"): the jungle surface on top, the tunnel town underground.
// US + South Vietnamese troops = olive ("usv", HUD green), Viet Cong = dark ("vc", HUD grey, count hidden "???").
// No gore, no traps shown, neither side glorified. Numbers are estimates ("ca.").
import { DialogLine, Episode2, SectionSpec, SecFigure } from "../types";
import dialog from "./cuchi.dialog.json";

const G = 110; // ground line in the cross-section
const L1 = 162; // feet on level 1 (tunnel centre 158)
const L2 = 216; // level 2 (centre 212)
const L3 = 268; // level 3 (centre 264)
const S = G - 2; // feet on the surface

const base: Omit<SectionSpec, "from" | "to" | "figures"> = {
  ground: G,
  tunnels: [
    { x1: 40, y1: G - 2, x2: 40, y2: 158, w: 7 }, // trapdoor shaft
    { x1: 30, y1: 158, x2: 150, y2: 158 }, // level 1 (west)
    { x1: 172, y1: 158, x2: 214, y2: 158 }, // level 1 (east, behind the water trap)
    { x1: 140, y1: 158, x2: 140, y2: 212, w: 7 },
    { x1: 26, y1: 212, x2: 222, y2: 212 }, // level 2
    { x1: 210, y1: 212, x2: 210, y2: 264, w: 7 },
    { x1: 56, y1: 264, x2: 216, y2: 264 }, // level 3
  ],
  trap: { x1: 150, x2: 172, y: 158, depth: 10 },
  rooms: [
    { x: 84, y: 142, w: 46, h: 22, label: "SCHLAFRAUM", kind: "sleep" },
    { x: 180, y: 144, w: 34, h: 20, label: "LAGER", kind: "store" },
    { x: 40, y: 195, w: 44, h: 23, label: "KÜCHE", kind: "kitchen" },
    { x: 150, y: 195, w: 54, h: 23, label: "BESPRECHUNG", kind: "meet" },
    { x: 90, y: 247, w: 56, h: 23, label: "LAZARETT", kind: "aid" },
  ],
  entrances: [ { x: 40, kind: "trapdoor" }, { x: 66, kind: "mound", to: 154 } ],
  duct: [ { x: 60, y: 196 }, { x: 60, y: 186 }, { x: 220, y: 186 }, { x: 220, y: G - 1 } ],
  chambers: [ { x: 104, y: 186 }, { x: 182, y: 186 } ],
  lamps: [ { x: 62, y: 157 }, { x: 102, y: 211 }, { x: 128, y: 211 }, { x: 72, y: 263 }, { x: 170, y: 263 }, { x: 198, y: 263 } ],
  trees: [ 10, 28, 88, 112, 154, 186, 238 ],
};

/** back-and-forth walk between x1 and x2 */
const pace = (id: string, x1: number, x2: number, y: number, from: number, to: number, period: number, extra: Partial<SecFigure> = {}): SecFigure => {
  const path = [];
  for (let f = from, k = 0; f <= to + period; f += period / 2, k++) path.push({ f, x: k % 2 ? x2 : x1, y });
  return { id, side: "vc", path, ...extra };
};
const crawlLoop = (id: string, x1: number, x2: number, y: number, from: number, to: number, period: number) =>
  pace(id, x1, x2, y, from, to, period, { crawl: true });

// the people living underground
const town = (from: number, to: number): SecFigure[] => [
  { id: "sl1", side: "vc", pose: "sleep", path: [ { f: 0, x: 96, y: L1 } ] },
  { id: "sl2", side: "vc", pose: "sleep", path: [ { f: 0, x: 118, y: L1 } ] },
  pace("st1", 186, 206, L1, from, to, 120, { carry: true }),
  { id: "ki1", side: "vc", pose: "sit", face: 1, path: [ { f: 0, x: 51, y: L2 } ] },
  { id: "me1", side: "vc", pose: "sit", face: 1, path: [ { f: 0, x: 160, y: L2 } ] },
  { id: "me2", side: "vc", pose: "sit", face: -1, path: [ { f: 0, x: 194, y: L2 } ] },
  { id: "me3", side: "vc", pose: "point", face: 1, path: [ { f: 0, x: 168, y: L2 } ] },
  { id: "ai1", side: "vc", face: -1, path: [ { f: 0, x: 130, y: L3 } ] },
  crawlLoop("cw2", 92, 140, L2, from, to, 160),
  crawlLoop("cw3", 156, 200, L3, from, to, 180),
];
// US patrol walking across the surface
const patrol = (from: number, to: number, x1: number, x2: number, n: number, tag: string): SecFigure[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${tag}${i}`, side: "us" as const, from, to, path: [ { f: from, x: x1 + i * 13, y: S }, { f: to, x: x2 + i * 13, y: S } ] }));

const DEPTH = { x: 18, from: 640, marks: [ { y: 158, label: "3 m" }, { y: 212, label: "6 m" }, { y: 264, label: "10 m" } ] };

export const cuchi: Episode2 = {
  id: "cuchi-v2",
  number: 5,
  title: "CU CHI",
  subtitle: "Vietnam 1967",
  hat: "none",
  fps: 30,
  durationInFrames: 1510,
  hook: { text: "Wie versteckt man eine ganze Armee unter der Erde?", to: 52, highlight: ["unter der Erde"], prop: "scene" },
  titleCard: { from: 52, to: 82 },
  cover: { frame: 30, pose: "point" },
  outroFrom: 1285,
  sections: [
    // S0 hook + title: soldiers above, a whole town below
    { ...base, from: 0, to: 82, labelsFrom: -40, dark: [ { f: 0, v: 0.3 } ],
      figures: [ ...town(0, 82), ...patrol(0, 82, 150, 128, 3, "h") ],
      camera: [ { f: 0, zoom: 1.15, x: 120, y: 176 }, { f: 52, zoom: 1.15, x: 120, y: 176 }, { f: 82, zoom: 1.15, x: 120, y: 200 } ] },
    // S1 close on the patrol walking over the hidden entrance, then the camera pulls back: they walk over a town
    { ...base, from: 240, to: 415, dark: [ { f: 240, v: 0.93 }, { f: 305, v: 0.93 }, { f: 342, v: 0.42 } ],
      figures: [ ...town(240, 415), ...patrol(240, 415, 168, 30, 4, "p") ],
      blasts: [ { f: 352, x: 156, y: G, size: 1.2 }, { f: 368, x: 70, y: G } ],
      pops: [ { f: 353, text: "BUMM!", x: 156, y: 86, faction: "green" } ],
      helis: [ { from: 244, dur: 130, y: 52, dir: -1 } ],
      callouts: [ { from: 372, to: 413, x: 120, y: 212, text: "ÜBER 200 KM\nGÄNGE", at: 1170 } ],
      camera: [ { f: 240, zoom: 1.9, x: 150, y: 96 }, { f: 302, zoom: 1.9, x: 112, y: 96 }, { f: 338, zoom: 1.15, x: 118, y: 210 }, { f: 415, zoom: 1.15, x: 118, y: 210 } ] },
    // S2 the tour: trapdoor close-up, levels + depth, rooms, smoke and air
    { ...base, from: 520, to: 960, depth: DEPTH, smoke: 790, air: 900, dark: [ { f: 520, v: 0.45 }, { f: 640, v: 0.36 } ],
      entrances: [ { x: 40, kind: "trapdoor", open: [ { f: 520, v: 0 }, { f: 573, v: 0 }, { f: 574, v: 1 }, { f: 600, v: 1 }, { f: 601, v: 0 } ] }, { x: 66, kind: "mound", to: 154 } ],
      rooms: base.rooms.map((r) => ({ ...r, labelAt: { SCHLAFRAUM: 752, LAGER: 758, KÜCHE: 794, BESPRECHUNG: 800, LAZARETT: 830 }[r.label ?? ""] })),
      figures: [
        ...town(520, 960),
        { id: "peek", side: "vc", pose: "climb", from: 548, to: 624, path: [ { f: 548, x: 40, y: L1 }, { f: 572, x: 40, y: 119 }, { f: 600, x: 40, y: 119 }, { f: 622, x: 40, y: L1 } ] },
        ...patrol(860, 960, 250, 150, 2, "q"),
      ],
      callouts: [
        { from: 534, to: 626, x: 40, y: 106, text: "FALLTÜR\nmit Laub getarnt" },
        { from: 664, to: 734, x: 72, y: 158, text: "GÄNGE\noft nur ca. 80 cm hoch" },
        { from: 858, to: 904, x: 220, y: 104, text: "RAUCHKANAL\nRauch kommt weit weg raus" },
        { from: 912, to: 958, x: 66, y: 98, text: "LUFTLOCH\nim Termitenhügel" },
      ],
      camera: [
        { f: 520, zoom: 2.2, x: 50, y: 126 }, { f: 628, zoom: 2.2, x: 50, y: 126 },
        { f: 652, zoom: 1.15, x: 118, y: 210 }, { f: 736, zoom: 1.15, x: 118, y: 210 },
        { f: 748, zoom: 1.4, x: 128, y: 150 }, { f: 782, zoom: 1.4, x: 128, y: 150 },
        { f: 790, zoom: 1.4, x: 122, y: 205 }, { f: 820, zoom: 1.4, x: 122, y: 205 },
        { f: 828, zoom: 1.4, x: 118, y: 256 }, { f: 850, zoom: 1.4, x: 118, y: 256 },
        { f: 858, zoom: 1.5, x: 160, y: 160 }, { f: 904, zoom: 1.5, x: 160, y: 160 },
        { f: 912, zoom: 1.8, x: 82, y: 140 }, { f: 960, zoom: 1.85, x: 70, y: 136 },
      ] },
    // S3 the tunnel rats: trapdoor found, a soldier climbs down and crawls in with a flashlight
    { ...base, from: 960, to: 1180, dark: [ { f: 960, v: 0.45 }, { f: 1040, v: 0.66 } ],
      entrances: [ { x: 40, kind: "trapdoor", open: [ { f: 960, v: 0 }, { f: 995, v: 0 }, { f: 996, v: 1 } ] }, { x: 66, kind: "mound", to: 154 } ],
      figures: [
        ...town(960, 1180).filter((t) => t.id !== "sl1" && t.id !== "sl2"),
        { id: "sl1", side: "vc", pose: "sleep", to: 1075, path: [ { f: 0, x: 96, y: L1 } ] },
        { id: "sl2", side: "vc", pose: "sleep", to: 1079, path: [ { f: 0, x: 118, y: L1 } ] },
        { id: "run1", side: "vc", from: 1076, to: 1130, path: [ { f: 1076, x: 96, y: L1 }, { f: 1094, x: 140, y: L1 }, { f: 1114, x: 140, y: L2 }, { f: 1126, x: 154, y: L2 } ] },
        { id: "run2", side: "vc", from: 1080, to: 1138, path: [ { f: 1080, x: 118, y: L1 }, { f: 1096, x: 140, y: L1 }, { f: 1118, x: 140, y: L2 }, { f: 1134, x: 152, y: L2 } ] },
        { id: "u1", side: "us", from: 960, path: [ { f: 960, x: 120, y: S }, { f: 1000, x: 56, y: S } ], face: -1 },
        { id: "u2", side: "us", from: 960, path: [ { f: 960, x: 140, y: S }, { f: 1004, x: 68, y: S } ], face: -1 },
        { id: "rat", side: "us", light: true, from: 960, to: 1040, path: [ { f: 960, x: 100, y: S }, { f: 998, x: 40, y: S }, { f: 1004, x: 40, y: S }, { f: 1040, x: 40, y: L1 } ] },
        { id: "rat2", side: "us", crawl: true, light: true, face: 1, from: 1040, path: [ { f: 1040, x: 42, y: L1 }, { f: 1178, x: 142, y: L1 } ] },
      ],
      pops: [ { f: 997, text: "LUKE!", x: 40, y: 90, faction: "green" }, { f: 1074, text: "DA!", x: 108, y: 136 } ],
      callouts: [
        { from: 1008, to: 1066, x: 40, y: 128, text: "TUNNELRATTE\nklein, mit Taschenlampe" },
        { from: 1132, to: 1178, x: 161, y: 168, text: "WASSERSPERRE\nstoppt Gas und Wasser" },
      ],
      camera: [ { f: 960, zoom: 1.85, x: 70, y: 136 }, { f: 1000, zoom: 1.9, x: 62, y: 128 }, { f: 1040, zoom: 1.9, x: 66, y: 142 }, { f: 1072, zoom: 2.0, x: 92, y: 160 }, { f: 1178, zoom: 2.0, x: 132, y: 164 } ] },
    // S4 the outcome: jungle cleared and bombed, the tunnels underneath are still there
    { ...base, from: 1285, to: 1510, trees: [ 238 ], stumps: [ 28, 112, 154 ], craters: [ 90, 132, 176 ], labelsFrom: 1292, depth: { ...DEPTH, from: 1300 },
      dark: [ { f: 1285, v: 0.36 } ], smoke: 1285,
      figures: [ ...town(1285, 1510) ],
      blasts: [ { f: 1296, x: 100, y: G, size: 1.3 }, { f: 1314, x: 170, y: G }, { f: 1332, x: 46, y: G } ],
      helis: [ { from: 1290, dur: 110, y: 40 } ],
      pops: [ { f: 1350, text: "NOCH DA!", x: 120, y: 236, faction: "grey", dur: 40 } ],
      callouts: [ { from: 1400, to: 1500, x: 40, y: 106, text: "HEUTE\nGedenkstätte für Besucher" } ],
      camera: [ { f: 1285, zoom: 1.5, x: 120, y: 180 }, { f: 1350, zoom: 1.15, x: 118, y: 210 }, { f: 1440, zoom: 1.15, x: 118, y: 210 }, { f: 1510, zoom: 1.15, x: 120, y: 190 } ] },
  ],
  // board segment 82-240: top-down jungle sweep (Operation Cedar Falls)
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
    { id: "sweep", style: "usv", cols: 8, rows: 2, facing: "up", banner: "green", from: 0, to: 245,
      path: [ { f: 0, x: 124, y: 390 }, { f: 240, x: 124, y: 262 } ] },
    { id: "sweep2", style: "usv", cols: 6, rows: 2, facing: "up", from: 0, to: 245,
      path: [ { f: 0, x: 134, y: 440 }, { f: 240, x: 134, y: 326 } ] },
  ],
  flyovers: [
    { from: 88, dur: 90, x: 168, n: 2, heli: true },
    { from: 140, dur: 90, x: 70, n: 3, heli: true },
  ],
  arrows: [ { faction: "green", points: [ { x: 124, y: 300 }, { x: 124, y: 226 } ], from: 100, draw: 20, to: 240 } ],
  clashes: [],
  shakes: [
    { f: 353, power: 5, dur: 12, flash: true },
    { f: 369, power: 3, dur: 8 },
    { f: 997, power: 2, dur: 6 },
    { f: 1297, power: 5, dur: 12 },
    { f: 1315, power: 3, dur: 8 },
    { f: 1333, power: 2, dur: 6 },
  ],
  pops: [ { f: 204, text: "WO SIND SIE?", x: 124, y: 222, faction: "green", dur: 34 } ],
  phases: [
    { from: 85, label: "1 · DIE SUCHE" },
    { from: 240, label: "2 · UNTER DER ERDE" },
    { from: 520, label: "3 · DIE TUNNELSTADT" },
    { from: 960, label: "4 · DIE TUNNELRATTEN" },
    { from: 1285, label: "DIE TUNNEL BLEIBEN" },
  ],
  camera: [
    { f: 0, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 82, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 240, zoom: 1.3, x: 124, y: 256, tilt: 0 },
    { f: 1510, zoom: 1.3, x: 124, y: 256, tilt: 0 },
  ],
  sides: [
    { name: "USA + SÜD", faction: "green", count: 30000, approx: true },
    { name: "VIETCONG", faction: "grey", count: 1, hidden: true },
  ],
  fips: [
    { f: 76, x: 196, y: 108, pose: "idle" },
    { f: 82, x: 36, y: 268, pose: "idle" },
    { f: 85, x: 36, y: 268, pose: "point" },
    { f: 195, x: 36, y: 268, pose: "shock", expr: "shock", jump: 10 },
    { f: 240, x: 196, y: 108, pose: "point" },
    { f: 520, x: 196, y: 108, pose: "point" },
    { f: 850, x: 196, y: 108, pose: "think" },
    { f: 960, x: 196, y: 108, pose: "point" },
    { f: 1070, x: 196, y: 108, pose: "shock", expr: "shock", jump: 12 },
    { f: 1285, x: 196, y: 108, pose: "point" },
    { f: 1395, x: 196, y: 108, pose: "cheer", jump: 16 },
  ],
  dialog: dialog as DialogLine[],
  duels: [
    {
      from: 415, dur: 105, bg: "jungle", title: "ÜBERFALL AUS DEM NICHTS!",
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
      from: 1180, dur: 105, bg: "tunnel", title: "DUELL IM DUNKELN!",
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
  audio: { music: "episodes/cuchi-v2/music.wav", sfx: "episodes/cuchi-v2/sfx.wav", musicVolume: 0.3 },
};
