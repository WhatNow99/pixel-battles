// Cross-section view ("ant farm"): the jungle surface on top, the earth cut open below with tunnels and rooms.
// Same 240 x 427 coordinate space as the board, so Fips keys, pops and blasts use board units.
// Details are drawn on a half-unit grid (0.5 board px), so camera close-ups (zoom ~2) still look like crisp pixel art.
import React from "react";
import { P } from "../../lib/palette";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL } from "../../fonts";
import { PopBurst } from "../../components/Fx";
import { SectionSpec, SecFigure, SecCallout, WH } from "../types";

const X0 = -70; // draw beyond the world so close-ups at the edges never show void
const X1 = 310;
const OUT = "#1a0f07"; // dug edge
const TUBE = "#2b1b0e";
const TUBE_HI = "#3a2616";
const TUBE_FLOOR = "#4a3220";
const WOOD = "#7a4f2c";
const WOOD_HI = "#a8743e";
const WOOD_D = "#4e321b";
// Cu Chi soil: thin dark topsoil, then red-brown laterite clay that hardens in air (ideal for tunnels)
const EARTH = ["#4e331d", "#8a4a2c", "#7a4026", "#66371f", "#52301b"];
const EARTH_SPECK = ["#6a4428", "#a35a36", "#93502f", "#7a4529", "#633a22"];

type R = React.ReactNode[];
const rect = (out: R, k: string, x: number, y: number, w: number, h: number, fill: string, op?: number) =>
  out.push(<rect key={k} x={x} y={y} width={w} height={h} fill={fill} opacity={op} />);

const figPos = (fg: SecFigure, f: number) => ({
  x: kf(f, fg.path.map((p) => ({ f: p.f, v: p.x }))),
  y: kf(f, fg.path.map((p) => ({ f: p.f, v: p.y }))),
});
const visible = (fg: SecFigure, f: number) => !((fg.from !== undefined && f < fg.from) || (fg.to !== undefined && f > fg.to));

// ---------------------------------------------------------------- figures
const LOOK = {
  vc: { cloth: "#26262e", hi: "#3c3c4a", dark: "#18181e", hat: "#6b6a4a", hatD: "#4f4e36", boots: "#7a5a3a", belt: "#18181e" },
  us: { cloth: "#5f6e3a", hi: "#7a8c4c", dark: "#3f4a25", hat: "#55633a", hatD: "#3f4a25", boots: "#2a2420", belt: "#3a2a1a" },
};
const HAIR = "#1a1410";
const EYE = "#1b1b24";
const SKIN_D = "#d8a47a";

