// Ambient + battle detail layers drawn inside the board SVG (board px, 240 x 427).
// All deterministic (frame + seed), so every render is identical.
import React from "react";
import { P } from "../../lib/palette";
import { rand } from "../../lib/anim";
import { Clash2, Plane2, Terrain2, Volley2, WH, WW } from "../types";

/** A small flock of pixel birds crossing the board, with ground shadows. Two passes per minute. */
export const Birds: React.FC<{ frame: number }> = ({ frame }) => {
  const PERIOD = 420;
  const pass = Math.floor(frame / PERIOD);
  const t = (frame % PERIOD) / 260; // crossing takes 260 frames, then a pause
  if (t > 1) return null;
  const dir = pass % 2 === 0 ? 1 : -1;
  const y0 = 70 + rand(pass * 17 + 3) * 220;
  const flock = [
    [0, 0],
    [-9, -6],
    [-9, 7],
    [-18, -11],
    [-17, 13],
  ];
  const cx = dir > 0 ? -30 + t * (WW + 60) : WW + 30 - t * (WW + 60);
  const cy = y0 - t * 40;
  const out: React.ReactNode[] = [];
  flock.forEach(([dx, dy], i) => {
    const x = Math.round(cx + dx * dir);
    const y = Math.round(cy + dy + Math.sin((frame + i * 7) / 9) * 1.5);
    const up = Math.floor((frame + i * 3) / 5) % 2 === 0;
    // shadow on the ground (offset down-right, as if birds fly high)
    out.push(<rect key={`s${i}`} x={x + 14} y={y + 26} width={4} height={1} fill="#000" opacity={0.18} />);
    const body = "#2a2a33";
    out.push(
      <g key={i}>
        <rect x={x + 1} y={y} width={2} height={1} fill={body} />
        <rect x={x - 1} y={up ? y - 1 : y + 1} width={2} height={1} fill={body} />
        <rect x={x + 3} y={up ? y - 1 : y + 1} width={2} height={1} fill={body} />
      </g>,
    );
  });
  return <g>{out}</g>;
};

/** Rising pixel smoke from each camp's cooking fire. */
export const CampSmoke: React.FC<{ terrain: Terrain2[]; frame: number }> = ({ terrain, frame }) => {
  const out: React.ReactNode[] = [];
  terrain.forEach((t, ti) => {
    if (t.type !== "camp") return;
    const fx = t.x + 20;
    const fy = t.y + 14;
    // fire
    const flick = Math.floor(frame / 4) % 2;
    out.push(<rect key={`f${ti}`} x={fx} y={fy} width={2} height={2} fill={flick ? P.gold : "#e8692c"} />);
    out.push(<rect key={`fl${ti}`} x={fx - 1} y={fy + 2} width={4} height={1} fill={P.woodDark} />);
    for (let i = 0; i < 6; i++) {
      const life = (frame + i * 12) % 72;
      const k = life / 72;
      const x = Math.round(fx + Math.sin((frame + i * 12 - life) * 0.3 + i) * 1 + k * 7 + Math.sin(life / 10) * 1.5);
      const y = Math.round(fy - 2 - life * 0.35);
      const s = k < 0.3 ? 2 : 3;
      out.push(<rect key={`${ti}_${i}`} x={x} y={y} width={s} height={s} fill="#d8d8d8" opacity={0.55 * (1 - k)} />);
    }
  });
  return <g>{out}</g>;
};

