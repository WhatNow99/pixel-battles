// PIXEL ARENA — procedural side-view bears (Höhlenbär, Grizzly). Same canvas + ground row as the cats
// (84 x 52, paws on row 49, head on the right) so the stage, HUD portraits and hit points just work.
import { Pix } from "../../v2/pixel/canvas";
import type { BeastPose } from "./beasts";

const INK = "#1b1b24";

export type BearSpecies = "cavebear" | "grizzly";

type BearLook = { fur: string; furS: string; furL: string; snout: string; claw: string; tips?: string; dome: boolean; bulk: number };

export const BEAR_LOOKS: Record<BearSpecies, BearLook> = {
  // Ursus spelaeus: darker, huge domed forehead, heavier
  cavebear: { fur: "#5e3e28", furS: "#3c2617", furL: "#82593c", snout: "#7a5a44", claw: "#d8c8a4", dome: true, bulk: 1.12 },
  // Ursus arctos horribilis: lighter brown, silver-tipped ("grizzled") hump, long pale claws
  grizzly: { fur: "#8c5c34", furS: "#5f3c20", furL: "#b47e4a", snout: "#c49a6a", claw: "#f4ecd8", tips: "#e0c49a", dome: false, bulk: 1 },
};

const W = 84;
const H = 52;
const GROUND = 49;