/** Side-view people on a half-unit grid. (x, y) = feet. */
const Figure: React.FC<{ fg: SecFigure; frame: number }> = ({ fg, frame }) => {
  if (!visible(fg, frame)) return null;
  const { x, y } = figPos(fg, frame);
  const prev = figPos(fg, frame - 2);
  const moving = Math.abs(prev.x - x) + Math.abs(prev.y - y) > 0.05;
  const face = fg.face ?? (prev.x > x + 0.01 ? -1 : 1);
  const step = moving ? Math.floor(frame / 5) % 2 : 0;
  const X = Math.round(x * 2) / 2;
  const Y = Math.round(y * 2) / 2;
  const c = LOOK[fg.side];
  const us = fg.side === "us";
  const out: R = [];
  let n = 0;
  // r(dx, dy, w, h) in half units relative to the feet, mirrored by face
  const r = (dx: number, dy: number, w: number, h: number, fill: string, op?: number) => {
    const ddx = face > 0 ? dx : -dx - w;
    out.push(<rect key={n++} x={X + ddx * 0.5} y={Y + dy * 0.5} width={w * 0.5} height={h * 0.5} fill={fill} opacity={op} />);
  };
  const headgear = (hx: number, hy: number) => {
    // hx, hy = top-left of the 5x5 head
    if (us && (fg.cap || fg.light)) {
      r(hx, hy - 2, 5, 2, c.dark);
      r(hx + 4, hy - 1, 3, 1, c.dark);
    } else if (us) {
      r(hx - 1, hy - 3, 7, 3, c.hat);
      r(hx, hy - 3, 2, 1, "#6c7d48");
      r(hx - 2, hy - 1, 9, 1, c.hatD);
    } else {
      r(hx - 2, hy - 1, 9, 1, c.hat);
      r(hx, hy - 3, 5, 2, c.hat);
      r(hx, hy - 1, 5, 1, c.hatD);
    }
  };
  const pose = moving ? (Math.abs(prev.y - y) > Math.abs(prev.x - x) ? "climb" : "walk") : fg.pose ?? "stand";

  if (fg.crawl) {
    const s = step;
    r(-13, -3 + s, 5, 2, c.dark); // legs
    r(-15, -3 + s, 2, 2, c.boots);
    r(-11, -2 - s, 4, 2, c.dark);
    r(-8, -6, 12, 5, c.cloth); // torso
    r(-8, -6, 12, 1, c.hi);
    if (!us) {
      r(2, -6, 2, 2, "#c9c0a0");
      r(3, -5, 1, 1, "#8a3a32");
    } else r(-8, -2, 12, 1, c.belt);
    if (fg.carry) {
      r(-7, -9, 7, 3, "#c9a663");
      r(-7, -8, 7, 1, "#a8843e");
      r(-6, -10, 5, 1, "#8a4a2c");
    }
    r(3, -2, 4 + (s ? 1 : 0), 2, c.cloth); // forearm
    r(7 + (s ? 1 : 0), -2, 2, 2, P.skin);
    r(4, -10, 5, 5, P.skin); // head
    r(4, -10, 1, 5, SKIN_D);
    r(7, -9, 1, 1, EYE);
    if (!us) r(4, -10, 2, 2, HAIR);
    headgear(4, -10);
    if (fg.light) {
      r(9 + (s ? 1 : 0), -2, 3, 2, "#c9ced6");
      r(11 + (s ? 1 : 0), -2, 1, 2, "#fff3b0");
      const bx = X + face * 6;
      out.push(<polygon key="beam" points={`${bx},${Y - 1.5} ${bx + face * 38},${Y - 9} ${bx + face * 38},${Y + 4}`} fill="#fff3b0" opacity={0.28} />);
      out.push(<polygon key="beam2" points={`${bx},${Y - 1.5} ${bx + face * 24},${Y - 5} ${bx + face * 24},${Y + 1.5}`} fill="#fff8d0" opacity={0.3} />);
    }
    return <g>{out}</g>;
  }

  if (pose === "sleep") {
    // hammock between two hooks, sleeper lying in it, little "z"s
    for (let i = -18; i <= 18; i++) {
      const sag = (1 - (i / 18) ** 2) * 6;
      out.push(<rect key={`hm${i}`} x={X + i * 0.5} y={Y - 12 + sag * 0.5} width={0.5} height={1} fill="#c9b78f" />);
    }
    out.push(<rect key="hk1" x={X - 9.5} y={Y - 13} width={0.5} height={1.5} fill={WOOD_D} />);
    out.push(<rect key="hk2" x={X + 9} y={Y - 13} width={0.5} height={1.5} fill={WOOD_D} />);
    r(-9, -20, 13, 3, c.cloth);
    r(-9, -20, 13, 1, c.hi);
    r(-13, -19, 4, 2, c.dark);
    r(4, -22, 5, 4, P.skin);
    r(4, -22, 5, 1, HAIR);
    r(6, -20, 2, 1, EYE);
    const zt = (frame % 60) / 60;
    out.push(
      <text key="z" x={X + 3 + zt * 4} y={Y - 14 - zt * 8} fontFamily={FONT_SMALL} fontSize={3.5} fill="#f2e6c4" opacity={1 - zt}>
        z
      </text>,
    );
    return <g>{out}</g>;
  }

  if (pose === "sit") {
    r(-3, -4, 8, 3, c.dark); // folded legs
    r(4, -2, 2, 2, c.boots);
    r(-3, -13, 7, 9, c.cloth);
    r(-3, -13, 2, 9, c.hi);
    if (!us) {
      r(-2, -14, 5, 2, "#c9c0a0");
      r(-1, -14, 1, 1, "#8a3a32");
      r(1, -13, 1, 1, "#8a3a32");
    }
    const a = Math.floor(frame / 9) % 2;
    r(3, -11 + a, 5, 2, c.cloth); // stirring arm
    r(8, -11 + a, 2, 2, P.skin);
    r(-2, -19, 5, 5, P.skin);
    r(-2, -19, 1, 5, SKIN_D);
    r(2, -17, 1, 1, EYE);
    if (!us) r(-2, -19, 5, 1, HAIR);
    headgear(-2, -19);
    return <g>{out}</g>;
  }

  if (pose === "dig") {
    // kneeling, swinging a short hoe at the tunnel face
    const a = Math.floor(frame / 7) % 2;
    r(-5, -5, 8, 4, c.dark);
    r(-7, -2, 3, 2, c.boots);
    r(-3, -14, 7, 9, c.cloth);
    r(-3, -14, 2, 9, c.hi);
    if (!us) {
      r(-1, -15, 5, 2, "#c9c0a0");
      r(0, -15, 1, 1, "#8a3a32");
    }
    r(2, -20, 5, 5, P.skin);
    r(2, -20, 1, 5, SKIN_D);
    r(5, -18, 1, 1, EYE);
    if (!us) r(2, -20, 5, 1, HAIR);
    headgear(2, -20);
    if (a) {
      r(4, -18, 4, 2, c.cloth);
      r(8, -19, 2, 2, P.skin);
      r(9, -27, 1, 9, WOOD);
      r(9, -28, 4, 1, "#8a8f99");
      r(12, -28, 1, 2, "#8a8f99");
    } else {
      r(5, -12, 5, 2, c.cloth);
      r(10, -12, 2, 2, P.skin);
      r(11, -12, 6, 1, WOOD);
      r(16, -12, 1, 5, "#8a8f99");
      r(17, -8, 1, 1, "#c9ced6");
      [0, 1, 2].forEach((k) => r(15 - k * 2 - (frame % 7), -4 - k - ((frame % 7) % 3), 1, 1, k % 2 ? "#a35a36" : "#8a4a2c"));
    }
    return <g>{out}</g>;
  }

  if (pose === "climb") {
    const a = Math.floor(frame / 5) % 2;
    r(-3, -10 + (a ? -1 : 0), 2, 9, c.dark);
    r(1, -10 + (a ? 0 : -1), 2, 9, c.dark);
    r(-3, -2 + (a ? -1 : 0), 2, 2, c.boots);
    r(1, -2 + (a ? 0 : -1), 2, 2, c.boots);
    r(-4, -19, 8, 9, c.cloth);
    r(-4, -19, 8, 1, c.hi);
    r(-6, -27 + (a ? 0 : 2), 2, 9, c.cloth);
    r(4, -27 + (a ? 2 : 0), 2, 9, c.cloth);
    r(-6, -29 + (a ? 0 : 2), 2, 2, P.skin);
    r(4, -29 + (a ? 2 : 0), 2, 2, P.skin);
    r(-2, -24, 5, 5, us ? c.dark : HAIR); // back of the head
    if (us && !fg.light && !fg.cap) r(-3, -26, 7, 3, c.hat);
    if (fg.light) r(4, -30 + (a ? 2 : 0), 2, 1, "#fff3b0");
    return <g>{out}</g>;
  }

  // stand / walk / point
  const s = pose === "walk" ? step : 0;
  r(-3 - s, -10, 2, 9, c.dark);
  r(1 + s, -10, 2, 9, c.dark);
  r(-3 - s, -1, 3, 1, c.boots);
  r(1 + s, -1, 3, 1, c.boots);
  r(-4, -19, 8, 9, c.cloth);
  r(-4, -19, 2, 9, c.hi);
  if (us) {
    r(-4, -11, 8, 1, c.belt);
    r(1, -17, 2, 2, c.dark); // pocket
  } else {
    r(-3, -20, 6, 2, "#c9c0a0"); // checked scarf
    r(-2, -20, 1, 1, "#8a3a32");
    r(0, -19, 1, 1, "#8a3a32");
    r(2, -20, 1, 1, "#8a3a32");
  }
  r(-5, -18, 2, 7, c.dark); // back arm
  if (pose === "point") {
    r(3, -21, 6, 2, c.cloth);
    r(9, -22, 2, 2, P.skin);
  } else {
    r(3 - s, -18, 2, 7, c.cloth);
    r(3 - s, -11, 2, 2, P.skin);
  }
  r(-2, -25, 5, 5, P.skin);
  r(-2, -25, 1, 5, SKIN_D);
  r(2, -23, 1, 1, EYE);
  if (!us) {
    r(-2, -25, 5, 1, HAIR);
    r(-2, -24, 1, 2, HAIR);
  }
  headgear(-2, -25);
  if (fg.carry) {
    r(-6, -24, 5, 5, "#d8c8a0");
    r(-6, -24, 5, 1, "#a8946a");
  }
  if (fg.light) {
    r(4, -13, 3, 2, "#c9ced6");
    r(6, -13, 1, 2, "#fff3b0");
  }
  return <g>{out}</g>;
};

// ---------------------------------------------------------------- surface pieces
const Tree: React.FC<{ x: number; g: number; i: number; frame: number }> = ({ x, g, i, frame }) => {
  const h = 30 + Math.round(rand(i * 5) * 16);
  const sway = Math.round(Math.sin(frame * 0.05 + i) * 2) / 2;
  const palm = i % 3 === 0;
  const out: R = [];
  rect(out, "t", x - 1.5, g - h, 3, h, "#5e3b20");
  rect(out, "t2", x - 1.5, g - h, 1, h, "#8a5a34");
  for (let k = 3; k < h; k += 4) rect(out, `bk${k}`, x - 0.5, g - k, 1.5, 0.5, "#3e2614");
  if (palm) {
    for (const d of [-1, 1]) {
      out.push(<polygon key={`p1${d}`} points={`${x},${g - h} ${x + d * 16 + sway},${g - h + 5} ${x + d * 11 + sway},${g - h + 8}`} fill="#1f5a20" />);
      out.push(<polygon key={`p2${d}`} points={`${x},${g - h - 1} ${x + d * 14 + sway},${g - h - 2} ${x + d * 15 + sway},${g - h + 2}`} fill="#2d7a2a" />);
      out.push(<polygon key={`p3${d}`} points={`${x},${g - h - 1} ${x + d * 8 + sway},${g - h - 8} ${x + d * 11 + sway},${g - h - 5}`} fill="#4f9a3a" />);
    }
    rect(out, "co", x - 1, g - h + 1, 2, 2, "#6b4a1c");
  } else {
    const blobs: [number, number, number, string][] = [
      [0, 0, 10, "#1f4a1c"], [-6, 3, 7, "#1f4a1c"], [6, 2, 7, "#2d6a27"], [1, -3, 8, "#2d6a27"], [-3, -5, 5, "#4f9a3a"], [4, -6, 4, "#6ab84a"],
    ];
    blobs.forEach(([dx, dy, rr, col], k) => out.push(<circle key={`b${k}`} cx={x + dx + sway} cy={g - h + dy} r={rr} fill={col} />));
    [-6, 5].forEach((vx, k) => {
      const vl = 10 + Math.round(rand(i * 3 + k) * 8);
      for (let q = 0; q < vl; q += 0.5) rect(out, `v${k}_${q}`, x + vx + sway + Math.round(Math.sin(q * 0.5 + i) * 1) / 2, g - h + 6 + q, 0.5, 0.5, "#2d6a27");
      for (let q = 2; q < vl; q += 3) rect(out, `vl${k}_${q}`, x + vx + sway + 0.5, g - h + 6 + q, 1, 0.5, "#4f9a3a");
    });
    rect(out, "fr", x - 4, g - h + 2, 1, 1, "#c94a3a");
    rect(out, "fr2", x + 3, g - h - 1, 1, 1, "#e8b84a");
  }
  return <g>{out}</g>;
};

