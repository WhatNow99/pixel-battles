// Ambient + battle detail layers drawn inside the board SVG (board px, 240 x 427).
// All deterministic (frame + seed), so every render is identical.
import React from "react";
import { P } from "../../lib/palette";
import { rand } from "../../lib/anim";
import { Clash2, Terrain2, Volley2, WH, WW } from "../types";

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
export const Volleys: React.FC<{ v: Volley2; frame: number }> = ({ v, frame }) => {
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