export const drawBear = (o: { species: BearSpecies; pose: BeastPose; frame?: number; flash?: boolean }): Pix => {
  const L = BEAR_LOOKS[o.species];
  const f = o.frame ?? 0;
  const pose = o.pose;
  const p = new Pix(W, H);
  const F = (c: string, s?: string, l?: string) => ({ c, s, l });
  const fur = F(L.fur, L.furS, L.furL);
  const b = L.bulk;
  const LW = Math.round(7 * b);

  const leg = (x0: number, y0: number, x1: number, y1: number, c: string, w = LW) => {
    p.line(x0, y0, x1, y1 - 1, c, w);
    if (c === L.fur) p.line(x0 - w / 2 + 0.5, y0 + 2, x1 - w / 2 + 0.5, y1 - 2, L.furS, 1);
    p.ellipse(x1 + 1.5, y1, 4.2, 2, F(L.furS));
    for (let k = 0; k < 3; k++) p.rect(x1 + 4 + (k === 1 ? 1 : 0), y1 - 1 + k, 2, 1, L.claw); // claws
  };

  const head = (hx: number, hy: number, mouth: number, eye: "angry" | "shut" | "x") => {
    p.ellipse(hx - 4, hy - 6, 2.8, 2.8, F(L.fur, L.furS)); // round ear
    p.set(hx - 4, hy - 6, L.furS);
    p.ellipse(hx, hy, 8 * b, 7, fur);
    if (L.dome) p.ellipse(hx + 2, hy - 4, 5.5, 3.6, F(L.furL, L.fur)); // domed forehead
    p.ellipse(hx + 8, hy + 2, 6, 3.6, F(L.snout, L.fur));
    p.rect(hx + 13, hy, 2, 2, INK); // nose
    p.set(hx + 12, hy - 1, L.furS);
    const jaw = mouth === 0 ? 0 : mouth === 1 ? 3 : 6;
    if (mouth > 0) {
      p.poly([[hx + 2, hy + 4], [hx + 13, hy + 4], [hx + 11, hy + 5 + jaw], [hx + 2, hy + 6]], "#5a1a22");
      p.poly([[hx + 2, hy + 6], [hx + 11, hy + 5 + jaw], [hx + 10, hy + 7 + jaw], [hx + 1, hy + 8]], L.snout);
      p.set(hx + 11, hy + 4, "#ffffff");
      p.set(hx + 11, hy + 5, "#ffffff");
      p.set(hx + 10, hy + 4 + jaw, "#ffffff");
      p.set(hx + 6, hy + 5 + jaw, "#ffffff");
    } else p.ellipse(hx + 6, hy + 6, 5, 1.6, F(L.snout));
    const ex = hx + 3;
    const ey = hy - 2;
    if (eye === "x") {
      for (const [dx, dy] of [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]]) p.set(ex + dx, ey + dy, INK);
    } else if (eye === "shut") p.rect(ex - 1, ey, 3, 1, INK);
    else {
      p.rect(ex, ey - 1, 2, 2, INK);
      p.set(ex, ey - 1, "#ffffff");
      p.line(ex - 2, ey - 3, ex + 3, ey - 2, INK);
    }
  };

  // ---------- REAR: standing tall on the hind legs (stomp / giant-paw wind-up / victory)
  if (pose === "rear") {
    const sway = Math.sin(f * 0.4) * 1;
    leg(30, 38, 28, GROUND, L.furS);
    p.ellipse(34, 38, 8 * b, 8, fur);
    leg(34, 40, 36, GROUND, L.fur);
    p.line(26, 40, 21, 43, L.furS, 3); // stub tail
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      p.ellipse(34 + t * 8, 38 - t * 22, 9 * b, 8, fur);
    }
    p.ellipse(38, 18, 7, 5, F(L.furL, L.fur)); // chest
    // far arm raised high behind the head (wind-up), then head, then near arm forward at chest height
    leg(38, 16, 30 - sway, 3, L.furS, 6);
    head(50, 11, 2, "angry");
    leg(42, 22, 62 + sway, 22, L.fur, 6);
    return finish(p, L, o.flash);
  }

  // ---------- quadruped poses
  let lift = 0;
  let bodyY = 26 + (pose === "idle" ? Math.round(Math.sin(f * 0.3) * 0.6) : 0);
  let headDX = 0;
  let headDY = 0;
  let mouth = 0;
  let eye: "angry" | "shut" | "x" = "angry";
  const run = pose === "run";
  if (pose === "pounce" || pose === "jump") [lift, headDX, headDY, mouth] = [7, 3, -3, 1];
  else if (pose === "swipe") [lift, mouth] = [4, 1];
  else if (pose === "bite") [headDX, headDY, mouth] = [5, 2, 1];
  else if (pose === "gape" || pose === "roar") [headDX, headDY, mouth, lift] = [2, -3, 2, 3];
  else if (pose === "hit") [headDX, headDY, eye, mouth] = [-3, -2, "shut", 1];
  else if (pose === "ko") [eye, mouth] = ["x", 1];
  else if (pose === "tuck") [headDX, headDY, bodyY] = [-2, 5, bodyY + 2];
  else if (pose === "block") [bodyY, headDX, headDY] = [bodyY + 3, -3, 5];
  if (run) bodyY += Math.round(Math.sin(f * 0.9));

  const hipX = 24;
  const shX = 52;
  const hipY = bodyY;
  const shY = bodyY - lift;
  const runPh = (k: number) => (run ? Math.sin(f * 0.9 + k) * 5 : 0);

  // stub tail
  p.line(hipX - 9, hipY - 4, hipX - 13, hipY - 6, L.furS, 3);
  // far legs
  if (pose === "jump") leg(hipX + 3, hipY + 3, hipX - 9, hipY + 13, L.furS);
  else if (pose === "tuck") leg(hipX + 3, hipY + 3, hipX + 8, hipY + 10, L.furS);
  else leg(hipX + 3, hipY + 3, hipX + runPh(0), GROUND, L.furS);
  if (pose === "pounce" || pose === "jump") leg(shX + 2, shY + 4, shX + 14, shY + 6, L.furS);
  else if (pose === "tuck") leg(shX + 2, shY + 4, shX - 6, shY + 10, L.furS);
  else leg(shX + 2, shY + 4, shX + 2 + runPh(3), GROUND, L.furS);

  // body (bulky barrel) + shoulder hump
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    p.ellipse(hipX + (shX - hipX) * t, hipY + (shY - hipY) * t, 7, 10.5 * b, fur);
  }
  p.ellipse(shX - 6, shY - 8, 9, 6, fur); // hump
  if (L.tips)
    for (let k = 0; k < 26; k++) {
      const x = shX - 16 + ((k * 7) % 20);
      const y = shY - 13 + ((k * 5) % 8);
      if (p.get(x, y) && p.get(x, y - 2)) p.set(x, y, L.tips);
    }

  // near legs
  p.ellipse(hipX, hipY + 3, 8 * b, 9, fur);
  if (pose === "jump") leg(hipX - 1, hipY + 7, hipX - 14, hipY + 12, L.fur);
  else if (pose === "tuck") leg(hipX - 1, hipY + 7, hipX + 6, hipY + 11, L.fur);
  else leg(hipX - 1, hipY + 7, hipX - 2 - runPh(2), GROUND, L.fur);
  p.ellipse(shX - 1, shY + 3, 8 * b, 10, fur);
  if (pose === "pounce" || pose === "jump") leg(shX, shY + 7, shX + 16, shY + 9, L.fur);
  else if (pose === "tuck") leg(shX, shY + 7, shX - 8, shY + 11, L.fur);
  else if (pose !== "swipe" && pose !== "block") leg(shX - 1, shY + 7, shX - 1 - runPh(5), GROUND, L.fur);

  // muscle arcs
  for (let k = 0; k <= 8; k++) {
    const a = -0.4 + (k / 8) * 1.6;
    p.set(hipX + 3 + Math.cos(a) * 6, hipY + 2 + Math.sin(a) * 7, L.furS);
    p.set(shX + 2 + Math.cos(a + 0.3) * 6, shY + 3 + Math.sin(a + 0.3) * 7, L.furS);
  }

  // head (bears carry it low, in line with the hump)
  const hx = 68 + headDX;
  const hy = shY - 3 + headDY;
  p.ellipse((shX + hx) / 2, (shY + hy) / 2 + 1, 8 * b, 8, fur); // thick neck
  head(hx, hy, mouth, eye);

  // raised paw (swipe) / guard (block)
  if (pose === "swipe" || pose === "block") {
    const up = pose === "swipe" ? Math.floor(f / 2) % 2 : 0;
    const px = shX + (pose === "swipe" ? 22 : 14);
    const py = shY - (pose === "swipe" ? 12 : 4) + up * 5;
    p.line(shX + 1, shY + 5, px, py, L.fur, LW);
    p.ellipse(px + 1, py, 4, 4, F(L.furL, L.fur));
    for (let k = 0; k < 4; k++) p.rect(px + 5, py - 3 + k * 2, 3, 1, L.claw);
  }
  return finish(p, L, o.flash);
};

/** Rim light, dithered shadow, fur strokes, outline (+ white flash on hit). */
const finish = (p: Pix, L: BearLook, flash?: boolean) => {
  const src = p.d.slice();
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? null : src[y * p.w + x]);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      if (at(x, y) !== L.fur) continue;
      if (!at(x, y - 1)) p.set(x, y, L.tips ?? L.furL);
      else if (!at(x, y + 2)) {
        if ((x + y) % 2 === 0) p.set(x, y, L.furS);
      } else if ((x * 7 + y * 13) % 19 === 0) {
        p.set(x, y, L.furS);
        p.set(x + 1, y + 1, L.furS);
      }
    }
  p.outline(INK);
  if (flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== INK) p.d[i] = "#ffffff";
  return p;
};
