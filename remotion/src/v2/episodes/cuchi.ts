// Pixel Battles #5 — Tunnelkrieg: Die Cu-Chi-Tunnel (Vietnamkrieg, Operation Cedar Falls, Januar 1967). 30 fps, 1830 frames = 61 s (over 1 min for TikTok Creator Rewards).
// v3 (user feedback 12.12.2026): clearer hook ("TUNNELKRIEG · VIETNAM"), map "where is this?", close-up tour of every room,
// dig site, more life (bats, drips, birds, ferns, vines), cleaner ending (score resolves on a final chord).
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
    { x1: 56, y1: 264, x2: 216, y2: 264 }, // level 3 (west end = dig site)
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
  lamps: [ { x: 62, y: 157 }, { x: 102, y: 211 }, { x: 128, y: 211 }, { x: 80, y: 263 }, { x: 170, y: 263 }, { x: 198, y: 263 } ],
  digs: [ { x: 61, y: L3, face: -1 } ],
  bats: [ { x: 118, y: 208.5 }, { x: 186, y: 260.5 }, { x: 44, y: 154.5 } ],
  drips: [ { x: 96, y1: 209, y2: 215.5 }, { x: 178, y1: 261, y2: 267.5 }, { x: 196, y1: 155, y2: 161.5 } ],
  trees: [ 10, 28, 88, 112, 154, 186, 238 ],
};

/** back-and-forth walk between x1 and x2 */
const pace = (id: string, x1: number, x2: number, y: number, from: number, to: number, period: number, extra: Partial<SecFigure> = {}): SecFigure => {
  const path = [];
  for (let f = from, k = 0; f <= to + period; f += period / 2, k++) path.push({ f, x: k % 2 ? x2 : x1, y });
  return { id, side: "vc", path, ...extra };
};
const crawlLoop = (id: string, x1: number, x2: number, y: number, from: number, to: number, period: number, extra: Partial<SecFigure> = {}) =>
  pace(id, x1, x2, y, from, to, period, { crawl: true, ...extra });

// the people living underground
const town = (from: number, to: number): SecFigure[] => [
  { id: "sl1", side: "vc", pose: "sleep", path: [ { f: 0, x: 96, y: L1 } ] },
  { id: "sl2", side: "vc", pose: "sleep", path: [ { f: 0, x: 118, y: L1 } ] },
  pace("st1", 186, 206, L1, from, to, 120, { carry: true }),
  { id: "ki1", side: "vc", pose: "sit", face: 1, path: [ { f: 0, x: 51, y: L2 } ] },
  { id: "ki2", side: "vc", carry: true, face: -1, path: [ { f: 0, x: 71, y: L2 } ] },
  { id: "me1", side: "vc", pose: "sit", face: 1, path: [ { f: 0, x: 160, y: L2 } ] },
  { id: "me2", side: "vc", pose: "sit", face: -1, path: [ { f: 0, x: 194, y: L2 } ] },
  { id: "me3", side: "vc", pose: "point", face: 1, path: [ { f: 0, x: 168, y: L2 } ] },
  { id: "ai1", side: "vc", face: -1, path: [ { f: 0, x: 130, y: L3 } ] },
  crawlLoop("cw2", 92, 136, L2, from, to, 160),
  crawlLoop("cw3", 156, 200, L3, from, to, 180),
  crawlLoop("cw4", 72, 86, L3, from, to, 120, { carry: true }),
];
// US patrol walking across the surface
const patrol = (from: number, to: number, x1: number, x2: number, n: number, tag: string): SecFigure[] =>
  Array.from({ length: n }, (_, i) => ({ id: `${tag}${i}`, side: "us" as const, from, to, path: [ { f: from, x: x1 + i * 13, y: S }, { f: to, x: x2 + i * 13, y: S } ] }));

const DEPTH = { x: 18, from: 645, marks: [ { y: 158, label: "3 m" }, { y: 212, label: "6 m" }, { y: 264, label: "10 m" } ] };
const LABELS: Record<string, number> = { SCHLAFRAUM: 760, KÜCHE: 812, LAGER: 866, BESPRECHUNG: 900, LAZARETT: 934 };