/** Volleys of arrows / sling stones arcing from one area to another, with shadows and impact puffs. */
export const Volleys: React.FC<{ v: Volley2; frame: number; seaY?: number }> = ({ v, frame, seaY }) => {
  if (v.kind === "shell") return <Shells v={v} frame={frame} seaY={seaY} />;
  if (v.kind === "tracer") return <Tracers v={v} frame={frame} />;
  if (frame < v.from || frame > v.to + 20) return null;
  const every = v.every ?? 3;
  const FLIGHT = 20;
  const w = v.w ?? 40;
  const col = v.faction ? P[v.faction][2] : P.ink;
  const out: React.ReactNode[] = [];
  for (let s = Math.max(v.from, frame - FLIGHT - 6); s <= Math.min(frame, v.to); s++) {
    if ((s - v.from) % every !== 0) continue;
    const seed = s * 13 + v.x1;
    const ox = (rand(seed) - 0.5) * w;
    const tx = (rand(seed + 1) - 0.5) * w;
    const age = frame - s;
    const k = age / FLIGHT;
    const x0 = v.x1 + ox;
    const x1 = v.x2 + tx;
    if (k <= 1) {
      const x = x0 + (x1 - x0) * k;
      const gy = v.y1 + (v.y2 - v.y1) * k; // ground point
      const h = Math.sin(k * Math.PI) * 26; // height of the arc
      const dy = (v.y2 - v.y1) / FLIGHT - Math.cos(k * Math.PI) * 26 * Math.PI / FLIGHT;
      const dx = (x1 - x0) / FLIGHT;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      out.push(<rect key={`sh${s}`} x={Math.round(x - 1)} y={Math.round(gy)} width={3} height={1} fill="#000" opacity={0.22} />);
      // arrow: dark outline, wooden shaft, bright tip and fletching in faction colour
      for (let q = 0; q < 5; q++) {
        const px = Math.round(x - ux * q);
        const py = Math.round(gy - h - uy * q);
        const fill = q === 0 ? P.white : q >= 4 ? col : "#7a5230";
        out.push(<rect key={`o${s}_${q}`} x={px - 0.5} y={py - 0.5} width={2} height={2} fill={P.ink} opacity={0.55} />);
        out.push(<rect key={`a${s}_${q}`} x={px} y={py} width={1} height={1} fill={fill} />);
      }
    } else if (age - FLIGHT < 6) {
      const a = age - FLIGHT;
      out.push(<rect key={`p${s}`} x={Math.round(x1 - a / 2)} y={Math.round(v.y2 - a / 3)} width={1 + a / 2} height={1 + a / 3} fill={P.dust} opacity={1 - a / 6} />);
    }
  }
  return <g>{out}</g>;
};

