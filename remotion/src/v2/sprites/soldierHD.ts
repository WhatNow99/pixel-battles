// High-detail side-view soldier for duel cutscenes (WW1/WW2 era), skeleton-animated.
// Canvas 104 x 88 art px, drawn at scale 0.5 in duel scene px (same 52 x 44 footprint as drawFighter),
// so one art pixel ≈ the board's pixel size on screen. Poses are joint sets that blend smoothly.
import { Pix } from "../pixel/canvas";
import { UC, UnitStyle } from "./units";

export const HD_W = 104;
export const HD_H = 88;

type V = [number, number];
export type Joints = {
  hip: V;
  neck: V;
  head: V;
  kB: V; // back knee / foot
  fB: V;
  kF: V; // front knee / foot
  fF: V;
  eB: V; // rear elbow, rear (trigger) hand
  hB: V;
  eF: V; // front elbow (front hand sits on the handguard)
  gunA: number; // rifle angle (rad), 0 = pointing forward
};
export type Face = "calm" | "grit" | "ouch" | "shout";

// Facing right; enemy on the right. Feet on y ≈ 85.
export const POSES: Record<"idle" | "windup" | "attack" | "hit" | "block", Joints> = {
  idle: { hip: [40, 54], neck: [44, 31], head: [47, 20], kB: [34, 68], fB: [30, 85], kF: [50, 68], fF: [55, 85], eB: [36, 46], hB: [42, 52], eF: [55, 46], gunA: -0.2 },
  windup: { hip: [35, 55], neck: [34, 32], head: [35, 21], kB: [29, 69], fB: [24, 85], kF: [47, 69], fF: [53, 85], eB: [24, 46], hB: [28, 51], eF: [42, 47], gunA: -0.1 },
  attack: { hip: [49, 56], neck: [60, 35], head: [66, 25], kB: [38, 70], fB: [26, 85], kF: [64, 68], fF: [73, 85], eB: [52, 46], hB: [58, 47], eF: [72, 45], gunA: -0.03 },
  hit: { hip: [36, 55], neck: [29, 33], head: [26, 22], kB: [32, 70], fB: [27, 85], kF: [44, 69], fF: [51, 85], eB: [26, 42], hB: [33, 44], eF: [42, 36], gunA: -0.75 },
  block: { hip: [39, 55], neck: [41, 32], head: [43, 21], kB: [33, 69], fB: [27, 85], kF: [50, 68], fF: [57, 85], eB: [34, 47], hB: [44, 50], eF: [52, 36], gunA: -1.15 },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lv = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export const blendJoints = (a: Joints, b: Joints, t: number): Joints => ({
  hip: lv(a.hip, b.hip, t),
  neck: lv(a.neck, b.neck, t),
  head: lv(a.head, b.head, t),
  kB: lv(a.kB, b.kB, t),
  fB: lv(a.fB, b.fB, t),
  kF: lv(a.kF, b.kF, t),
  fF: lv(a.fF, b.fF, t),
  eB: lv(a.eB, b.eB, t),
  hB: lv(a.hB, b.hB, t),
  eF: lv(a.eF, b.eF, t),
  gunA: lerp(a.gunA, b.gunA, t),
});

/** Running legs: swing knees/feet around the hips with a 2-beat cycle. */
export const withRun = (j: Joints, phase: number, amount = 1): Joints => {
  const s = Math.sin(phase) * amount;
  const c = Math.cos(phase) * amount;
  const bob = Math.abs(Math.sin(phase)) * 1.5 * amount;
  const up = (v: V, dy: number): V => [v[0], v[1] - dy];
  return {
    ...j,
    hip: up(j.hip, bob),
    neck: up(j.neck, bob),
    head: up(j.head, bob),
    hB: up(j.hB, bob),
    eB: up(j.eB, bob),
    eF: up(j.eF, bob),
    kF: [j.kF[0] + s * 5, j.kF[1] - Math.max(0, c) * 3],
    fF: [j.fF[0] + s * 9, j.fF[1] - Math.max(0, c) * 5],
    kB: [j.kB[0] - s * 5, j.kB[1] - Math.max(0, -c) * 3],
    fB: [j.fB[0] - s * 9, j.fB[1] - Math.max(0, -c) * 5],
  };
};

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
};

