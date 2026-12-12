// PIXEL ARENA — procedural side-view beasts (100 % original sprites, drawn in code).
// One quadruped big-cat rig, several species looks. Faces RIGHT; the stage mirrors the right-hand fighter.
import { Pix } from "../../v2/pixel/canvas";
import { drawBear } from "./bears";

export const INK = "#1b1b24";

export type BeastPose = "idle" | "run" | "pounce" | "swipe" | "bite" | "gape" | "hit" | "roar" | "ko" | "jump" | "tuck" | "block" | "rear";
export type Species = "smilodon" | "lion" | "cavebear" | "grizzly";

type Look = {
  fur: string;
  furS: string;
  furL: string;
  belly: string;
  spots?: string;
  mane?: { c: string; s: string; l: string };
  tail: "long" | "stub";
  sabers: boolean;
  bulk: number; // 1 = lion, >1 = heavier build
};

export const LOOKS: Record<"smilodon" | "lion", Look> = {
  smilodon: { fur: "#c79a63", furS: "#8c6a40", furL: "#e6c48e", belly: "#ecd8b0", spots: "#9a7448", tail: "stub", sabers: true, bulk: 1.12 },
  lion: { fur: "#dca64c", furS: "#a8742c", furL: "#f2cc7c", belly: "#f4dca4", mane: { c: "#8a4f1e", s: "#5e3312", l: "#b06a2a" }, tail: "long", sabers: false, bulk: 1 },
};

export const BEAST_W = 84;
export const BEAST_H = 52;
const GROUND = 49;

export type BeastOpts = { species: Species; pose: BeastPose; frame?: number; flash?: boolean };