/** Naval / artillery shells: high arc, dark dot with shadow, then a pixel explosion with smoke. */
const Shells: React.FC<{ v: Volley2; frame: number; seaY?: number }> = ({ v, frame, seaY }) => {
  const every = v.every ?? 8;
  const FLIGHT = 24;
  const BOOM = 16;
  const w = v.w ?? 40;
  if (frame < v.from) return null;
  const out: React.ReactNode[] = [];
  // craters stay on land after the impact
  for (let s = v.from; s <= Math.min(v.to, frame - FLIGHT); s++) {
    if ((s - v.from) % every !== 0) continue;
    const seed = s * 17 + v.x1;
    const cx = v.x2 + (rand(seed + 1) - 0.5) * w;
    const cy = v.y2 + (rand(seed + 2) - 0.5) * 8;
    if (seaY !== undefined && cy < seaY) continue;
    out.push(
      <g key={`cr${s}`}>
        <ellipse cx={cx} cy={cy + 1} rx={4} ry={2.2} fill="#5e4a30" opacity={0.55} />
        <ellipse cx={cx} cy={cy + 1.4} rx={2.4} ry={1.2} fill="#2e2418" opacity={0.6} />
        <rect x={Math.round(cx - 4)} y={Math.round(cy - 1)} width={2} height={1} fill="#8a7050" opacity={0.6} />
      </g>,
    );
  }
  if (frame > v.to + FLIGHT + BOOM) return <g>{out}</g>;
  for (let s = Math.max(v.from, frame - FLIGHT - BOOM); s <= Math.min(frame, v.to); s++) {
    if ((s - v.from) % every !== 0) continue;
    const seed = s * 17 + v.x1;
    const x0 = v.x1 + (rand(seed) - 0.5) * w * 0.4;
    const x1 = v.x2 + (rand(seed + 1) - 0.5) * w;
    const y1 = v.y2 + (rand(seed + 2) - 0.5) * 8;
    const age = frame - s;
    if (age <= FLIGHT) {
      const k = age / FLIGHT;
      const x = x0 + (x1 - x0) * k;
      const gy = v.y1 + (y1 - v.y1) * k;
      const h = Math.sin(k * Math.PI) * 40;
      out.push(<rect key={`sh${s}`} x={Math.round(x - 1)} y={Math.round(gy)} width={2} height={1} fill="#000" opacity={0.25} />);
      out.push(<rect key={`o${s}`} x={Math.round(x - 1.5)} y={Math.round(gy - h - 1.5)} width={3} height={3} fill={P.ink} />);
      out.push(<rect key={`a${s}`} x={Math.round(x - 0.5)} y={Math.round(gy - h - 0.5)} width={1} height={1} fill="#fff6c8" />);
    } else if (seaY !== undefined && y1 < seaY) {
      // water geyser
      const a = age - FLIGHT;
      const h = Math.sin(Math.min(1, a / BOOM) * Math.PI) * 14;
      out.push(<rect key={`g${s}`} x={Math.round(x1 - 1.5)} y={Math.round(y1 - h)} width={3} height={Math.round(h) + 1} fill="#e6f2ff" opacity={0.9} />);
      out.push(<rect key={`g2${s}`} x={Math.round(x1 - 3)} y={Math.round(y1 - h * 0.5)} width={6} height={Math.round(h * 0.5) + 1} fill="#cfe4f8" opacity={0.6} />);
      out.push(<ellipse key={`r${s}`} cx={x1} cy={y1 + 1} rx={2 + a * 0.5} ry={1 + a * 0.2} fill="none" stroke="#e6f2ff" strokeWidth={0.6} opacity={1 - a / BOOM} />);
    } else {
      const a = age - FLIGHT;
      const r = a < 4 ? 2 + a * 2 : 10 - (a - 4) * 0.3;
      if (a < 6) {
        out.push(<circle key={`b${s}`} cx={x1} cy={y1} r={r + 1} fill={P.ink} opacity={0.6} />);
        out.push(<circle key={`c${s}`} cx={x1} cy={y1} r={r} fill={a < 2 ? P.white : "#ffb347"} />);
        out.push(<circle key={`d${s}`} cx={x1} cy={y1} r={r * 0.55} fill={P.gold} />);
      }
      for (let q = 0; q < 4; q++) {
        const sx = x1 + (rand(seed + q * 3) - 0.5) * 10;
        const sy = y1 - a * 0.6 - rand(seed + q) * 4;
        out.push(<rect key={`s${s}_${q}`} x={Math.round(sx - 2)} y={Math.round(sy - 2)} width={4} height={4} fill="#6a6a6a" opacity={0.55 * (1 - a / BOOM)} />);
      }
      out.push(<rect key={`cr${s}`} x={Math.round(x1 - 3)} y={Math.round(y1)} width={6} height={2} fill="#3a2a1a" opacity={0.5 * (1 - a / BOOM)} />);
    }
  }
  return <g>{out}</g>;
};

/** Machine-gun / rifle tracers: fast straight yellow streaks with tiny dust puffs at the target. */
const Tracers: React.FC<{ v: Volley2; frame: number }> = ({ v, frame }) => {
  const every = v.every ?? 2;
  const FLIGHT = 6;
  const w = v.w ?? 30;
  if (frame < v.from || frame > v.to + FLIGHT + 4) return null;
  const out: React.ReactNode[] = [];
  for (let s = Math.max(v.from, frame - FLIGHT - 4); s <= Math.min(frame, v.to); s++) {
    if ((s - v.from) % every !== 0) continue;
    const seed = s * 11 + v.x1 * 3;
    const x0 = v.x1 + (rand(seed) - 0.5) * 6;
    const x1 = v.x2 + (rand(seed + 1) - 0.5) * w;
    const y1 = v.y2 + (rand(seed + 2) - 0.5) * 6;
    const age = frame - s;
    if (age <= FLIGHT) {
      const k = age / FLIGHT;
      const k0 = Math.max(0, k - 0.3);
      const ax = x0 + (x1 - x0) * k0;
      const ay = v.y1 + (y1 - v.y1) * k0;
      const bx = x0 + (x1 - x0) * k;
      const by = v.y1 + (y1 - v.y1) * k;
      out.push(<line key={`t${s}`} x1={ax} y1={ay} x2={bx} y2={by} stroke="#ffe48a" strokeWidth={1} />);
      out.push(<rect key={`h${s}`} x={Math.round(bx)} y={Math.round(by)} width={1} height={1} fill={P.white} />);
    } else {
      const a = age - FLIGHT;
      out.push(<rect key={`p${s}`} x={Math.round(x1 - a / 2)} y={Math.round(y1 - a / 2)} width={1 + a} height={1 + a / 2} fill={P.dust} opacity={1 - a / 4} />);
    }
  }
  return <g>{out}</g>;
};