// ---------------------------------------------------------------- static layer (memoized: depends on spec only)
const buildStatic = (spec: SectionSpec) => {
  const g = spec.ground;
  const out: R = [];
  // sky + two layers of distant jungle
  rect(out, "sky", X0, -60, X1 - X0, g + 60, "#8ec6e2");
  rect(out, "sky2", X0, g - 70, X1 - X0, 30, "#a8d6e6");
  rect(out, "sky3", X0, g - 40, X1 - X0, 40, "#c4e2c8");
  for (let i = 0; i < 26; i++) out.push(<circle key={`dj${i}`} cx={X0 + i * 15} cy={g - 16 - (i % 4) * 3} r={13} fill="#7fb07a" />);
  for (let i = 0; i < 30; i++) out.push(<circle key={`dk${i}`} cx={X0 + 6 + i * 13} cy={g - 6 - (i % 3) * 2} r={9} fill="#5e9a54" />);
  // earth strata with wavy borders (2-unit columns)
  const tops = [g, g + 6, g + 48, g + 108, g + 172, WH + 40];
  const wav = (b: number, x: number) => (b === 0 || b === 5 ? 0 : Math.round((Math.sin(x * 0.06 + b * 1.7) * 2 + Math.sin(x * 0.17 + b) * 1) * 2) / 2);
  for (let x = X0; x < X1; x += 2) {
    for (let b = 0; b < 5; b++) {
      const y1 = tops[b] + wav(b, x);
      const y2 = tops[b + 1] + wav(b + 1, x);
      rect(out, `e${b}_${x}`, x, y1, 2, y2 - y1, EARTH[b]);
    }
  }
  // specks, streaks and stones
  for (let i = 0; i < 520; i++) {
    const x = X0 + rand(i * 3 + 11) * (X1 - X0);
    const y = g + 2 + rand(i * 3 + 12) * (WH + 30 - g);
    const b = tops.findIndex((t, k) => y >= t && y < tops[k + 1]);
    rect(out, `pb${i}`, Math.round(x * 2) / 2, Math.round(y * 2) / 2, i % 4 ? 0.5 : 1, 0.5, i % 3 ? EARTH_SPECK[Math.max(0, b)] : "#2e1c10");
  }
  for (let i = 0; i < 40; i++) {
    const x = X0 + rand(i * 7 + 3) * (X1 - X0);
    const y = g + 10 + rand(i * 7 + 4) * (WH - g);
    rect(out, `sk${i}`, Math.round(x), Math.round(y), 4 + rand(i) * 8, 0.5, "#00000022");
  }
  for (let i = 0; i < 34; i++) {
    const x = Math.round((X0 + rand(i * 5 + 91) * (X1 - X0)) * 2) / 2;
    const y = Math.round((g + 8 + rand(i * 5 + 92) * (WH - g)) * 2) / 2;
    const w = 1.5 + Math.round(rand(i) * 3) / 2;
    rect(out, `st${i}`, x, y, w, 1.5, "#7d6a58");
    rect(out, `sth${i}`, x, y, w - 0.5, 0.5, "#a8947e");
    rect(out, `sts${i}`, x, y + 1.5, w, 0.5, "#2e1c10");
  }
  // tree roots reaching down into the clay
  const roots = [...(spec.trees ?? []), ...(spec.stumps ?? [])];
  roots.forEach((tx, i) => {
    for (let k = 0; k < 3; k++) {
      let rx = tx + (k - 1) * 1.5;
      let ry = g;
      const len = 12 + rand(i * 9 + k) * 18;
      const dir = (k - 1) * 0.35 + (rand(i + k * 3) - 0.5) * 0.3;
      for (let s = 0; s < len; s += 0.5) {
        rx += dir * 0.5 + (rand(i * 31 + k * 7 + s * 2) - 0.5) * 0.5;
        ry += 0.5;
        rect(out, `ro${i}_${k}_${s}`, Math.round(rx * 2) / 2, ry, 0.5, 0.5, "#2e1c10");
        if (s > 4 && rand(i * 13 + s * 4 + k) < 0.06) for (let q = 0; q < 6; q++) rect(out, `rb${i}_${k}_${s}_${q}`, Math.round(rx * 2) / 2 + (dir > 0 ? q : -q) * 0.5, ry + q * 0.5, 0.5, 0.5, "#3a2616");
      }
    }
  });
  // grass line, tufts, leaf litter, bushes
  rect(out, "gr", X0, g - 3, X1 - X0, 4, "#3f8a34");
  rect(out, "gr2", X0, g - 3, X1 - X0, 1, "#6ab84a");
  for (let i = 0; i < 120; i++) {
    const x = Math.round((X0 + rand(i * 4 + 5) * (X1 - X0)) * 2) / 2;
    rect(out, `tf${i}`, x, g - 4.5, 0.5, 1.5, i % 2 ? "#6ab84a" : "#2d6a27");
    if (i % 3 === 0) rect(out, `lf${i}`, x + 1, g - 2, 1, 0.5, i % 2 ? "#a8743e" : "#c9a663");
  }
  const bushes = [18, 96, 150, 196, 236, -20];
  bushes.forEach((bx, i) => {
    out.push(<circle key={`bu${i}`} cx={bx} cy={g - 4} r={5} fill="#2d6a27" />);
    out.push(<circle key={`bu2${i}`} cx={bx + 4} cy={g - 3} r={3.5} fill="#1f4a1c" />);
    out.push(<circle key={`bu3${i}`} cx={bx - 2} cy={g - 6} r={2.5} fill="#4f9a3a" />);
  });
  const ferns = [4, 46, 72, 102, 128, 166, 206, 228, -40, 270];
  ferns.forEach((fx, i) => {
    for (let k = -2; k <= 2; k++) {
      const len = 6 - Math.abs(k);
      for (let q = 0; q < len; q += 0.5) rect(out, `fe${i}_${k}_${q}`, fx + k * q * 0.45, g - 2.5 - q * (1 - Math.abs(k) * 0.18), 0.5, 0.5, q > len - 2 ? "#6ab84a" : "#2d7a2a");
    }
  });
  // craters / stumps (after bombing and clearing)
  (spec.craters ?? []).forEach((cx, i) => {
    out.push(<ellipse key={`cr${i}`} cx={cx} cy={g - 1} rx={11} ry={5} fill="#3a2414" />);
    out.push(<ellipse key={`cr2${i}`} cx={cx} cy={g} rx={8} ry={3} fill="#24160c" />);
    rect(out, `crr${i}`, cx - 13, g - 3, 4, 1.5, "#6a4428");
    rect(out, `crr2${i}`, cx + 9, g - 3, 4, 1.5, "#6a4428");
  });
  (spec.stumps ?? []).forEach((sx, i) => {
    rect(out, `sp${i}`, sx - 2, g - 6, 4, 4, "#5e3b20");
    rect(out, `spt${i}`, sx - 2, g - 6, 4, 1, "#c9a663");
    rect(out, `spr${i}`, sx - 3, g - 3, 6, 1, "#4e321b");
  });

  // smoke duct + smoke chambers (behind the tunnels)
  if (spec.duct && spec.duct.length > 1) {
    const d = spec.duct;
    for (let i = 0; i < d.length - 1; i++) {
      const a = d[i];
      const b = d[i + 1];
      const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2);
      for (let k = 0; k <= steps; k++) {
        const x = Math.round((a.x + ((b.x - a.x) * k) / steps) * 2) / 2;
        const y = Math.round((a.y + ((b.y - a.y) * k) / steps) * 2) / 2;
        rect(out, `duo${i}_${k}`, x - 1, y - 1, 2.5, 2.5, OUT);
        rect(out, `du${i}_${k}`, x - 0.5, y - 0.5, 1.5, 1.5, "#120a04");
      }
    }
    (spec.chambers ?? []).forEach((c, i) => {
      rect(out, `ch${i}`, c.x - 4.5, c.y - 3.5, 9, 7, OUT);
      rect(out, `chi${i}`, c.x - 4, c.y - 3, 8, 6, "#1c120a");
      rect(out, `chf${i}`, c.x - 4, c.y + 2, 8, 1, "#2e1c10");
    });
  }

  // tunnels: jagged hand-dug edges, packed floor, pick marks, wooden supports, footholds in shafts
  spec.tunnels.forEach((t, i) => {
    const w = t.w ?? 8;
    const dx = t.x2 - t.x1;
    const dy = t.y2 - t.y1;
    const horiz = Math.abs(dx) >= Math.abs(dy);
    const len = Math.max(Math.abs(dx), Math.abs(dy));
    const cols: { x: number; y: number }[] = [];
    for (let s = 0; s <= len; s += 1) cols.push({ x: t.x1 + (dx * s) / len, y: t.y1 + (dy * s) / len });
    // dark rim first, then the hollow
    cols.forEach((p, k) => {
      const j = rand(i * 977 + k) < 0.35 ? 0.5 : 0;
      if (horiz) rect(out, `tro${i}_${k}`, Math.round(p.x) - 0.5, Math.round((p.y - w / 2) * 2) / 2 - 1 - j, 2, w + 1.5 + j, OUT);
      else rect(out, `tro${i}_${k}`, Math.round((p.x - w / 2) * 2) / 2 - 1 - j, Math.round(p.y) - 0.5, w + 2 + j * 2, 2, OUT);
    });
    cols.forEach((p, k) => {
      const j = rand(i * 977 + k) < 0.35 ? 0.5 : 0;
      if (horiz) {
        const x = Math.round(p.x);
        const top = Math.round((p.y - w / 2) * 2) / 2 - j;
        rect(out, `ti${i}_${k}`, x - 0.5, top, 2, w + j, TUBE);
        rect(out, `tf${i}_${k}`, x - 0.5, top + w + j - 1.5, 2, 1.5, TUBE_FLOOR);
        if (rand(i * 31 + k) < 0.3) rect(out, `tm${i}_${k}`, x, top + 1 + Math.floor(rand(k + i) * (w - 3)), 1, 0.5, TUBE_HI);
      } else {
        const y = Math.round(p.y);
        const left = Math.round((p.x - w / 2) * 2) / 2 - j;
        rect(out, `ti${i}_${k}`, left, y - 0.5, w + j * 2, 2, TUBE);
        if (rand(i * 31 + k) < 0.3) rect(out, `tm${i}_${k}`, left + 1 + Math.floor(rand(k + i) * (w - 2)), y, 0.5, 1, TUBE_HI);
      }
    });
    if (horiz && w >= 8 && Math.abs(dy) < 1) {
      const top = Math.min(t.y1, t.y2) - w / 2;
      const xa = Math.min(t.x1, t.x2);
      for (let x = xa + 12; x < xa + len - 6; x += 22) {
        rect(out, `sp${i}_${x}`, x, top, 1, w - 1.5, WOOD);
        rect(out, `sph${i}_${x}`, x, top, 0.5, w - 1.5, WOOD_HI);
        rect(out, `spl${i}_${x}`, x - 2, top, 5, 1, WOOD);
        rect(out, `spd${i}_${x}`, x - 2, top + 1, 5, 0.5, WOOD_D);
      }
    }
    if (!horiz) {
      const xa = t.x1;
      const ya = Math.min(t.y1, t.y2);
      for (let y = ya + 4, k = 0; y < ya + len - 2; y += 4, k++) {
        const side = k % 2 ? 1 : -1;
        const nx = side > 0 ? xa + w / 2 - 1.5 : xa - w / 2;
        rect(out, `fh${i}_${k}`, nx, y, 1.5, 0.5, "#120a04");
        rect(out, `fhl${i}_${k}`, nx, y + 0.5, 1.5, 0.5, TUBE_FLOOR);
      }
    }
  });

  // U-bend water trap
  if (spec.trap) {
    const tp = spec.trap;
    const segs = [
      { x1: tp.x1, y1: tp.y, x2: tp.x1 + 5, y2: tp.y + tp.depth },
      { x1: tp.x1 + 5, y1: tp.y + tp.depth, x2: tp.x2 - 5, y2: tp.y + tp.depth },
      { x1: tp.x2 - 5, y1: tp.y + tp.depth, x2: tp.x2, y2: tp.y },
    ];
    segs.forEach((s, i) => {
      const steps = Math.ceil(Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * 2);
      for (let k = 0; k <= steps; k++) {
        const x = s.x1 + ((s.x2 - s.x1) * k) / steps;
        const y = s.y1 + ((s.y2 - s.y1) * k) / steps;
        rect(out, `upo${i}_${k}`, Math.round(x * 2) / 2 - 4.5, Math.round(y * 2) / 2 - 4.5, 9, 9, OUT);
      }
      for (let k = 0; k <= steps; k++) {
        const x = s.x1 + ((s.x2 - s.x1) * k) / steps;
        const y = s.y1 + ((s.y2 - s.y1) * k) / steps;
        rect(out, `upi${i}_${k}`, Math.round(x * 2) / 2 - 3.5, Math.round(y * 2) / 2 - 3.5, 7, 7, TUBE);
      }
    });
    rect(out, "upw", tp.x1 + 2, tp.y + tp.depth - 0.5, tp.x2 - tp.x1 - 4, 4, "#2f63a3");
    rect(out, "upw2", tp.x1 + 4, tp.y + tp.depth + 3.5, tp.x2 - tp.x1 - 8, 0.5, "#1f4a80");
  }
  if (spec.water) {
    const w = spec.water;
    rect(out, "wt", w.x, w.y, w.w, w.h, "#2f63a3");
  }

  // rooms: plank walls, ceiling beam, posts, floor; furniture per kind
  spec.rooms.forEach((r, i) => {
    rect(out, `ro${i}`, r.x - 1, r.y - 1, r.w + 2, r.h + 2, OUT);
    rect(out, `ri${i}`, r.x, r.y, r.w, r.h, "#4a3020");
    for (let px = r.x + 3; px < r.x + r.w - 2; px += 3) rect(out, `pl${i}_${px}`, px, r.y + 1.5, 0.5, r.h - 3.5, "#3a2416");
    rect(out, `rb${i}`, r.x, r.y, r.w, 1.5, WOOD);
    rect(out, `rbh${i}`, r.x, r.y, r.w, 0.5, WOOD_HI);
    rect(out, `rbd${i}`, r.x, r.y + 1.5, r.w, 0.5, WOOD_D);
    for (const px of [r.x, r.x + r.w - 1.5]) {
      rect(out, `rp${i}_${px}`, px, r.y, 1.5, r.h - 2, WOOD);
      rect(out, `rph${i}_${px}`, px, r.y, 0.5, r.h - 2, WOOD_HI);
    }
    rect(out, `rf${i}`, r.x, r.y + r.h - 2, r.w, 2, "#6a4a2c");
    rect(out, `rfh${i}`, r.x, r.y + r.h - 2, r.w, 0.5, "#8a6a44");
    const fy = r.y + r.h - 2; // floor top
    const cx = r.x + r.w / 2;
    // hanging lamp hook (glow + flame are animated)
    rect(out, `lw${i}`, cx, r.y + 2, 0.5, 2, "#1a1008");
    if (r.kind === "sleep") {
      rect(out, `mt${i}`, r.x + 3, fy - 0.5, r.w - 6, 0.5, "#a89a5a");
      rect(out, `sd${i}`, r.x + 4, fy - 0.5, 1.5, 0.5, "#7a5a3a");
      rect(out, `sd2${i}`, r.x + 6, fy - 0.5, 1.5, 0.5, "#7a5a3a");
      rect(out, `jg${i}`, r.x + r.w - 6, fy - 3, 2.5, 3, "#a0603a");
      rect(out, `jgh${i}`, r.x + r.w - 6, fy - 3, 0.5, 3, "#c98a5a");
      rect(out, `jgn${i}`, r.x + r.w - 5.5, fy - 3.5, 1.5, 0.5, "#a0603a");
    } else if (r.kind === "store") {
      [0, 1, 2].forEach((k) => {
        const sx = r.x + 3 + k * 5;
        rect(out, `sa${i}_${k}`, sx, fy - 5, 4.5, 5, "#d8c8a0");
        rect(out, `sah${i}_${k}`, sx, fy - 5, 1, 5, "#efe6cf");
        rect(out, `sat${i}_${k}`, sx + 1, fy - 6, 2.5, 1, "#a8946a");
        rect(out, `sas${i}_${k}`, sx + 3.5, fy - 4, 1, 4, "#b8a880");
      });
      rect(out, `cr${i}`, r.x + r.w - 12, fy - 5, 6, 5, WOOD_HI);
      rect(out, `cr2${i}`, r.x + r.w - 12, fy - 3, 6, 0.5, WOOD_D);
      rect(out, `cr3${i}`, r.x + r.w - 11, fy - 9, 5, 4, WOOD);
      rect(out, `cr4${i}`, r.x + r.w - 11, fy - 7, 5, 0.5, WOOD_D);
      rect(out, `jr${i}`, r.x + r.w - 5, fy - 4, 3, 4, "#a0603a");
      rect(out, `jrh${i}`, r.x + r.w - 5, fy - 4, 0.5, 4, "#c98a5a");
      rect(out, `sh${i}`, r.x + 3, r.y + 5, 14, 0.5, WOOD_HI);
      for (let k = 0; k < 4; k++) rect(out, `shb${i}_${k}`, r.x + 3.5 + k * 3.5, r.y + 3, 2, 2, k % 2 ? "#c9a663" : "#8a9a6a");
    } else if (r.kind === "kitchen") {
      // Hoang-Cam stove: clay oven, pot, fire mouth; firewood, rice basket, water jar
      const sx = cx - 2;
      rect(out, `ov${i}`, sx - 5, fy - 6, 10, 6, "#9a6a44");
      rect(out, `ovh${i}`, sx - 5, fy - 6, 10, 0.5, "#c98a5a");
      rect(out, `ovd${i}`, sx - 5, fy - 1, 10, 1, "#6a4428");
      rect(out, `ovm${i}`, sx - 2, fy - 3.5, 4, 2.5, "#1a0f07");
      rect(out, `pt${i}`, sx - 3, fy - 9, 6, 3, "#2a2a30");
      rect(out, `pth${i}`, sx - 3, fy - 9, 6, 0.5, "#4a4a54");
      rect(out, `pp${i}`, sx - 0.5, fy - 9, 1, 3, "#1a1a20");
      [0, 1, 2].forEach((k) => {
        rect(out, `fw${i}_${k}`, r.x + 3, fy - 1.5 - k * 1.5, 6, 1.5, k % 2 ? WOOD : WOOD_HI);
        rect(out, `fwe${i}_${k}`, r.x + 3, fy - 1.5 - k * 1.5, 1, 1.5, "#d8b880");
      });
      rect(out, `bs${i}`, r.x + r.w - 9, fy - 4, 5, 4, "#c9a663");
      for (let k = 0; k < 3; k++) rect(out, `bsw${i}_${k}`, r.x + r.w - 9, fy - 3.5 + k * 1.2, 5, 0.5, "#a8843e");
      rect(out, `bsr${i}`, r.x + r.w - 8.5, fy - 5, 4, 1, "#efe6cf");
    } else if (r.kind === "meet") {
      rect(out, `tb${i}`, r.x + 7, fy - 6, r.w - 14, 1, WOOD_HI);
      rect(out, `tbd${i}`, r.x + 7, fy - 5, r.w - 14, 0.5, WOOD_D);
      rect(out, `tl${i}`, r.x + 8, fy - 5, 1, 5, WOOD);
      rect(out, `tl2${i}`, r.x + r.w - 9, fy - 5, 1, 5, WOOD);
      rect(out, `mp${i}`, cx - 6, fy - 6.5, 12, 0.5, "#efe6cf"); // map on the table
      rect(out, `wm${i}`, cx - 7, r.y + 4, 14, 7, "#efe6cf"); // wall map
      rect(out, `wmb${i}`, cx - 7, r.y + 4, 14, 0.5, "#9c7a4b");
      for (let k = 0; k < 5; k++) rect(out, `wml${i}_${k}`, cx - 6 + k * 2.5, r.y + 6 + (k % 2), 2, 0.5, k % 2 ? "#4f86c6" : "#5e9a54");
      rect(out, `wmr${i}`, cx - 2, r.y + 8, 5, 0.5, "#9a4a3a");
      rect(out, `bn${i}`, r.x + 4, fy - 2.5, 4, 1, WOOD);
      rect(out, `bn2${i}`, r.x + r.w - 8, fy - 2.5, 4, 1, WOOD);
    } else if (r.kind === "aid") {
      // two cots with resting patients under blankets, a shelf with bottles and bandages
      [0, 1].forEach((k) => {
        const bx = r.x + 3 + k * 16;
        rect(out, `cf${i}_${k}`, bx, fy - 4, 13, 1, WOOD);
        rect(out, `cl${i}_${k}`, bx, fy - 3, 1, 3, WOOD_D);
        rect(out, `cl2${i}_${k}`, bx + 12, fy - 3, 1, 3, WOOD_D);
        rect(out, `bl${i}_${k}`, bx + 3, fy - 6, 10, 2, "#efe6cf");
        rect(out, `blh${i}_${k}`, bx + 3, fy - 6, 10, 0.5, "#ffffff");
        rect(out, `ph${i}_${k}`, bx, fy - 6.5, 3, 2.5, P.skin);
        rect(out, `phh${i}_${k}`, bx, fy - 6.5, 3, 1, HAIR);
        rect(out, `pw${i}_${k}`, bx - 0.5, fy - 5, 3.5, 1, "#c9c0a0");
      });
      rect(out, `shf${i}`, r.x + r.w - 13, r.y + 6, 10, 0.5, WOOD_HI);
      for (let k = 0; k < 4; k++) rect(out, `bt${i}_${k}`, r.x + r.w - 12.5 + k * 2.5, r.y + 3.5, 1.5, 2.5, k % 2 ? "#9ec6e8" : "#c9a663");
      rect(out, `bd${i}`, r.x + r.w - 12, r.y + 8, 3, 2, "#efe6cf");
      rect(out, `bd2${i}`, r.x + r.w - 8, r.y + 8, 3, 2, "#efe6cf");
      rect(out, `bw${i}`, r.x + r.w - 7, fy - 3, 4, 3, "#b8b0a0");
    }
  });

  // oil-lamp niches in the passages
  (spec.lamps ?? []).forEach((l, i) => {
    rect(out, `ln${i}`, l.x - 1.5, l.y - 2, 3, 2.5, "#1a0f07");
    rect(out, `lb${i}`, l.x - 1, l.y - 0.5, 2, 1, "#a0603a");
  });

  return out;
};