export const drawBeast = (o: BeastOpts): Pix => {
  if (o.species === "cavebear" || o.species === "grizzly") return drawBear({ species: o.species, pose: o.pose, frame: o.frame, flash: o.flash });
  const L = LOOKS[o.species];
  if (o.pose === "rear") o = { ...o, pose: "roar" }; // cats have no rearing pose
  const f = o.frame ?? 0;
  const pose = o.pose as Exclude<BeastPose, "rear">;
  const p = new Pix(BEAST_W, BEAST_H);
  const fill = (c: string, s?: string, l?: string) => ({ c, s, l });
  const fur = fill(L.fur, L.furS, L.furL);
  const b = L.bulk;

  // --- pose parameters
  const breath = pose === "idle" || pose === "roar" ? Math.round(Math.sin(f * 0.35) * 0.6) : 0;
  let lift = 0; // front of the body raised (pounce / roar)
  let bodyY = 27 + breath;
  let headDX = 0;
  let headDY = 0;
  let mouth = 0; // 0 closed, 1 open, 2 wide
  let eye: "n" | "angry" | "x" | "shut" = "angry";
  const run = pose === "run";
  if (pose === "pounce") {
    lift = 7;
    headDX = 3;
    headDY = -3;
    mouth = 1;
  } else if (pose === "swipe") {
    lift = 3;
    mouth = 1;
  } else if (pose === "bite") {
    headDX = 5;
    headDY = 2;
    mouth = 1;
  } else if (pose === "gape") {
    headDX = 3;
    headDY = -2;
    lift = 2;
    mouth = 2;
  } else if (pose === "roar") {
    headDY = -4;
    headDX = 1;
    mouth = 2;
    lift = 2;
  } else if (pose === "hit") {
    headDX = -3;
    headDY = -2;
    eye = "shut";
    mouth = 1;
  } else if (pose === "ko") {
    eye = "x";
    mouth = 1;
  } else if (pose === "jump") {
    lift = 4;
    headDX = 2;
    headDY = -2;
    mouth = 1;
  } else if (pose === "tuck") {
    headDX = -2;
    headDY = 5;
    bodyY += 2;
  } else if (pose === "block") {
    bodyY += 3;
    headDX = -3;
    headDY = 5;
  }
  if (run) bodyY += Math.round(Math.sin(f * 0.9) * 1);

  const hipX = 26;
  const shX = 54;
  const hipY = bodyY;
  const shY = bodyY - lift;

  // --- tail (behind)
  if (L.tail === "long") {
    const sw = Math.sin(f * 0.25) * 2;
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const x = hipX - 8 - t * 16;
      const y = hipY - 4 + Math.sin(t * Math.PI * 0.9) * 8 - t * t * 10 + sw * t;
      p.rect(x, y, 2, 2, t > 0.6 ? L.furS : L.fur);
    }
    p.ellipse(hipX - 24, hipY - 13 + sw, 2.6, 3, fill(L.mane ? L.mane.s : L.furS));
  } else {
    p.line(hipX - 7, hipY - 5, hipX - 13, hipY - 9, L.furS, 3);
    p.ellipse(hipX - 13, hipY - 9, 1.8, 1.8, fill(L.fur));
  }

  // --- legs: far pair (darker), then near pair after the body
  const leg = (x0: number, y0: number, x1: number, y1: number, c: string, paw: string, w = 4) => {
    p.line(x0, y0, x1, y1 - 1, c, w);
    if (c === L.fur) p.line(x0 - w / 2 + 0.5, y0 + 2, x1 - w / 2 + 0.5, y1 - 2, L.furS, 1); // back-edge shade
    p.ellipse(x1 + 1, y1, 3.4, 1.8, fill(paw));
    // toes
    p.set(x1, y1 + 1, L.furS);
    p.set(x1 + 2, y1 + 1, L.furS);
    p.set(x1 + 3, y1, "#f4ecd8"); // tiny claw tip
  };
  const runPh = (k: number) => (run ? Math.sin(f * 0.9 + k) * 5 : 0);
  const gY = GROUND;
  // hind legs
  const LW = Math.round(5 * b);
  const hindFar = () => {
    if (pose === "jump") leg(hipX + 2, hipY + 3, hipX - 10, hipY + 13, L.furS, L.furS, LW);
    else if (pose === "tuck") leg(hipX + 2, hipY + 3, hipX + 8, hipY + 9, L.furS, L.furS, LW);
    else leg(hipX + 2, hipY + 3, hipX + runPh(0) - 1, gY, L.furS, L.furS, LW);
  };
  const hindNear = () => {
    p.ellipse(hipX, hipY + 2, 7 * b, 8, fur); // thigh
    if (pose === "jump") leg(hipX - 1, hipY + 6, hipX - 14, hipY + 12, L.fur, L.furS, LW);
    else if (pose === "tuck") leg(hipX - 1, hipY + 6, hipX + 6, hipY + 10, L.fur, L.furS, LW);
    else leg(hipX - 1, hipY + 6, hipX - 3 - runPh(2), gY, L.fur, L.furS, LW);
  };
  // front legs
  const frontFar = () => {
    if (pose === "pounce" || pose === "jump") leg(shX + 2, shY + 4, shX + 14, shY + 6, L.furS, L.furS, LW);
    else if (pose === "tuck") leg(shX + 1, shY + 4, shX - 6, shY + 9, L.furS, L.furS, LW);
    else leg(shX + 1, shY + 4, shX + 2 + runPh(3), gY, L.furS, L.furS, LW);
  };
  const frontNear = () => {
    p.ellipse(shX - 1, shY + 3, 7 * b, 9, fur); // shoulder
    if (pose === "pounce" || pose === "jump") leg(shX, shY + 6, shX + 16, shY + 9, L.fur, L.furL, LW);
    else if (pose === "tuck") leg(shX, shY + 6, shX - 8, shY + 10, L.fur, L.furS, LW);
    else if (pose === "swipe" || pose === "block") {
      // raised paw is drawn after the head (see below)
    } else leg(shX - 1, shY + 6, shX - 1 - runPh(5), gY, L.fur, L.furS, LW);
  };

  hindFar();
  frontFar();

  // --- body
  const midY = (hipY + shY) / 2;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = hipX + (shX - hipX) * t;
    const y = hipY + (shY - hipY) * t;
    p.ellipse(x, y, 6, 8.5 * b, fur);
  }
  // belly line
  for (let x = hipX + 2; x < shX - 2; x++) {
    const t = (x - hipX) / (shX - hipX);
    const y = hipY + (shY - hipY) * t + 7 * b;
    p.rect(x, y - 1, 1, 2, L.belly);
  }
  // spots / stripes on the smilodon (subtle)
  if (L.spots)
    for (const [sx, sy] of [[30, -5], [36, -3], [42, -6], [47, -2], [33, 1], [40, 0]] as [number, number][]) {
      const t = (sx - hipX) / (shX - hipX);
      p.rect(sx, Math.round(midY + (shY - hipY) * (t - 0.5) + sy), 2, 1, L.spots);
    }

  hindNear();
  frontNear();
  // muscle definition: thigh + shoulder arcs, elbow
  for (let k = 0; k <= 8; k++) {
    const a = -0.4 + (k / 8) * 1.6;
    p.set(hipX + 3 + Math.cos(a) * 5 * b, hipY + 1 + Math.sin(a) * 6, L.furS);
    p.set(shX + 2 + Math.cos(a + 0.3) * 5 * b, shY + 2 + Math.sin(a + 0.3) * 6, L.furS);
  }
  p.set(hipX - 3, hipY - 3, L.furL);
  p.set(hipX - 2, hipY - 4, L.furL);
  p.set(shX - 4, shY - 4, L.furL);
  p.set(shX - 3, shY - 5, L.furL);
  if (L.spots) {
    // dark dorsal stripe along the spine (Smilodon look)
    for (let x = hipX - 4; x <= shX + 2; x++) {
      const t = (x - hipX) / (shX - hipX);
      const top = hipY + (shY - hipY) * t - 8.5 * b + 1;
      p.rect(x, Math.round(top), 1, 1, L.furS);
    }
  }

  // --- mane (lion) behind head
  const hx = 66 + headDX;
  const hy = shY - 8 + headDY;
  if (L.mane) {
    p.ellipse(hx - 3, hy + 3, 11, 12.5, fill(L.mane.c, L.mane.s, L.mane.l));
    for (let k = 0; k < 9; k++) {
      const ang = Math.PI * 0.5 + (k / 8) * Math.PI * 1.2;
      const r = 12 + (k % 2) * 2;
      p.ellipse(hx - 3 + Math.cos(ang) * r * 0.8, hy + 3 + Math.sin(ang) * r * 0.9, 2.5, 2.5, fill(k % 2 ? L.mane.s : L.mane.c));
    }
    // flowing strands (sway a little) + highlight streaks
    for (let k = 0; k < 14; k++) {
      const ang = Math.PI * 0.45 + (k / 13) * Math.PI * 1.3;
      const r0 = 6;
      const r1 = 12 + (k % 3) * 1.5;
      const sway = Math.sin(f * 0.3 + k) * 0.8;
      p.line(hx - 3 + Math.cos(ang) * r0, hy + 3 + Math.sin(ang) * r0, hx - 3 + Math.cos(ang) * r1 + sway, hy + 3 + Math.sin(ang) * r1, k % 2 ? L.mane.l : L.mane.s);
    }
    // belly fringe
    for (let x = hipX + 10; x < shX - 4; x += 2) p.rect(x, Math.round(hipY + (shY - hipY) * ((x - hipX) / (shX - hipX)) + 7 * b + 1), 1, 2, L.mane.c);
  }

  // --- neck + head
  p.ellipse((shX + hx) / 2 + 1, (shY + hy) / 2 + 2, 7 * b, 7, fur);
  p.ellipse(hx, hy, 8 * b, 7, fur);
  // ear
  p.poly([[hx - 6, hy - 4], [hx - 2, hy - 11], [hx + 1, hy - 5]], L.fur);
  p.poly([[hx - 4, hy - 5], [hx - 2, hy - 9], [hx - 1, hy - 5]], L.furS);
  p.set(hx - 2, hy - 7, "#e8a0a0"); // inner ear
  p.set(hx - 2, hy - 6, "#e8a0a0");
  // forehead + cheek shading
  p.rect(hx - 1, hy - 5, 4, 1, L.furL);
  p.set(hx - 4, hy + 3, L.furS);
  p.set(hx - 3, hy + 4, L.furS);
  if (!L.mane) {
    // cheek ruff (Smilodon)
    for (let k = 0; k < 4; k++) p.set(hx - 5 + k, hy + 5 + (k % 2), L.furL);
  }
  // muzzle + upper jaw
  p.ellipse(hx + 7, hy + 2, 5.5, 3.6, fill(L.furL, L.fur));
  p.rect(hx + 11, hy, 2, 2, "#3a2418"); // nose
  p.set(hx + 11, hy + 2, "#3a2418"); // philtrum
  p.set(hx + 12, hy - 1, L.furS); // nose bridge
  p.set(hx + 10, hy - 1, L.furS);
  // whisker dots + whiskers
  for (const [wx, wy] of [[6, 2], [8, 2], [7, 3]] as [number, number][]) p.set(hx + wx, hy + wy, L.furS);
  for (let k = 0; k < 3; k++) {
    p.set(hx + 13 + k, hy + 2 + k * 0.6, "#fff8e6");
    p.set(hx + 13 + k, hy + 3 + k, "#fff8e6");
  }
  // lower jaw
  const jawOpen = mouth === 0 ? 0 : mouth === 1 ? 3 : 7;
  if (mouth > 0) {
    p.poly([[hx + 1, hy + 4], [hx + 12, hy + 4], [hx + 10, hy + 5 + jawOpen], [hx + 1, hy + 6]], "#5a1a22");
    p.poly([[hx + 1, hy + 6], [hx + 10, hy + 5 + jawOpen], [hx + 9, hy + 7 + jawOpen], [hx, hy + 8]], L.furL);
    // small teeth
    p.set(hx + 10, hy + 4 + jawOpen, "#ffffff");
    p.set(hx + 5, hy + 5 + jawOpen, "#ffffff");
  } else {
    p.ellipse(hx + 5, hy + 6, 5, 2, fill(L.furL));
  }
  // canines
  if (L.sabers) {
    // the signature sabers: long, slightly curved, clearly readable at phone size
    const len = 11;
    for (let i = 0; i <= len; i++) {
      const x = hx + 8 - Math.round((i / len) ** 2 * 2);
      const y = hy + 4 + i;
      p.set(x, y, "#fff8e6");
      if (i < len - 3) p.set(x + 1, y, "#fff8e6");
      if (i < len - 6) p.set(x - 1, y, "#d8c8a4");
    }
  } else {
    p.set(hx + 9, hy + 5, "#ffffff");
    p.set(hx + 10, hy + 5, "#ffffff");
  }
  // eye
  const ex = hx + 2;
  const ey = hy - 2;
  if (eye === "x") {
    p.set(ex - 1, ey - 1, INK);
    p.set(ex + 1, ey + 1, INK);
    p.set(ex + 1, ey - 1, INK);
    p.set(ex - 1, ey + 1, INK);
    p.set(ex, ey, INK);
  } else if (eye === "shut") {
    p.rect(ex - 1, ey, 3, 1, INK);
  } else {
    p.rect(ex - 1, ey + 1, 4, 1, L.furS); // eye socket
    p.set(ex + 3, ey + 1, "#ffffff"); // tear-line highlight
    p.rect(ex, ey - 1, 2, 2, "#f2e24e");
    p.set(ex + 1, ey, INK);
    p.set(ex + 1, ey - 1, INK);
    p.line(ex - 2, ey - 3, ex + 3, ey - 2, INK); // angry brow
  }

  if (pose === "block") {
    // guard: paw raised in front of the face
    const px = shX + 13;
    const py = shY - 4;
    p.line(shX + 1, shY + 5, px, py, L.fur, LW);
    p.ellipse(px + 1, py, 3, 3.4, fill(L.furL, L.fur));
  }
  if (pose === "swipe") {
    const up = Math.floor(f / 2) % 2;
    const px = shX + 20;
    const py = shY - 3 + up * 4;
    p.line(shX + 1, shY + 5, px, py, L.fur, Math.round(5 * b));
    p.ellipse(px + 1, py, 3, 3, fill(L.furL, L.fur));
    for (let k = 0; k < 3; k++) p.rect(px + 4, py - 2 + k * 2, 2, 1, "#ffffff"); // claws
  }

  furTexture(p, L);
  p.outline(INK);
  if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== INK) p.d[i] = "#ffffff";
  return p;
};