const OLIVE = { c: "#6b7a3c", s: "#4a5528", l: "#8e9e58" };
const KHAKI = "#c9b98a";
const BOOT = "#3a2414";
const BOOT_L = "#6b4428";

/** Thick limb with a darker underside for volume. */
const limb = (p: Pix, a: V, b: V, c: string, cs: string, t: number) => {
  p.line(a[0], a[1] + 1, b[0], b[1] + 1, cs, t);
  p.line(a[0], a[1], b[0], b[1], c, t - 1);
};

export const drawSoldierHD = (o: {
  style: UnitStyle;
  j: Joints;
  face?: Face;
  flash?: boolean;
  dir?: 1 | -1;
  frame?: number;
  noHelmet?: boolean;
  para?: boolean; // jump-boots, no gaiters, reserve-chute pouch
}): Pix => {
  const s = o.style;
  const j = o.j;
  const p = new Pix(HD_W, HD_H);
  const helm = s.helm ?? OLIVE;
  const jacket = s.tunic;
  const jacketS = s.tunicS;
  const jacketL = s.tunicL;
  const pants = shade(s.tunic, 0.78);
  const pantsS = shade(s.tunic, 0.58);
  const backPants = shade(s.tunic, 0.6);
  const backPantsS = shade(s.tunic, 0.45);
  const web = s.helmet === "stahl" ? "#3a3a3a" : "#8e8a5a"; // leather vs. canvas webbing
  const webS = s.helmet === "stahl" ? "#1f1f1f" : "#6a6640";

  // torso frame
  const ax: V = [j.neck[0] - j.hip[0], j.neck[1] - j.hip[1]];
  const len = Math.hypot(ax[0], ax[1]) || 1;
  const u: V = [ax[0] / len, ax[1] / len]; // hip → neck
  const n: V = [-u[1], u[0]]; // perpendicular, points "forward" (to the right) when upright
  const fwd: V = n[0] < 0 ? [-n[0], -n[1]] : n;
  const T = (t: number, side: number): V => [j.hip[0] + ax[0] * t + fwd[0] * side, j.hip[1] + ax[1] * t + fwd[1] * side];
  const quad = (a: V, b: V, c: V, d: V, col: string) => p.poly([a, b, c, d], col);

  const boot = (foot: V, back: boolean) => {
    const [x, y] = foot;
    p.rect(Math.round(x - 4), Math.round(y - 4), 10, 4, back ? "#2a1a0e" : BOOT);
    p.rect(Math.round(x - 4), Math.round(y - 1), 11, 1, "#1b120a"); // sole
    if (!back) p.rect(Math.round(x - 2), Math.round(y - 4), 3, 1, BOOT_L);
    // gaiter / jump-boot shaft
    if (o.para) p.rect(Math.round(x - 3), Math.round(y - 8), 6, 4, back ? "#2a1a0e" : BOOT);
    else if (s.helmet !== "stahl") p.rect(Math.round(x - 3), Math.round(y - 8), 6, 4, back ? shade(KHAKI, 0.7) : KHAKI);
    else p.rect(Math.round(x - 3), Math.round(y - 9), 6, 5, back ? "#1b120a" : "#2a1a0e"); // marching boots
  };

  // ---- back leg
  limb(p, j.hip, j.kB, backPants, backPantsS, 7);
  limb(p, j.kB, [j.fB[0], j.fB[1] - 5], backPants, backPantsS, 6);
  boot(j.fB, true);

  // ---- back arm (upper part behind the body)
  limb(p, T(0.92, -2), j.eB, jacketS, shade(jacketS, 0.8), 6);

  // ---- pack on the back
  const pk0 = T(0.85, -8);
  const pk1 = T(0.45, -8);
  quad(T(0.9, -5), pk0, pk1, T(0.4, -5), shade(helm.c, 0.9));
  quad(T(0.86, -12), pk0, pk1, T(0.48, -12), helm.s);
  p.line(...T(0.62, -12), ...T(0.62, -7), helm.l, 1);
  // entrenching tool handle / bedroll
  if (s.helmet === "stahl") p.line(...T(0.35, -9), ...T(0.1, -11), "#7a5230", 2);
  else p.ellipse(...T(0.95, -8), 5, 2.4, { c: KHAKI, s: shade(KHAKI, 0.75) });

  // ---- torso (jacket)
  const shL = T(1.0, -8);
  const shR = T(1.0, 8);
  const hpL = T(-0.05, -7);
  const hpR = T(-0.05, 7);
  quad(shL, shR, hpR, hpL, jacket);
  // shading: front/lower side darker, back edge lit
  quad(T(0.95, 4), shR, hpR, T(-0.05, 3), jacketS);
  p.line(...T(0.95, -7), ...T(0.05, -6), jacketL, 1);
  // collar
  quad(T(1.02, -4), T(1.02, 5), T(0.9, 4), T(0.9, -3), jacketS);
  // chest pocket with flap + button
  quad(T(0.78, 0), T(0.78, 6), T(0.6, 6), T(0.6, 0), jacketS);
  quad(T(0.78, 0), T(0.78, 6), T(0.73, 6), T(0.73, 0), shade(jacket, 0.62));
  p.set(...T(0.75, 3), "#d8c890");
  // buttons down the front
  for (const t of [0.85, 0.5, 0.35]) p.set(...T(t, 6.5), "#d8c890");
  // webbing: belt with buckle + pouches, Y-strap
  quad(T(0.2, -8), T(0.2, 8), T(0.1, 8), T(0.1, -8), web);
  p.line(...T(0.12, -8), ...T(0.12, 8), webS, 1);
  p.rect(Math.round(T(0.15, 5.5)[0]), Math.round(T(0.15, 5.5)[1] - 1), 2, 3, "#d8c890"); // buckle
  for (const sd of [0, 3.5]) quad(T(0.12, sd), T(0.12, sd + 3), T(-0.04, sd + 3), T(-0.04, sd), webS);
  p.line(...T(1.0, -5), ...T(0.2, 2), web, 2);
  // canteen / bayonet scabbard at the back hip
  if (s.helmet === "stahl") p.line(...T(0.1, -7), ...T(-0.35, -9), "#2a2a2a", 2);
  else p.ellipse(...T(0.0, -9), 2.6, 3.6, { c: shade(helm.c, 0.9), s: helm.s });
  if (o.para) quad(T(0.45, 2), T(0.45, 8), T(0.3, 8), T(0.3, 2), KHAKI); // reserve pouch

  // ---- front leg
  limb(p, j.hip, j.kF, pants, pantsS, 8);
  limb(p, j.kF, [j.fF[0], j.fF[1] - 5], pants, pantsS, 7);
  p.rect(Math.round(j.kF[0] - 3), Math.round(j.kF[1] - 1), 4, 2, pantsS); // knee crease
  p.rect(Math.round(j.kF[0] - 1), Math.round(j.kF[1] - 5), 4, 4, shade(pants, 0.9)); // cargo pocket
  boot(j.fF, false);

  // ---- head
  const [hx, hy] = j.head;
  // neck
  p.line(j.neck[0], j.neck[1], hx - 1, hy + 4, UC.skinS, 4);
  p.ellipse(hx, hy, 6.4, 7.6, { c: UC.skin, s: UC.skinS, l: "#ffe0c0" });
  p.ellipse(hx - 3.5, hy + 1, 1.6, 2.4, { c: UC.skinS }); // ear
  p.set(hx - 3.5, hy + 1, "#a87a52");
  // jaw shadow / stubble
  p.rect(Math.round(hx - 1), Math.round(hy + 5), 6, 1, "#d6a882");
  // nose
  p.rect(Math.round(hx + 6), Math.round(hy), 2, 2, UC.skin);
  p.set(hx + 7, hy + 2, UC.skinS);
  const face = o.face ?? "calm";
  const ex = Math.round(hx + 3);
  const ey = Math.round(hy - 1);
  if (face === "ouch") {
    // squeezed eye
    p.rect(ex - 1, ey, 3, 1, UC.ink);
    p.set(ex - 1, ey - 1, UC.ink);
    // open mouth
    p.rect(Math.round(hx + 2), Math.round(hy + 3), 3, 3, "#5a1a1a");
    p.rect(Math.round(hx + 2), Math.round(hy + 3), 3, 1, "#ffffff");
  } else {
    p.rect(ex - 1, ey - 1, 3, 2, "#ffffff");
    p.set(ex + 1, ey - 1, UC.ink);
    p.set(ex + 1, ey, UC.ink);
    // brow
    p.line(ex - 2, ey - (face === "grit" || face === "shout" ? 1 : 3), ex + 2, ey - 3, "#5e3b20", 1);
    if (face === "grit") p.rect(Math.round(hx + 2), Math.round(hy + 3), 4, 2, "#ffffff"), p.rect(Math.round(hx + 2), Math.round(hy + 4), 4, 1, UC.skinS);
    else if (face === "shout") p.rect(Math.round(hx + 2), Math.round(hy + 3), 4, 3, "#5a1a1a"), p.rect(Math.round(hx + 2), Math.round(hy + 3), 4, 1, "#ffffff");
    else p.rect(Math.round(hx + 2), Math.round(hy + 4), 3, 1, "#a8684a");
  }

  // ---- helmet
  if (!o.noHelmet) drawHelmetHD(p, s, hx, hy);

  // ---- rifle (stock behind rear hand, bayonet forward)
  const ca = Math.cos(j.gunA);
  const sa = Math.sin(j.gunA);
  const G = (d: number, off = 0): V => [j.hB[0] + ca * d - sa * off, j.hB[1] + sa * d + ca * off];
  // sling (hangs below)
  p.line(...G(-7, 2), ...G(4, 6), "#5e4a2a", 1);
  p.line(...G(4, 6), ...G(17, 2), "#5e4a2a", 1);
  // stock
  quad(G(-10, -1.5), G(-1, -1.5), G(-1, 2.5), G(-10, 3.5), "#8a5a30");
  p.line(...G(-10, 2.5), ...G(-2, 2), "#5e3b20", 1);
  p.line(...G(-9, -1), ...G(-3, -1), "#b07a4c", 1);
  // receiver + bolt
  p.line(...G(-1, 0), ...G(8, 0), "#3a3f48", 3);
  p.set(...G(3, -2), "#9aa3b0");
  p.set(...G(4, -2), "#3a3f48");
  // handguard + barrel
  p.line(...G(8, 0.5), ...G(21, 0.5), "#8a5a30", 2);
  p.line(...G(8, -0.5), ...G(21, -0.5), "#b07a4c", 1);
  p.line(...G(21, 0), ...G(27, 0), "#3a3f48", 2);
  // bayonet
  p.line(...G(26, 0), ...G(35, 0), UC.steel, 2);
  p.line(...G(26, -0.5), ...G(34, -0.5), UC.steelL, 1);
  p.set(...G(36, 0), UC.steelL);

  // ---- front arm (over the rifle) + hands
  const hF = G(15, 0);
  limb(p, T(0.95, 3), j.eF, jacket, jacketS, 6);
  limb(p, j.eF, hF, jacket, jacketS, 5);
  p.ellipse(hF[0], hF[1], 2.3, 2, { c: UC.skin, s: UC.skinS });
  limb(p, j.eB, j.hB, jacketS, shade(jacketS, 0.8), 5);
  p.ellipse(j.hB[0], j.hB[1], 2.3, 2, { c: UC.skin, s: UC.skinS });

  p.outline(UC.ink);
  if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
  return o.dir === -1 ? p.flipX() : p;
};

