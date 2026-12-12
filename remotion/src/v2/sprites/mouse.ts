// FELDMARSCHALL FIPS — the series mascot. 100 % original character, drawn procedurally.
// A field mouse general: oversized helmet (swappable per epoch), navy coat with gold epaulettes,
// red cape, toothpick sword. Big round ears = silhouette you recognise at thumbnail size.
import { Pix } from "../pixel/canvas";

export const MC = {
  ink: "#1b1b24",
  fur: "#a39385",
  furS: "#75675c",
  furL: "#cdbfb1",
  pink: "#f3a6b6",
  pinkS: "#c9718a",
  white: "#ffffff",
  coat: "#2f4385",
  coatS: "#1f2c5e",
  coatL: "#4a62b0",
  gold: "#f2c14e",
  goldS: "#b8862b",
  goldL: "#fff0b0",
  red: "#c8392b",
  redS: "#7a1f17",
  redL: "#ee6a55",
  wood: "#e2c482",
  woodS: "#9c7a4b",
  mouth: "#5a1a22",
  whisker: "#d9d0c6",
  hatBlack: "#2a2a33",
  hatBlackL: "#44444f",
  olive: "#5f6e3a",
  oliveS: "#3f4a25",
  oliveL: "#7d8d50",
  steel: "#aeb4bf",
  steelS: "#7a808c",
  steelL: "#e3e7ee",
};

export type MousePose = "idle" | "point" | "cheer" | "shock" | "think";
export type MouseExpr = "normal" | "happy" | "shock" | "angry" | "smug" | "talk";
export type MouseHat = "roman" | "tricorne" | "brodie" | "viking" | "crown" | "greek" | "none";

export const MOUSE_W = 40;
export const MOUSE_H = 42;

export type MouseOpts = { pose?: MousePose; expr?: MouseExpr; hat?: MouseHat; frame?: number; blink?: boolean };