// ---------------------------------------------------------------- callouts (screen-space boxes)
const Callout: React.FC<{ c: SecCallout; frame: number; view: { x0: number; y0: number; vw: number; vh: number } }> = ({ c, frame, view }) => {
  const age = frame - c.from;
  if (age < 0 || frame > c.to) return null;
  const u = view.vw / 1080; // world units per screen px
  const sy = c.at === "bottom" ? 1200 : typeof c.at === "number" ? c.at : 500;
  const sx = c.sx ?? 540;
  const lines = c.text.split("\n");
  const fs = 38;
  const w = Math.max(...lines.map((l) => l.length)) * fs * 0.74 + 56;
  const h = lines.length * fs * 1.35 + 34;
  const bx = view.x0 + sx * u;
  const by = view.y0 + sy * u;
  const pop = age < 4 ? 0.6 + age * 0.1 : 1;
  const fade = Math.min(1, (c.to - frame) / 5);
  // leader from the box edge to the target
  const ty = c.y;
  const ey = ty > by ? by + (h / 2) * u : by - (h / 2) * u;
  const ring = 3 + (age % 20) * 0.25;
  return (
    <g opacity={fade}>
      <line x1={bx} y1={ey} x2={c.x} y2={ty} stroke={P.ink} strokeWidth={9 * u} />
      <line x1={bx} y1={ey} x2={c.x} y2={ty} stroke={P.gold} strokeWidth={4 * u} />
      <circle cx={c.x} cy={ty} r={ring} fill="none" stroke={P.gold} strokeWidth={0.8} opacity={1 - (age % 20) / 20} />
      <circle cx={c.x} cy={ty} r={1.6} fill={P.gold} stroke={P.ink} strokeWidth={0.6} />
      <g transform={`translate(${bx} ${by}) scale(${pop * u})`}>
        <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w} height={h} fill="#000" opacity={0.4} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={P.ink} />
        <rect x={-w / 2 + 5} y={-h / 2 + 5} width={w - 10} height={h - 10} fill="#1b2236" stroke={P.gold} strokeWidth={4} />
        {lines.map((l, i) => (
          <text key={i} x={0} y={-h / 2 + 17 + fs * 1.05 + i * fs * 1.35} textAnchor="middle" fontFamily={FONT_SMALL} fontSize={fs} fill={i === 0 ? P.gold : P.white}>
            {l}
          </text>
        ))}
      </g>
    </g>
  );
};