/** Helmets drawn onto a head at (hx, hy); facing right. */
export const drawHelmetHD = (p: Pix, s: UnitStyle, hx: number, hy: number) => {
  const h = s.helm ?? OLIVE;
  if (s.helmet === "brodie") {
    p.ellipse(hx, hy - 4, 7.5, 5.5, h, -1e9, hy - 4);
    p.rect(Math.round(hx - 12), Math.round(hy - 4), 24, 2, h.s);
    p.rect(Math.round(hx - 12), Math.round(hy - 4), 24, 1, h.c);
    for (let k = 0; k < 6; k++) p.set(hx - 5 + k * 2, hy - 7 - (k % 2), h.s); // net
    p.line(hx + 3, hy - 3, hx + 4, hy + 6, "#5e3b20", 1);
  } else if (s.helmet === "stahl") {
    p.ellipse(hx - 0.5, hy - 3, 8.2, 7, h, -1e9, hy - 2);
    p.poly([[hx - 8.5, hy - 3], [hx - 3, hy - 3], [hx - 4, hy + 4], [hx - 10, hy + 5]], h.c); // flared neck guard
    p.line(hx - 10, hy + 5, hx - 4, hy + 4, h.s, 1);
    p.rect(Math.round(hx - 3), Math.round(hy - 3), 11, 1, h.s); // visor rim
    p.set(hx - 4, hy - 7, h.l);
    p.set(hx - 3, hy - 8, h.l);
    p.line(hx + 3, hy - 2, hx + 3, hy + 6, "#2a2a2a", 1);
  } else {
    // M1 / generic: round dome, rim, helmet net, chin strap
    p.ellipse(hx, hy - 3, 8.5, 7, h, -1e9, hy - 2);
    p.rect(Math.round(hx - 9), Math.round(hy - 2), 19, 2, h.s);
    p.rect(Math.round(hx - 9), Math.round(hy - 2), 19, 1, h.c);
    for (let k = 0; k < 7; k++) p.set(hx - 6 + k * 2, hy - 6 + (k % 2) * 2, h.s);
    p.set(hx - 3, hy - 9, h.l);
    p.set(hx - 2, hy - 9, h.l);
    p.line(hx + 4, hy - 1, hx + 3, hy + 6, "#5e4a2a", 1);
  }
};