/** Hand-pixeled look in code: rim light on top edges, dithered under-shade, sparse fur strokes. */
const furTexture = (p: Pix, L: Look) => {
  const src = p.d.slice();
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? null : src[y * p.w + x]);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const c = at(x, y);
      if (c !== L.fur) continue;
      if (!at(x, y - 1)) p.set(x, y, L.furL); // rim light
      else if (at(x, y + 2) === L.belly || !at(x, y + 2)) {
        if ((x + y) % 2 === 0) p.set(x, y, L.furS); // dither into the shadow side
      } else if (((x * 7 + y * 13) % 23 === 0) && at(x + 1, y) === L.fur) {
        p.set(x, y, L.furS); // fur stroke
        p.set(x + 1, y + 1, L.furS);
      }
    }
};

// ---------------------------------------------------------------------------------------------
// SCHIRI QUAK — the referee frog (channel mascot). Green frog, black/white striped shirt,
// silver whistle on a red cord. Front view, 40 x 44.
export const FROG_W = 40;
export const FROG_H = 44;
export type FrogPose = "idle" | "whistle" | "point" | "cheer";
export type FrogExpr = "normal" | "talk" | "happy" | "shock";

const FC = {
  g: "#5cb84a",
  gS: "#3a8a32",
  gL: "#94dc6a",
  belly: "#d8f0a0",
  white: "#ffffff",
  black: "#26262e",
  red: "#d23c2c",
  silver: "#c9d0da",
  silverS: "#7d8592",
  mouth: "#6a1a2a",
  cheek: "#f39aa0",
};