/** Transport planes crossing the board in formation, with ground shadows. Drawn above everything. */
export const Planes: React.FC<{ planes: Plane2[]; frame: number }> = ({ planes, frame }) => {
  const out: React.ReactNode[] = [];
  planes.forEach((pl, pi) => {
    const dur = pl.dur ?? 90;
    const t = (frame - pl.from) / dur;
    if (t < 0 || t > 1) return;
    const dir = pl.dir ?? 1;
    const n = pl.n ?? 3;
    for (let i = 0; i < n; i++) {
      const lag = i * 14;
      const x = Math.round(dir > 0 ? -40 - lag + t * (WW + 80 + n * 14) : WW + 40 + lag - t * (WW + 80 + n * 14));
      const y = Math.round(pl.y + (i % 2 ? 10 : -4) * (i ? 1 : 0) + i * 3);
      const k = `${pi}_${i}`;
      // shadow far below (planes fly high)
      out.push(<rect key={`s${k}`} x={x - 8 + 10} y={y + 30} width={18} height={2} fill="#000" opacity={0.15} />);
      out.push(<rect key={`ss${k}`} x={x - 2 + 10} y={y + 27} width={4} height={8} fill="#000" opacity={0.15} />);
      const g = (
        <g key={k} transform={dir < 0 ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
          {/* wings */}
          <rect x={x - 2} y={y - 11} width={5} height={22} fill={P.ink} />
          <rect x={x - 1} y={y - 10} width={3} height={20} fill="#6b7a3c" />
          <rect x={x - 1} y={y - 10} width={3} height={2} fill="#3d6fd9" />
          <rect x={x - 1} y={y + 8} width={3} height={2} fill="#3d6fd9" />
          {/* fuselage */}
          <rect x={x - 10} y={y - 2} width={20} height={4} fill={P.ink} />
          <rect x={x - 9} y={y - 1} width={18} height={2} fill="#8e9e58" />
          <rect x={x + 8} y={y - 1} width={2} height={2} fill="#c9ced6" />
          {/* tail */}
          <rect x={x - 11} y={y - 5} width={3} height={10} fill={P.ink} />
          <rect x={x - 10} y={y - 4} width={1} height={8} fill="#6b7a3c" />
          {/* propellers */}
          {[-6, 6].map((dy) => (
            <rect key={dy} x={x + 3} y={y + dy - (Math.floor(frame / 2) % 2 ? 2 : 0)} width={1} height={3} fill="#e6e6e6" />
          ))}
        </g>
      );
      out.push(g);
    }
  });
  return <g>{out}</g>;
};

/** Metal glints along a clash line: tiny white/gold crosses popping up. */
export const Sparks: React.FC<{ c: Clash2; frame: number; seed: number }> = ({ c, frame, seed }) => {
  if (frame < c.from || frame > c.to) return null;
  const out: React.ReactNode[] = [];
  for (let i = 0; i < 5; i++) {
    const cyc = 9 + i;
    const life = (frame + i * 4) % cyc;
    if (life > 4) continue;
    const id = Math.floor((frame + i * 4) / cyc) * 7 + i + seed * 31;
    const x = Math.round(c.x1 + rand(id) * (c.x2 - c.x1));
    const y = Math.round(c.y + (rand(id + 9) - 0.5) * 2 * (c.spread ?? 6) - 2);
    const col = life < 2 ? P.white : P.gold;
    const r = life < 2 ? 2 : 3;
    out.push(
      <g key={i}>
        <rect x={x - 0.5} y={y - 0.5} width={2} height={2} fill={col} />
        <rect x={x - r} y={y} width={1} height={1} fill={col} opacity={0.8} />
        <rect x={x + r} y={y} width={1} height={1} fill={col} opacity={0.8} />
        <rect x={x} y={y - r} width={1} height={1} fill={col} opacity={0.8} />
        <rect x={x} y={y + r} width={1} height={1} fill={col} opacity={0.8} />
      </g>,
    );
  }
  return <g>{out}</g>;
};

export const _unused = WH;