// ---------------------------------------------------------------- main
export const Section: React.FC<{
  spec: SectionSpec;
  frame: number;
  view?: { x0: number; y0: number; vw: number; vh: number };
  children?: React.ReactNode;
}> = ({ spec, frame, view, children }) => {
  const g = spec.ground;
  const dark = spec.dark ? kf(frame, spec.dark) : 0.35;
  const stat = React.useMemo(() => buildStatic(spec), [spec]);
  const out: R = [];

  // --- smoke traveling through the duct, collecting in chambers, leaving thin and low far away
  if (spec.duct && spec.duct.length > 1 && spec.smoke !== undefined && frame >= spec.smoke) {
    const d = spec.duct;
    const total = d.slice(1).reduce((acc, p, i) => acc + Math.hypot(p.x - d[i].x, p.y - d[i].y), 0);
    const age = frame - spec.smoke;
    for (let k = 0; k < 18; k++) {
      let dist = age * 2.4 - k * (total / 18);
      if (dist < 0) continue;
      dist %= total;
      for (let i = 0; i < d.length - 1; i++) {
        const L = Math.hypot(d[i + 1].x - d[i].x, d[i + 1].y - d[i].y);
        if (dist <= L) {
          const t = dist / L;
          const px = Math.round((d[i].x + (d[i + 1].x - d[i].x) * t) * 2) / 2;
          const py = Math.round((d[i].y + (d[i + 1].y - d[i].y) * t) * 2) / 2;
          rect(out, `sm${k}`, px - 0.5, py - 0.5, 1.5, 1.5, "#b8b8c0", 0.85);
          break;
        }
        dist -= L;
      }
    }
    (spec.chambers ?? []).forEach((c, i) => {
      for (let k = 0; k < 5; k++) {
        const ox = Math.sin(frame / 9 + k * 2 + i) * 2.5;
        const oy = Math.cos(frame / 11 + k) * 1.2;
        out.push(<circle key={`chs${i}_${k}`} cx={c.x + ox} cy={c.y + oy} r={1.2} fill="#9a9aa0" opacity={Math.min(0.6, age / 40)} />);
      }
    });
    const ex = d[d.length - 1];
    for (let k = 0; k < 8; k++) {
      const life = (age + k * 8) % 64;
      if (age < 30 && life > age) continue;
      out.push(<circle key={`pf${k}`} cx={ex.x + life * 0.35 * (k % 2 ? 1 : -1) * 0.6 + Math.sin(life / 6 + k) * 1.5} cy={ex.y - 2 - life * 0.25} r={1.5 + life * 0.07} fill="#d8dce2" opacity={0.42 * (1 - life / 64)} />);
    }
  }
  // --- air flowing down the termite-mound vents
  // --- kitchen fire, steam, lamp flames
  spec.rooms.forEach((r, i) => {
    const fy = r.y + r.h - 2;
    const cx = r.x + r.w / 2;
    const fl = Math.floor((frame + i * 5) / 3) % 3;
    rect(out, `lf${i}`, cx - 0.75, r.y + 4, 2, 1.5, "#a0603a");
    rect(out, `lfl${i}`, cx - 0.25, r.y + 3 + (fl === 1 ? -0.5 : 0), 1, 1 + (fl === 2 ? 0.5 : 0), "#ffd36a");
    if (r.kind === "kitchen") {
      const sx = cx - 2;
      rect(out, `fi${i}`, sx - 1.5, fy - 2.5 - fl * 0.5, 3, 1.5 + fl * 0.5, "#ffb03a");
      rect(out, `fi2${i}`, sx - 0.5, fy - 2 - fl * 0.5, 1, 1, "#fff3a0");
      for (let k = 0; k < 3; k++) {
        const life = (frame + k * 12) % 36;
        rect(out, `stm${i}_${k}`, sx - 1 + Math.sin(life / 5 + k) * 1.5, fy - 10 - life * 0.12, 1, 1, "#e8e8ee", 0.6 * (1 - life / 36));
      }
    }
  });
  (spec.lamps ?? []).forEach((l, i) => {
    const fl = Math.floor((frame + i * 7) / 3) % 3;
    rect(out, `lpf${i}`, l.x - 0.25, l.y - 1.5 - (fl === 1 ? 0.5 : 0), 0.5 + (fl === 2 ? 0.5 : 0), 1, "#ffd36a");
  });

  // --- digging at a tunnel face: fresh earth pile, basket, the digger
  const diggers: React.ReactNode[] = [];
  (spec.digs ?? []).forEach((d, i) => {
    const px = d.x - d.face * 6;
    rect(out, `dp${i}`, px - 3, d.y - 2, 6, 2, "#9a5a34");
    rect(out, `dp2${i}`, px - 2, d.y - 3, 4, 1, "#a35a36");
    rect(out, `dp3${i}`, px - 1, d.y - 3.5, 2, 0.5, "#b86a40");
    const bx = d.x - d.face * 11;
    rect(out, `db${i}`, bx - 2, d.y - 3, 4, 3, "#c9a663");
    rect(out, `db2${i}`, bx - 2, d.y - 2, 4, 0.5, "#a8843e");
    rect(out, `db3${i}`, bx - 1.5, d.y - 3.5, 3, 0.5, "#8a4a2c");
    rect(out, `dw${i}`, d.x + d.face * 3.5, d.y - 7, 1, 7, "#3a2414");
    diggers.push(<Figure key={`dg${i}`} fg={{ id: `dig${i}`, side: "vc", pose: "dig", face: d.face, path: [ { f: 0, x: d.x, y: d.y } ] }} frame={frame} />);
  });
  (spec.bats ?? []).forEach((b, i) => {
    const flap = (frame + i * 37) % 96 < 8;
    rect(out, `bt${i}`, b.x - 0.5, b.y, 1.5, 2.5, "#1a1418");
    rect(out, `btf${i}`, b.x, b.y - 0.5, 0.5, 0.5, "#1a1418");
    if (flap) {
      rect(out, `btw${i}`, b.x - 3, b.y + 0.5 + (frame % 2), 2.5, 1, "#2a2228");
      rect(out, `btw2${i}`, b.x + 1, b.y + 0.5 + (frame % 2), 2.5, 1, "#2a2228");
    }
    rect(out, `bte${i}`, b.x - 0.5, b.y + 1.5, 0.5, 0.5, "#e86a5a");
  });
  (spec.drips ?? []).forEach((d, i) => {
    const t = (frame + i * 23) % 54;
    if (t < 20) rect(out, `dr${i}`, d.x, d.y1 + ((d.y2 - d.y1) * t * t) / 400, 0.5, 1, "#8fc0f0", 0.9);
    else if (t < 25) {
      rect(out, `drs${i}`, d.x - 1 - (t - 20) * 0.3, d.y2 - 0.5, 0.5, 0.5, "#8fc0f0", 0.7);
      rect(out, `drs2${i}`, d.x + 1 + (t - 20) * 0.3, d.y2 - 0.5, 0.5, 0.5, "#8fc0f0", 0.7);
    }
  });
  for (let k = 0; k < 3; k++) {
    const bx = X0 + ((frame * 0.5 + k * 130) % (X1 - X0));
    const by = g - 64 - k * 9 + Math.sin(frame / 12 + k) * 2;
    const up = Math.floor(frame / 5 + k) % 2;
    rect(out, `bi${k}`, bx, by + (up ? 0 : 0.5), 1.5, 0.5, "#2a2a30");
    rect(out, `bi2${k}`, bx + 1.5, by + (up ? 0.5 : 0), 1.5, 0.5, "#2a2a30");
  }
  [0, 1].forEach((k) => {
    const fx = 30 + k * 120 + Math.sin(frame / 31 + k * 2) * 14;
    const fy = g - 12 + Math.sin(frame / 7 + k) * 3;
    const op = Math.floor(frame / 3 + k) % 2;
    rect(out, `bf${k}`, fx, fy, op ? 1.5 : 0.5, 1, k ? "#f2e6c4" : "#f6d24a");
  });
  spec.rooms.forEach((r, i) => {
    for (let k = 0; k < 5; k++) {
      const mx = r.x + 3 + ((rand(i * 11 + k) * (r.w - 6) + frame * 0.04 * (k % 2 ? 1 : -1)) % (r.w - 6) + (r.w - 6)) % (r.w - 6);
      const my = r.y + 3 + ((rand(i * 7 + k * 3) * (r.h - 8) + frame * 0.03) % (r.h - 8));
      rect(out, `mo${i}_${k}`, mx, my, 0.5, 0.5, "#f2e6c4", 0.45);
    }
  });

  // --- entrances: camouflaged trapdoor (open 0..1), termite-mound air vent
  (spec.entrances ?? []).forEach((e, i) => {
    if (e.kind === "trapdoor") {
      const open = e.open ? kf(frame, e.open) > 0.5 : e.openAt !== undefined && frame >= e.openAt;
      const leaves = (bx: number, by: number, vertical: boolean) => {
        for (let k = 0; k < 10; k++) {
          const lx = vertical ? bx + (k % 2) * 1 : bx + (k % 5) * 1.8;
          const ly = vertical ? by + Math.floor(k / 2) * 1.6 : by - Math.floor(k / 5) * 1;
          rect(out, `lv${i}_${k}`, lx, ly, 1.5, 1, ["#4f9a3a", "#a8743e", "#2d6a27", "#c9a663"][k % 4]);
        }
      };
      if (open) {
        rect(out, `tdh${i}`, e.x - 3.5, g - 3, 7, 4, "#120a04");
        rect(out, `tdl${i}`, e.x + 3.5, g - 11, 1.5, 9, WOOD);
        rect(out, `tdlh${i}`, e.x + 3.5, g - 11, 0.5, 9, WOOD_HI);
        leaves(e.x + 5, g - 11, true);
      } else {
        rect(out, `td${i}`, e.x - 4, g - 3, 8, 2, WOOD);
        rect(out, `tdk${i}`, e.x - 4, g - 1, 8, 0.5, WOOD_D);
        leaves(e.x - 4.5, g - 3.5, false);
      }
    } else {
      const to = e.to ?? g + 36;
      rect(out, `mos${i}`, e.x - 0.5, g, 1.5, to - g, "#120a04");
      out.push(<polygon key={`mo${i}`} points={`${e.x - 8},${g} ${e.x - 3},${g - 15} ${e.x + 2},${g - 16} ${e.x + 8},${g}`} fill="#b07a44" />);
      out.push(<polygon key={`mo2${i}`} points={`${e.x + 2},${g - 16} ${e.x + 8},${g} ${e.x + 3},${g}`} fill="#8a5a30" />);
      for (let k = 0; k < 6; k++) rect(out, `mos2${i}_${k}`, e.x - 5 + k * 1.5, g - 3 - (k % 3) * 3, 1, 0.5, "#7a4a24");
      rect(out, `moh${i}`, e.x - 1, g - 10, 1.5, 1.5, "#1a0f07");
      rect(out, `moh2${i}`, e.x + 2, g - 6, 1, 1, "#1a0f07");
      if (spec.air !== undefined && frame >= spec.air) {
        for (let k = 0; k < 5; k++) {
          const py = g - 9 + (((frame - spec.air) * 0.8 + k * ((to - g + 9) / 5)) % (to - g + 9));
          rect(out, `air${i}_${k}`, e.x - 0.25, py, 1, 1, "#cfe8ff", 0.85);
        }
      }
    }
  });

  // --- surface blasts (bombs): flash, fireball, debris; dust trickles down underground
  (spec.blasts ?? []).forEach((b, i) => {
    const age = frame - b.f;
    if (age < 0 || age > 44) return;
    const s = b.size ?? 1;
    if (age < 14) {
      const r = (4 + age * 1.6) * s;
      out.push(<circle key={`bo${i}`} cx={b.x} cy={g - r * 0.5} r={r} fill={age < 4 ? "#ffffff" : "#ffb03a"} opacity={1 - age / 14} />);
      out.push(<circle key={`bi${i}`} cx={b.x} cy={g - r * 0.5} r={r * 0.55} fill="#fff3a0" opacity={1 - age / 10} />);
    }
    if (age > 6) out.push(<circle key={`bsm${i}`} cx={b.x} cy={g - 8 - age * 0.4} r={(5 + age * 0.35) * s} fill="#8a8a8a" opacity={0.5 * (1 - age / 44)} />);
    for (let k = 0; k < 12; k++) {
      const a = -Math.PI * (0.12 + 0.76 * rand(i * 9 + k));
      const v = 1.2 + rand(k + i) * 1.6;
      rect(out, `de${i}_${k}`, Math.round((b.x + Math.cos(a) * v * age) * 2) / 2, Math.round((g + Math.sin(a) * v * age + 0.06 * age * age) * 2) / 2, k % 3 ? 1.5 : 1, k % 3 ? 1.5 : 1, k % 2 ? "#5e4026" : "#8a4a2c", 1 - age / 44);
    }
    for (let k = 0; k < 10; k++) rect(out, `dd${i}_${k}`, Math.round(b.x - 30 + k * 6 + rand(k) * 4), Math.round(g + 30 + age * 1.8 + k * 3), 0.5, 1, "#c9a663", 0.7 * (1 - age / 44));
  });

  // --- helicopters crossing the sky (side view)
  const helis: R = [];
  (spec.helis ?? []).forEach((h, i) => {
    const t = (frame - h.from) / h.dur;
    if (t < 0 || t > 1) return;
    const dir = h.dir ?? 1;
    const x = Math.round(dir > 0 ? X0 + t * (X1 - X0) : X1 - t * (X1 - X0));
    const y = h.y + Math.sin(frame / 8) * 0.5;
    const rot = frame % 2;
    helis.push(
      <g key={`he${i}`} transform={`translate(${x} ${y}) scale(${dir} 1)`}>
        <rect x={-7} y={-3.5} width={13} height={7} fill="#5f6e3a" />
        <rect x={-7} y={-3.5} width={13} height={1} fill="#7a8c4c" />
        <rect x={2} y={-2.5} width={4.5} height={3.5} fill="#9ec6e8" />
        <rect x={3} y={-2} width={1} height={1} fill="#e6f4ff" />
        <rect x={-19} y={-2} width={13} height={2} fill="#5f6e3a" />
        <rect x={-21} y={-6} width={2} height={7} fill="#3f4a25" />
        <rect x={-6} y={4.5} width={13} height={1} fill="#2a2420" />
        <rect x={-4} y={3.5} width={1} height={1} fill="#2a2420" />
        <rect x={3} y={3.5} width={1} height={1} fill="#2a2420" />
        <rect x={-1} y={-5.5} width={2} height={2} fill="#3f4a25" />
        <rect x={rot ? -16 : -11} y={-6.5} width={rot ? 32 : 22} height={1} fill="#c9ced6" />
        <rect x={-22} y={rot ? -8 : -4} width={1} height={rot ? 8 : 4} fill="#c9ced6" opacity={0.7} />
      </g>,
    );
  });

  // --- darkness underground with soft light pools (room lamps, oil lamps, flashlights)
  const lights: R = [];
  spec.rooms.forEach((r, i) => {
    const fl = Math.floor((frame + i * 5) / 3) % 3;
    lights.push(<circle key={`lg${i}`} cx={r.x + r.w / 2} cy={r.y + r.h / 2} r={Math.max(r.w, r.h) * 0.85 + fl * 0.5} fill="url(#secHole)" />);
  });
  (spec.lamps ?? []).forEach((l, i) => lights.push(<circle key={`ll${i}`} cx={l.x} cy={l.y - 1} r={13 + (Math.floor((frame + i) / 3) % 2)} fill="url(#secHole)" />));
  spec.figures.forEach((fg) => {
    if (!fg.light || !visible(fg, frame)) return;
    const { x, y } = figPos(fg, frame);
    const prev = figPos(fg, frame - 2);
    const face = fg.face ?? (prev.x > x + 0.01 ? -1 : 1);
    lights.push(<circle key={`fl${fg.id}`} cx={x + face * (fg.crawl ? 16 : 4)} cy={y - 3} r={fg.crawl ? 26 : 18} fill="url(#secHole)" />);
  });
  if (spec.smoke !== undefined && frame >= spec.smoke) (spec.chambers ?? []).forEach((c, i) => lights.push(<circle key={`lc${i}`} cx={c.x} cy={c.y} r={8} fill="url(#secHole)" />));

  // --- room labels and the depth ruler
  const labels = spec.rooms.map((r, i) => {
    const at = r.labelAt ?? (spec.labelsFrom !== undefined ? spec.labelsFrom + i * 6 : undefined);
    if (!r.label || at === undefined) return null;
    const age = frame - at;
    if (age < 0) return null;
    const sc = age < 4 ? 0.5 + age * 0.15 : 1;
    const w = r.label.length * 4.4 + 7;
    return (
      <g key={`lb${i}`} transform={`translate(${r.x + r.w / 2} ${r.y - 4}) scale(${sc})`}>
        <rect x={-w / 2 + 1} y={-6} width={w} height={8.5} fill="#000" opacity={0.35} />
        <rect x={-w / 2} y={-7} width={w} height={8.5} fill="#f2e6c4" />
        <rect x={-w / 2} y={0.5} width={w} height={1} fill="#9c7a4b" />
        <text x={0} y={-0.8} textAnchor="middle" fontFamily={FONT_SMALL} fontSize={6} fill="#1b1b24">
          {r.label}
        </text>
      </g>
    );
  });
  const ruler: R = [];
  if (spec.depth && frame >= spec.depth.from && (!view || view.vw > 150)) {
    const dp = spec.depth;
    const last = dp.marks[dp.marks.length - 1].y;
    const grow = Math.min(1, (frame - dp.from) / 12);
    const yEnd = g + (last - g) * grow;
    rect(ruler, "rl", dp.x - 0.5, g, 1.5, yEnd - g, P.ink);
    rect(ruler, "rl2", dp.x - 0.25, g, 1, yEnd - g, "#f2e6c4");
    for (let y = g + 5; y < yEnd; y += 5) rect(ruler, `rt${y}`, dp.x + 1, y, 1.5, 0.5, "#f2e6c4");
    dp.marks.forEach((m, i) => {
      if (m.y > yEnd + 0.1) return;
      const w = m.label.length * 4.4 + 6;
      ruler.push(
        <g key={`rm${i}`}>
          <rect x={dp.x - 1} y={m.y - 0.5} width={4} height={1.5} fill={P.gold} />
          <rect x={dp.x + 3} y={m.y - 4.5} width={w} height={8} fill={P.ink} />
          <rect x={dp.x + 3.5} y={m.y - 4} width={w - 1} height={7} fill={P.gold} />
          <text x={dp.x + 3 + w / 2} y={m.y + 1.6} textAnchor="middle" fontFamily={FONT_SMALL} fontSize={5.5} fill={P.ink}>
            {m.label}
          </text>
        </g>,
      );
    });
  }

  return (
    <g>
      {stat}
      {out}
      {(spec.trees ?? []).map((x, i) => (
        <Tree key={`tr${i}`} x={x} g={g - 2} i={i} frame={frame} />
      ))}
      {spec.figures.map((fg) => (
        <Figure key={fg.id} fg={fg} frame={frame} />
      ))}
      {diggers}
      <defs>
        <radialGradient id="secHole">
          <stop offset="0" stopColor="#000" stopOpacity={1} />
          <stop offset="0.55" stopColor="#000" stopOpacity={0.8} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <mask id="secLight">
          <rect x={X0} y={-60} width={X1 - X0} height={WH + 120} fill="#fff" />
          {lights}
        </mask>
      </defs>
      <rect x={X0} y={g + 1} width={X1 - X0} height={WH + 60 - g} fill="#0a0604" opacity={dark} mask="url(#secLight)" />
      {labels}
      {ruler}
      {helis}
      {children}
      {(spec.pops ?? []).map((p, i) => (
        <PopBurst key={i} p={p} frame={frame} />
      ))}
      {view ? (spec.callouts ?? []).map((c, i) => <Callout key={`co${i}`} c={c} frame={frame} view={view} />) : null}
    </g>
  );
};