export const drawMouse = (o: MouseOpts = {}): Pix => {
  const pose = o.pose ?? "idle";
  const expr = o.expr ?? "normal";
  const hat = o.hat ?? "roman";
  const f = o.frame ?? 0;
  const p = new Pix(MOUSE_W, MOUSE_H);
  const cx = 20;

  // ---- tail (behind everything), sways
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = 25 + t * 13;
    const y = 37 - Math.sin(t * Math.PI) * 6 + Math.sin(f * 0.18 + t * 5) * 1.6 * t;
    p.set(x, y, t > 0.85 ? MC.pinkS : MC.pink);
    if (t < 0.4) p.set(x, y + 1, MC.pinkS);
  }

  // ---- cape
  const capeSway = Math.sin(f * 0.12) * 1.2;
  p.poly([[13, 25], [27, 25], [31 + capeSway, 39], [9 + capeSway, 39]], MC.red);
  p.poly([[24, 25], [27, 25], [31 + capeSway, 39], [27 + capeSway, 39]], MC.redS);
  p.poly([[13, 25], [15, 25], [12 + capeSway, 39], [9 + capeSway, 39]], MC.redL);

  // ---- feet
  p.ellipse(15.5, 39.5, 3, 1.6, { c: MC.furS });
  p.ellipse(24.5, 39.5, 3, 1.6, { c: MC.furS });

  // ---- body / coat
  p.ellipse(cx, 33, 6.5, 6.5, { c: MC.coat, s: MC.coatS, l: MC.coatL });
  p.rect(cx - 1, 27, 2, 12, MC.coatS); // coat opening
  for (const by of [28.5, 31.5, 34.5]) {
    p.set(cx - 2, by, MC.gold);
    p.set(cx + 1, by, MC.gold);
  }
  p.rect(cx - 6, 34, 12, 1, MC.goldS); // belt
  p.set(cx, 34, MC.goldL);
  // epaulettes with fringe
  for (const ex of [13.5, 26.5]) {
    p.ellipse(ex, 27, 2.6, 1.6, { c: MC.gold, s: MC.goldS, l: MC.goldL });
    p.set(ex - 1.5, 29, MC.goldS);
    p.set(ex, 29, MC.goldS);
    p.set(ex + 1.5, 29, MC.goldS);
  }

  // ---- arms + sword
  const arm = (x0: number, y0: number, x1: number, y1: number) => {
    p.line(x0, y0, x1, y1, MC.coat, 2);
    p.ellipse(x1, y1, 1.7, 1.7, { c: MC.fur, s: MC.furS });
  };
  const sword = (x0: number, y0: number, x1: number, y1: number) => {
    p.line(x0, y0, x1, y1, MC.wood, 1);
    p.set(x1, y1, MC.white);
    p.line(x0 - 1, y0 + 1, x0 + 1, y0 - 1, MC.woodS, 1); // tiny guard
  };
  if (pose === "idle" || pose === "think") {
    if (pose === "think") arm(14, 28, 17, 22); // paw at chin
    else arm(14, 28, 12, 34);
    arm(26, 28, 28, 34);
    sword(28, 33, 31, 24);
  } else if (pose === "point") {
    arm(14, 28, 12, 34);
    arm(26, 28, 33, 23);
    sword(33, 23, 39, 17);
  } else if (pose === "cheer") {
    arm(14, 28, 10, 20);
    arm(26, 28, 30, 20);
    sword(30, 20, 31, 9);
  } else if (pose === "shock") {
    arm(14, 28, 8, 25);
    arm(26, 28, 32, 25);
  }

  // ---- ears (big & round)
  for (const ex of [9, 31]) {
    p.ellipse(ex, 12, 6, 6, { c: MC.fur, s: MC.furS, l: MC.furL });
    p.ellipse(ex + (ex < cx ? 0.5 : -0.5), 12.5, 3.6, 3.8, { c: MC.pink, s: MC.pinkS });
  }

  // ---- head
  p.ellipse(cx, 19, 10.5, 9, { c: MC.fur, s: MC.furS, l: MC.furL });
  p.ellipse(cx, 22, 5.5, 3.6, { c: MC.furL }); // muzzle
  p.ellipse(12.5, 21, 1.8, 1, { c: MC.pink }); // blush
  p.ellipse(27.5, 21, 1.8, 1, { c: MC.pink });

  // nose
  p.rect(cx - 1, 19, 2, 1, MC.pinkS);
  p.rect(cx - 1, 18, 2, 1, MC.pink);

  // eyes
  const eyeY = 15;
  const L = 14;
  const R = 23;
  const blink = o.blink;
  const eye = (x: number, kind: string) => {
    if (blink || kind === "closed") {
      p.rect(x, eyeY + 2, 3, 1, MC.ink);
      return;
    }
    if (kind === "happy") {
      p.set(x, eyeY + 2, MC.ink);
      p.set(x + 1, eyeY + 1, MC.ink);
      p.set(x + 2, eyeY + 2, MC.ink);
      p.set(x + 3, eyeY + 3, MC.ink);
      p.set(x - 1, eyeY + 3, MC.ink);
      return;
    }
    if (kind === "shock") {
      p.rect(x - 1, eyeY - 1, 5, 5, MC.white);
      p.rect(x + 1, eyeY + 1, 1, 2, MC.ink);
      return;
    }
    p.rect(x, eyeY, 3, 4, MC.ink);
    p.set(x, eyeY, MC.white);
    p.set(x + 1, eyeY, MC.white);
    p.set(x + 2, eyeY + 3, "#3a3a4a");
  };
  const ek = expr === "happy" ? "happy" : expr === "shock" ? "shock" : "n";
  eye(L, expr === "smug" ? "closed" : ek);
  eye(R, ek);
  if (expr === "angry") {
    p.line(L - 1, eyeY - 2, L + 3, eyeY - 1, MC.ink);
    p.line(R + 4, eyeY - 2, R, eyeY - 1, MC.ink);
  }
  if (expr === "smug") p.line(R - 1, eyeY - 2, R + 3, eyeY - 2, MC.ink);

  // mouth + buck teeth
  if (expr === "talk" || expr === "shock") {
    const open = expr === "shock" ? 3 : 1 + (Math.floor(f / 3) % 2);
    p.rect(cx - 2, 21, 4, open + 1, MC.mouth);
    p.rect(cx - 1, 21, 2, 1, MC.white);
  } else {
    p.set(cx - 2, 20, MC.ink);
    p.set(cx + 1, 20, MC.ink);
    p.rect(cx - 1, 21, 2, 2, MC.white);
    if (expr === "happy" || expr === "smug") {
      p.set(cx - 3, 19, MC.ink);
      p.set(cx + 2, 19, MC.ink);
    }
  }

  // ---- hat (swap per epoch)
  if (hat === "roman") {
    p.ellipse(cx, 12, 9.5, 6.5, { c: MC.gold, s: MC.goldS, l: MC.goldL }, -1e9, 12);
    p.rect(cx - 10, 12, 20, 2, MC.goldS);
    p.rect(cx - 10, 12, 20, 1, MC.gold);
    p.rect(cx - 10, 14, 2, 4, MC.goldS); // cheek guards
    p.rect(cx + 8, 14, 2, 4, MC.goldS);
    p.ellipse(cx, 4.5, 3, 5, { c: MC.red, s: MC.redS, l: MC.redL }); // crest
    p.rect(cx - 1, 1, 2, 7, MC.red);
    p.set(cx - 1, 2, MC.redL);
  } else if (hat === "tricorne") {
    p.poly([[7, 13], [33, 13], [29, 6], [20, 3], [11, 6]], MC.hatBlack);
    p.poly([[11, 6], [20, 3], [20, 6]], MC.hatBlackL);
    p.line(7, 13, 33, 13, MC.gold);
    p.ellipse(26, 9, 1.6, 1.6, { c: MC.red }); // cockade
  } else if (hat === "brodie") {
    p.ellipse(cx, 12, 13, 2.6, { c: MC.oliveS });
    p.ellipse(cx, 11, 8, 5.5, { c: MC.olive, s: MC.oliveS, l: MC.oliveL }, -1e9, 11);
  } else if (hat === "viking") {
    // historically accurate: no horns — round spangenhelm with nose guard
    p.ellipse(cx, 12, 9.5, 7, { c: MC.steel, s: MC.steelS, l: MC.steelL }, -1e9, 13);
    p.rect(cx - 10, 13, 20, 1, MC.steelS);
    p.rect(cx - 0.5, 6, 1, 8, MC.steelS);
    p.rect(cx - 0.5, 14, 1, 4, MC.steelS); // nasal
  } else if (hat === "greek") {
    // bronze hoplite helmet with a wide red horsehair crest running front to back
    p.ellipse(cx, 12, 9.5, 7, { c: MC.gold, s: MC.goldS, l: MC.goldL }, -1e9, 13);
    p.rect(cx - 10, 12, 3, 7, MC.goldS); // long cheek pieces
    p.rect(cx + 7, 12, 3, 7, MC.goldS);
    p.rect(cx - 10, 12, 20, 1, MC.gold);
    p.rect(cx - 1, 6, 2, 3, MC.goldS); // crest holder
    p.ellipse(cx, 3.5, 9, 3.2, { c: MC.red, s: MC.redS, l: MC.redL });
    p.rect(cx - 8, 5, 16, 1, MC.redS);
    for (const sx of [-6, -2, 2, 6]) p.set(cx + sx, 2, MC.redL);
  } else if (hat === "crown") {
    p.rect(cx - 7, 7, 14, 5, MC.gold);
    for (const sx of [-7, -3, 1, 5]) p.poly([[cx + sx, 7], [cx + sx + 2, 7], [cx + sx + 1, 3]], MC.gold);
    p.rect(cx - 7, 11, 14, 1, MC.goldS);
    p.set(cx - 4, 9, MC.red);
    p.set(cx + 3, 9, "#3d6fd9");
  }

  p.outline(MC.ink);

  // whiskers on top of outline
  p.line(11, 22, 6, 21, MC.whisker);
  p.line(11, 23, 6, 24, MC.whisker);
  p.line(29, 22, 34, 21, MC.whisker);
  p.line(29, 23, 34, 24, MC.whisker);

  // shock sweat drop
  if (expr === "shock") {
    p.set(31, 16, "#8fd3ff");
    p.set(31, 17, "#8fd3ff");
    p.set(30, 17, "#5aa8e0");
  }
  return p;
};

/** Head-and-shoulders crop for dialog portraits. */
export const mousePortrait = (o: MouseOpts = {}): Pix => {
  const full = drawMouse({ ...o, pose: "idle" });
  const out = new Pix(36, 32);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 36; x++) out.d[y * 36 + x] = full.get(x + 2, y);
  return out;
};