/** A loose helmet (for the K.O. flight). */
export const drawLooseHelmet = (s: UnitStyle): Pix => {
  const p = new Pix(28, 20);
  drawHelmetHD(p, s, 14, 13);
  // fill the inside rim dark
  p.rect(6, 12, 16, 1, "#2a2a2a");
  p.outline(UC.ink);
  return p;
};

/** Lying K.O. soldier (sprite, facing right = head to the right). */
export const drawSoldierKO = (style: UnitStyle, frame: number): Pix => {
  const p = new Pix(HD_W, HD_H);
  const pants = shade(style.tunic, 0.78);
  p.line(16, 80, 44, 80, pants, 7);
  p.rect(10, 76, 8, 6, BOOT);
  p.poly([[42, 75], [70, 74], [70, 85], [42, 85]], style.tunic);
  p.line(44, 84, 68, 84, style.tunicS, 2);
  p.ellipse(77, 78, 7, 6.5, { c: UC.skin, s: UC.skinS });
  p.rect(77, 76, 3, 1, UC.ink); // closed eyes
  p.rect(81, 76, 2, 1, UC.ink);
  p.line(28, 86, 60, 86, "#8a5a30", 2); // dropped rifle
  p.outline(UC.ink);
  // dizzy stars
  for (let k = 0; k < 3; k++) {
    const a = frame * 0.3 + (k * Math.PI * 2) / 3;
    const x = Math.round(77 + Math.cos(a) * 10);
    const y = Math.round(66 + Math.sin(a) * 3);
    p.set(x, y, "#f2c14e");
    p.set(x + 1, y, "#fff6c8");
    p.set(x, y - 1, "#f2c14e");
  }
  return p;
};