export const drawFrog = (o: { pose?: FrogPose; expr?: FrogExpr; frame?: number; blink?: boolean } = {}): Pix => {
  const pose = o.pose ?? "idle";
  const expr = o.expr ?? "normal";
  const f = o.frame ?? 0;
  const p = new Pix(FROG_W, FROG_H);
  const cx = 20;
  // legs (wide frog stance)
  p.ellipse(11, 40, 6, 3, { c: FC.g, s: FC.gS });
  p.ellipse(29, 40, 6, 3, { c: FC.g, s: FC.gS });
  p.rect(6, 41, 4, 2, FC.gS);
  p.rect(30, 41, 4, 2, FC.gS);
  // body with referee stripes
  p.ellipse(cx, 32, 10, 9, { c: FC.white });
  for (let x = cx - 10; x <= cx + 10; x++) {
    if (Math.floor((x - cx + 10) / 3) % 2 === 0) continue;
    for (let y = 23; y <= 41; y++) if (p.get(x, y) === FC.white) p.set(x, y, FC.black);
  }
  p.ellipse(cx, 25, 6, 2, { c: FC.black }); // collar
  // arms
  const arm = (x0: number, y0: number, x1: number, y1: number) => {
    p.line(x0, y0, x1, y1, FC.g, 3);
    p.ellipse(x1, y1, 2, 2, { c: FC.gL, s: FC.g });
  };
  const whistleUp = pose === "whistle";
  if (pose === "point") {
    arm(11, 27, 6, 33);
    arm(29, 27, 38, 20);
  } else if (pose === "cheer") {
    arm(11, 27, 5, 16);
    arm(29, 27, 35, 16);
  } else if (whistleUp) {
    arm(11, 27, 6, 33);
    arm(29, 27, 23, 22);
  } else {
    arm(11, 27, 7, 34);
    arm(29, 27, 33, 34);
  }
  // head: wide frog head with eye bumps on top
  p.ellipse(cx, 18, 13, 8, { c: FC.g, s: FC.gS, l: FC.gL });
  for (const ex of [11, 29]) {
    p.ellipse(ex, 10, 5.5, 5.5, { c: FC.g, s: FC.gS, l: FC.gL });
    if (o.blink) p.rect(ex - 3, 10, 6, 1, FC.black);
    else if (expr === "happy") {
      p.line(ex - 3, 11, ex, 8, FC.black);
      p.line(ex, 8, ex + 3, 11, FC.black);
    } else {
      p.ellipse(ex, 10, 3.6, 3.6, { c: FC.white });
      const s = expr === "shock" ? 1 : 2;
      p.rect(ex - (s === 2 ? 1 : 0), 9 + (s === 2 ? 0 : 1), s, s + 1, FC.black);
    }
  }
  p.ellipse(9, 20, 2, 1.2, { c: FC.cheek });
  p.ellipse(31, 20, 2, 1.2, { c: FC.cheek });
  // mouth
  if (whistleUp) {
    // whistle in mouth
    p.rect(cx - 1, 20, 7, 3, FC.silver);
    p.rect(cx - 1, 22, 7, 1, FC.silverS);
    p.rect(cx + 4, 19, 2, 1, FC.silverS);
  } else if (expr === "talk" || expr === "shock") {
    const open = expr === "shock" ? 4 : 1 + (Math.floor(f / 3) % 2) * 2;
    p.ellipse(cx, 21 + open / 2, 6, 1 + open / 2, { c: FC.mouth });
  } else {
    p.line(cx - 8, 20, cx + 8, 20, FC.black);
    if (expr === "happy") {
      p.set(cx - 9, 19, FC.black);
      p.set(cx + 9, 19, FC.black);
    }
  }
  // whistle on cord when not in mouth
  if (!whistleUp) {
    p.line(cx - 4, 25, cx, 29, FC.red);
    p.line(cx + 4, 25, cx, 29, FC.red);
    p.rect(cx - 2, 29, 5, 2, FC.silver);
    p.set(cx + 2, 30, FC.silverS);
  }
  p.outline(INK);
  return p;
};

/** Head-and-shoulders crop of the frog for the dialog portrait. */
export const frogPortrait = (o: { expr?: FrogExpr; frame?: number }): Pix => {
  const full = drawFrog({ pose: "idle", expr: o.expr, frame: o.frame });
  const out = new Pix(32, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 32; x++) out.set(x, y, full.get(x + 4, y + 2));
  return out;
};

/** Head crop of a beast for HUD portraits (faces right). */
export const beastPortrait = (species: Species, pose: BeastPose, frame = 0, flash = false): Pix => {
  const full = drawBeast({ species, pose, frame, flash });
  const out = new Pix(34, 30);
  for (let y = 0; y < 30; y++) for (let x = 0; x < 34; x++) out.set(x, y, full.get(x + 48, y + 4));
  return out;
};