export const cuchi: Episode2 = {
  id: "cuchi-v2",
  number: 5,
  title: "TUNNELKRIEG",
  subtitle: "Cu Chi · Vietnam 1967",
  hat: "none",
  fps: 30,
  durationInFrames: 1830,
  hook: { tag: "TUNNELKRIEG · VIETNAM", text: "Warum finden 30.000 Soldaten keinen einzigen Gegner?", to: 56, highlight: ["keinen", "einzigen"], prop: "scene" },
  titleCard: { from: 56, to: 86 },
  mapInset: { from: 92, to: 192, shape: "vietnam", title: "WO?", places: [ { x: 40, y: 20, label: "HANOI" }, { x: 47, y: 157, label: "SAIGON" }, { x: 40, y: 151, label: "CU CHI", main: true } ] },
  cover: { frame: 30, pose: "point" },
  outroFrom: 1510,
  sections: [
    // S0 hook + title: puzzled soldiers above, a whole town right below them
    { ...base, from: 0, to: 86, labelsFrom: -40, dark: [ { f: 0, v: 0.2 } ],
      figures: [ ...town(0, 86), ...patrol(0, 86, 132, 116, 3, "h") ],
      pops: [
        { f: -10, text: "?", x: 134, y: 88, dur: 92 },
        { f: -6, text: "?", x: 160, y: 84, dur: 92 },
        { f: -10, text: "HIER!", x: 176, y: 238, faction: "green", dur: 92 },
      ],
      camera: [ { f: 0, zoom: 1.15, x: 120, y: 120 }, { f: 56, zoom: 1.15, x: 120, y: 124 }, { f: 86, zoom: 1.15, x: 120, y: 200 } ] },
    // S1 close on the patrol walking over the hidden entrance, then the camera pulls back: they walk over a town
    { ...base, from: 250, to: 420, dark: [ { f: 250, v: 0.93 }, { f: 312, v: 0.93 }, { f: 348, v: 0.4 } ],
      figures: [ ...town(250, 420), ...patrol(250, 420, 168, 32, 4, "p") ],
      blasts: [ { f: 360, x: 156, y: G, size: 1.2 }, { f: 376, x: 70, y: G } ],
      pops: [ { f: 361, text: "BUMM!", x: 156, y: 86, faction: "green" } ],
      helis: [ { from: 254, dur: 130, y: 52, dir: -1 } ],
      callouts: [ { from: 378, to: 418, x: 120, y: 212, text: "ÜBER 200 KM\nGÄNGE", at: 1170 } ],
      camera: [ { f: 250, zoom: 1.9, x: 150, y: 98 }, { f: 312, zoom: 1.9, x: 112, y: 98 }, { f: 346, zoom: 1.15, x: 118, y: 210 }, { f: 420, zoom: 1.15, x: 118, y: 210 } ] },
    // S2 the tour: trapdoor, levels + depth, every room in close-up, smoke and air, the dig site
    { ...base, from: 525, to: 1185, depth: DEPTH, smoke: 800, air: 1010, dark: [ { f: 525, v: 0.45 }, { f: 645, v: 0.34 } ],
      entrances: [ { x: 40, kind: "trapdoor", open: [ { f: 525, v: 0 }, { f: 578, v: 0 }, { f: 579, v: 1 }, { f: 605, v: 1 }, { f: 606, v: 0 } ] }, { x: 66, kind: "mound", to: 154 } ],
      rooms: base.rooms.map((r) => ({ ...r, labelAt: LABELS[r.label ?? ""] })),
      figures: [
        ...town(525, 1185),
        { id: "peek", side: "vc", pose: "climb", from: 553, to: 629, path: [ { f: 553, x: 40, y: L1 }, { f: 577, x: 40, y: 119 }, { f: 605, x: 40, y: 119 }, { f: 627, x: 40, y: L1 } ] },
        ...patrol(980, 1060, 250, 160, 2, "q"),
      ],
      callouts: [
        { from: 539, to: 631, x: 40, y: 106, text: "FALLTÜR\nmit Laub getarnt" },
        { from: 669, to: 741, x: 72, y: 158, text: "GÄNGE\noft nur ca. 80 cm hoch" },
        { from: 762, to: 800, x: 107, y: 150, text: "HÄNGEMATTEN\ntrocken und platzsparend" },
        { from: 814, to: 853, x: 58, y: 206, text: "OFEN\nRauch wird abgeleitet" },
        { from: 936, to: 963, x: 112, y: 257, text: "LAZARETT\nÄrzte unter der Erde" },
        { from: 975, to: 1018, x: 220, y: 104, text: "RAUCHKANAL\nRauch kommt weit weg raus" },
        { from: 1030, to: 1073, x: 66, y: 98, text: "LUFTLOCH\nim Termitenhügel" },
        { from: 1090, to: 1182, x: 54, y: 262, text: "HANDARBEIT\nmit Hacke und Korb" },
      ],
      camera: [
        { f: 525, zoom: 2.2, x: 50, y: 126 }, { f: 633, zoom: 2.2, x: 50, y: 126 },
        { f: 657, zoom: 1.15, x: 118, y: 210 }, { f: 743, zoom: 1.15, x: 118, y: 210 },
        { f: 757, zoom: 2.2, x: 107, y: 150 }, { f: 802, zoom: 2.2, x: 107, y: 150 },
        { f: 810, zoom: 2.2, x: 62, y: 205 }, { f: 855, zoom: 2.2, x: 62, y: 205 },
        { f: 863, zoom: 2.2, x: 190, y: 152 }, { f: 888, zoom: 2.2, x: 190, y: 152 },
        { f: 896, zoom: 2.2, x: 177, y: 205 }, { f: 922, zoom: 2.2, x: 177, y: 205 },
        { f: 930, zoom: 2.2, x: 118, y: 257 }, { f: 965, zoom: 2.2, x: 118, y: 257 },
        { f: 973, zoom: 1.5, x: 160, y: 160 }, { f: 1020, zoom: 1.5, x: 160, y: 160 },
        { f: 1028, zoom: 1.8, x: 82, y: 140 }, { f: 1075, zoom: 1.8, x: 82, y: 140 },
        { f: 1085, zoom: 2.3, x: 74, y: 256 }, { f: 1185, zoom: 2.4, x: 72, y: 256 },
      ] },
    // S3 the tunnel rats: trapdoor found, a soldier climbs down and crawls in with a flashlight
    { ...base, from: 1185, to: 1405, dark: [ { f: 1185, v: 0.45 }, { f: 1265, v: 0.66 } ],
      entrances: [ { x: 40, kind: "trapdoor", open: [ { f: 1185, v: 0 }, { f: 1220, v: 0 }, { f: 1221, v: 1 } ] }, { x: 66, kind: "mound", to: 154 } ],
      figures: [
        ...town(1185, 1405).filter((t) => t.id !== "sl1" && t.id !== "sl2"),
        { id: "sl1", side: "vc", pose: "sleep", to: 1300, path: [ { f: 0, x: 96, y: L1 } ] },
        { id: "sl2", side: "vc", pose: "sleep", to: 1304, path: [ { f: 0, x: 118, y: L1 } ] },
        { id: "run1", side: "vc", from: 1301, to: 1355, path: [ { f: 1301, x: 96, y: L1 }, { f: 1319, x: 140, y: L1 }, { f: 1339, x: 140, y: L2 }, { f: 1351, x: 154, y: L2 } ] },
        { id: "run2", side: "vc", from: 1305, to: 1363, path: [ { f: 1305, x: 118, y: L1 }, { f: 1321, x: 140, y: L1 }, { f: 1343, x: 140, y: L2 }, { f: 1359, x: 152, y: L2 } ] },
        { id: "u1", side: "us", from: 1185, path: [ { f: 1185, x: 120, y: S }, { f: 1225, x: 56, y: S } ], face: -1 },
        { id: "u2", side: "us", from: 1185, path: [ { f: 1185, x: 140, y: S }, { f: 1229, x: 68, y: S } ], face: -1 },
        { id: "rat", side: "us", light: true, from: 1185, to: 1265, path: [ { f: 1185, x: 100, y: S }, { f: 1223, x: 40, y: S }, { f: 1229, x: 40, y: S }, { f: 1265, x: 40, y: L1 } ] },
        { id: "rat2", side: "us", crawl: true, light: true, face: 1, from: 1265, path: [ { f: 1265, x: 42, y: L1 }, { f: 1403, x: 142, y: L1 } ] },
      ],
      pops: [ { f: 1222, text: "LUKE!", x: 40, y: 90, faction: "green" }, { f: 1299, text: "DA!", x: 108, y: 136 } ],
      callouts: [
        { from: 1233, to: 1291, x: 40, y: 128, text: "TUNNELRATTE\nklein, mit Taschenlampe" },
        { from: 1357, to: 1403, x: 161, y: 168, text: "WASSERSPERRE\nstoppt Gas und Wasser" },
      ],
      camera: [ { f: 1185, zoom: 1.85, x: 70, y: 136 }, { f: 1225, zoom: 1.9, x: 62, y: 128 }, { f: 1265, zoom: 1.9, x: 66, y: 142 }, { f: 1297, zoom: 2.0, x: 92, y: 160 }, { f: 1403, zoom: 2.0, x: 132, y: 164 } ] },
    // S4 the outcome: jungle cleared and bombed, the tunnels underneath are still there and still lived in
    { ...base, from: 1510, to: 1830, trees: [ 238 ], stumps: [ 28, 112, 154 ], craters: [ 90, 132, 176 ], labelsFrom: 1516, depth: { ...DEPTH, from: 1524 },
      dark: [ { f: 1510, v: 0.34 } ], smoke: 1510,
      figures: [ ...town(1510, 1830) ],
      blasts: [ { f: 1518, x: 100, y: G, size: 1.2 } ],
      pops: [ { f: 1572, text: "NOCH DA!", x: 120, y: 236, faction: "grey", dur: 40 } ],
      callouts: [ { from: 1648, to: 1714, x: 107, y: 150, text: "ALLTAG\nwochenlang unter der Erde" }, { from: 1740, to: 1822, x: 40, y: 106, text: "HEUTE\nGedenkstätte für Besucher" } ],
      camera: [ { f: 1510, zoom: 1.5, x: 120, y: 180 }, { f: 1572, zoom: 1.15, x: 118, y: 210 }, { f: 1624, zoom: 1.15, x: 118, y: 210 }, { f: 1644, zoom: 2.1, x: 107, y: 152 }, { f: 1716, zoom: 2.15, x: 107, y: 152 }, { f: 1736, zoom: 1.15, x: 118, y: 205 }, { f: 1830, zoom: 1.15, x: 118, y: 200 } ] },
  ],
  // board segment 86-250: top-down jungle sweep (Operation Cedar Falls)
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
    { id: "sweep", style: "usv", cols: 8, rows: 2, facing: "up", banner: "green", from: 0, to: 255,
      path: [ { f: 0, x: 124, y: 390 }, { f: 250, x: 124, y: 262 } ] },
    { id: "sweep2", style: "usv", cols: 6, rows: 2, facing: "up", from: 0, to: 255,
      path: [ { f: 0, x: 134, y: 440 }, { f: 250, x: 134, y: 326 } ] },
  ],
  flyovers: [
    { from: 92, dur: 90, x: 168, n: 2, heli: true },
    { from: 150, dur: 90, x: 70, n: 3, heli: true },
  ],
  arrows: [ { faction: "green", points: [ { x: 124, y: 300 }, { x: 124, y: 226 } ], from: 104, draw: 20, to: 250 } ],
  clashes: [],
  shakes: [
    { f: 361, power: 5, dur: 12, flash: true },
    { f: 377, power: 3, dur: 8 },
    { f: 1222, power: 2, dur: 6 },
    { f: 1519, power: 4, dur: 10 },
  ],
  pops: [ { f: 210, text: "WO SIND SIE?", x: 124, y: 222, faction: "green", dur: 34 } ],
  phases: [
    { from: 88, label: "1 · DIE SUCHE" },
    { from: 250, label: "2 · UNTER DER ERDE" },
    { from: 525, label: "3 · DIE TUNNELSTADT" },
    { from: 1185, label: "4 · DIE TUNNELRATTEN" },
    { from: 1510, label: "DIE TUNNEL BLEIBEN" },
  ],
  camera: [
    { f: 0, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 86, zoom: 1.15, x: 120, y: 280, tilt: 0 },
    { f: 250, zoom: 1.3, x: 124, y: 256, tilt: 0 },
    { f: 1830, zoom: 1.3, x: 124, y: 256, tilt: 0 },
  ],
  sides: [
    { name: "USA + SÜD", faction: "green", count: 30000, approx: true },
    { name: "VIETCONG", faction: "grey", count: 1, hidden: true },
  ],
  fips: [
    { f: 80, x: 196, y: 108, pose: "idle" },
    { f: 86, x: 36, y: 268, pose: "idle" },
    { f: 88, x: 36, y: 268, pose: "point" },
    { f: 198, x: 36, y: 268, pose: "shock", expr: "shock", jump: 10 },
    { f: 250, x: 196, y: 108, pose: "point" },
    { f: 525, x: 196, y: 108, pose: "point" },
    { f: 965, x: 196, y: 108, pose: "think" },
    { f: 1185, x: 196, y: 108, pose: "point" },
    { f: 1295, x: 196, y: 108, pose: "shock", expr: "shock", jump: 12 },
    { f: 1510, x: 196, y: 108, pose: "point" },
    { f: 1620, x: 196, y: 108, pose: "think" },
    { f: 1720, x: 196, y: 108, pose: "cheer", jump: 16 },
  ],
  dialog: dialog as DialogLine[],
  duels: [
    {
      from: 420, dur: 105, bg: "jungle", title: "ÜBERFALL AUS DEM NICHTS!",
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
      from: 1405, dur: 105, bg: "tunnel", title: "DUELL IM DUNKELN!",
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
