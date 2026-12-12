// Ambient + battle detail layers drawn inside the board SVG (board px, 240 x 427).
// All deterministic (frame + seed), so every render is identical.
import React from "react";
import { P } from "../../lib/palette";
import { rand } from "../../lib/anim";
import { Blast2, Clash2, Flyover2, Terrain2, Volley2, WH, WW } from "../types";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawPlane } from "../sprites/units";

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
  if (frame < v.from || frame > v.to + 40) return null;
  if (v.kind === "tracer") return <Tracers v={v} frame={frame} />;
  const shell = v.kind === "shell";
  const every = v.every ?? 3;
  const FLIGHT = shell ? 26 : 20;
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
      const h = Math.sin(k * Math.PI) * (shell ? 44 : 26); // height of the arc
      const dy = (v.y2 - v.y1) / FLIGHT - Math.cos(k * Math.PI) * 26 * Math.PI / FLIGHT;
      const dx = (x1 - x0) / FLIGHT;
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      out.push(<rect key={`sh${s}`} x={Math.round(x - 1)} y={Math.round(gy)} width={3} height={1} fill="#000" opacity={0.22} />);
      if (shell) {
        // glowing shell with a short smoke trail
        out.push(<rect key={`g${s}`} x={Math.round(x - 1)} y={Math.round(gy - h - 1)} width={3} height={3} fill="#ffe48a" />);
        out.push(<rect key={`c${s}`} x={Math.round(x)} y={Math.round(gy - h)} width={1} height={1} fill="#ffffff" />);
        for (let q = 1; q < 4; q++) out.push(<rect key={`t${s}_${q}`} x={Math.round(x - ux * q * 2)} y={Math.round(gy - h - uy * q * 2)} width={2} height={2} fill="#c9ced6" opacity={0.6 - q * 0.15} />);
        continue;
      }
      // arrow: dark outline, wooden shaft, bright tip and fletching in faction colour
      for (let q = 0; q < 5; q++) {
        const px = Math.round(x - ux * q);
        const py = Math.round(gy - h - uy * q);
        const fill = q === 0 ? P.white : q >= 4 ? col : "#7a5230";
        out.push(<rect key={`o${s}_${q}`} x={px - 0.5} y={py - 0.5} width={2} height={2} fill={P.ink} opacity={0.55} />);
        out.push(<rect key={`a${s}_${q}`} x={px} y={py} width={1} height={1} fill={fill} />);
      }
    } else if (shell && age - FLIGHT < 14) {
      out.push(<BlastSprite key={`i${s}`} x={x1} y={v.y2} age={age - FLIGHT} size={0.6} />);
    } else if (!shell && age - FLIGHT < 6) {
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

/** Flat, fast tracer streaks (cartoon gunfire), no arc. */
const Tracers: React.FC<{ v: Volley2; frame: number }> = ({ v, frame }) => {
  if (frame < v.from || frame > v.to + 10) return null;
  const every = v.every ?? 2;
  const FL = 8;
  const col = v.faction ? P[v.faction][1] : "#ffe48a";
  const out: React.ReactNode[] = [];
  for (let s = Math.max(v.from, frame - FL); s <= Math.min(frame, v.to); s++) {
    if ((s - v.from) % every !== 0) continue;
    const w = v.w ?? 40;
    const x0 = v.x1 + (rand(s * 7 + v.x1) - 0.5) * w;
    const x1 = v.x2 + (rand(s * 7 + 1 + v.x1) - 0.5) * w;
    const k = (frame - s) / FL;
    const x = x0 + (x1 - x0) * k;
    const y = v.y1 + (v.y2 - v.y1) * k;
    const dx = (x1 - x0) / FL;
    const dy = (v.y2 - v.y1) / FL;
    const len = Math.hypot(dx, dy) || 1;
    for (let q = 0; q < 4; q++)
      out.push(<rect key={`${s}_${q}`} x={Math.round(x - (dx / len) * q)} y={Math.round(y - (dy / len) * q)} width={1} height={1} fill={q === 0 ? "#ffffff" : col} opacity={1 - q * 0.22} />);
  }
  return <g>{out}</g>;
};

/** Pixel explosion: white core, orange/yellow fireball, then rising grey smoke. */
export const BlastSprite: React.FC<{ x: number; y: number; age: number; size?: number }> = ({ x, y, age, size = 1 }) => {
  const out: React.ReactNode[] = [];
  const R = (3 + Math.min(age, 6) * 1.6) * size;
  if (age < 9) {
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(i + Math.round(x)) * 0.4;
      const rr = R * (0.55 + rand(i * 3 + Math.round(y)) * 0.5);
      const bx = Math.round(x + Math.cos(a) * rr);
      const by = Math.round(y + Math.sin(a) * rr * 0.8);
      const c = age < 2 ? "#ffffff" : i % 3 === 0 ? "#e8692c" : i % 3 === 1 ? "#f2c14e" : "#ffe48a";
      const sz = Math.max(1, Math.round((age < 5 ? 3 : 2) * size + 0.5));
      out.push(<rect key={`f${i}`} x={bx - 1} y={by - 1} width={sz} height={sz} fill={c} />);
    }
    out.push(<ellipse key="core" cx={x} cy={y} rx={R * 0.55} ry={R * 0.45} fill={age < 3 ? "#ffffff" : "#ffe48a"} />);
  }
  if (age >= 3) {
    for (let i = 0; i < 6; i++) {
      const life = age - 3 - i;
      if (life < 0 || life > 30) continue;
      const sx = Math.round(x + (rand(i * 11 + Math.round(x)) - 0.5) * R * 1.6 + life * 0.2);
      const sy = Math.round(y - life * 0.6 * size - 2);
      const s = Math.round((2 + life / 8) * size + 1);
      out.push(<rect key={`s${i}`} x={sx} y={sy} width={s} height={s} fill={i % 2 ? "#6a6a72" : "#8a8a92"} opacity={0.75 * (1 - life / 30)} />);
    }
  }
  return <g>{out}</g>;
};

export const Blasts: React.FC<{ blasts: Blast2[]; frame: number }> = ({ blasts, frame }) => (
  <g>
    {blasts.map((b, i) => {
      const age = frame - b.f;
      if (age < 0) return null;
      return (
        <g key={i}>
          {age < 400 ? <ellipse cx={b.x} cy={b.y + 1} rx={5 * (b.size ?? 1)} ry={2.5 * (b.size ?? 1)} fill="#3a2a1a" opacity={0.45} /> : null}
          {age < 40 ? <BlastSprite x={b.x} y={b.y} age={age} size={b.size ?? 1} /> : null}
        </g>
      );
    })}
  </g>
);

/** Planes crossing the board bottom→top (dir 1) with ground shadows; optional paratrooper drop. */
export const Flyovers: React.FC<{ list: Flyover2[]; frame: number }> = ({ list, frame }) => {
  const out: React.ReactNode[] = [];
  list.forEach((fl, li) => {
    const t = (frame - fl.from) / fl.dur;
    if (t < 0) return;
    const dir = fl.dir ?? 1;
    const n = fl.n ?? 3;
    const pix = cached(`plane|${fl.color ?? ""}|${Math.floor(frame / 2) % 2}`, () => drawPlane({ frame: (Math.floor(frame / 2) % 2) * 2, color: fl.color }));
    for (let i = 0; i < n; i++) {
      const ox = (i - (n - 1) / 2) * 22;
      const oy = Math.abs(i - (n - 1) / 2) * 14;
      const py = dir > 0 ? WH + 30 - t * (WH + 80) + oy : -30 + t * (WH + 80) - oy;
      const px = fl.x + ox;
      // paratroopers leave the plane as it passes the drop line, then drift down for 45 frames
      if (fl.drop) {
        const tDrop = (WH + 30 + oy - fl.drop.y) / (WH + 80);
        const fDrop = fl.from + tDrop * fl.dur;
        for (let k = 0; k < 4; k++) {
          const age = frame - (fDrop + k * 3);
          if (age < 0 || age > 48) continue;
          const sp = fl.drop.spread ?? 10;
          const lx = Math.round(px + (rand(li * 31 + i * 7 + k) - 0.5) * sp * 2 + Math.sin(age / 7 + k) * 2);
          const ly = Math.round(fl.drop.y - k * 5 + (rand(k + i) - 0.5) * 6);
          const h = Math.max(0, 1 - age / 45);
          const sc = 1 + h * 0.8;
          out.push(<ellipse key={`ps${li}_${i}_${k}`} cx={lx + 2} cy={ly + 3} rx={2.5} ry={1} fill="#000" opacity={0.25 + (1 - h) * 0.15} />);
          if (h > 0 && fl.drop.crate)
            out.push(
              <g key={`p${li}_${i}_${k}`} transform={`translate(${lx} ${Math.round(ly - h * 26)}) scale(${sc})`}>
                <ellipse cx={0} cy={-5} rx={4} ry={2.6} fill="#f4ecd8" />
                <rect x={-4} y={-5} width={8} height={1} fill="#c9bfa8" />
                <rect x={-3} y={-3} width={1} height={3} fill="#c9bfa8" />
                <rect x={2} y={-3} width={1} height={3} fill="#c9bfa8" />
                <rect x={-2} y={0} width={4} height={3} fill="#a8683a" />
                <rect x={-2} y={0} width={4} height={1} fill="#d29a5e" />
              </g>,
            );
          else if (!h && fl.drop.crate)
            out.push(<rect key={`cl${li}_${i}_${k}`} x={lx - 2} y={ly} width={4} height={3} fill="#a8683a" />);
          else if (h > 0)
            out.push(
              <g key={`p${li}_${i}_${k}`} transform={`translate(${lx} ${Math.round(ly - h * 26)}) scale(${sc})`}>
                <ellipse cx={0} cy={-4} rx={4} ry={2.6} fill="#f4ecd8" />
                <rect x={-4} y={-4} width={8} height={1} fill="#c9bfa8" />
                <rect x={-3} y={-2} width={1} height={3} fill="#c9bfa8" />
                <rect x={2} y={-2} width={1} height={3} fill="#c9bfa8" />
                <rect x={-1} y={1} width={2} height={3} fill="#6f7a3c" />
                <rect x={-1} y={0} width={2} height={1} fill="#5d6b35" />
              </g>,
            );
        }
      }
      if (t > 1) continue;
      out.push(<g key={`sh${li}_${i}`} opacity={0.22}><rect x={Math.round(px - 2 + 18)} y={Math.round(py + 30)} width={20} height={3} fill="#000" /><rect x={Math.round(px + 8 + 18)} y={Math.round(py + 24)} width={3} height={14} fill="#000" /></g>);
      out.push(
        <g key={`pl${li}_${i}`} transform={`translate(${Math.round(px)} ${Math.round(py)}) rotate(${dir > 0 ? 0 : 180})`}>
          <SpriteG pix={pix} x={-12} y={-9} />
        </g>,
      );
    }
  });
  return <g>{out}</g>;
};

/** Falling snow over the board (winter episodes). intensity 0..1 */
export const Snowfall: React.FC<{ frame: number; intensity: number; x0?: number; y0?: number; w?: number; h?: number; n?: number }> = ({ frame, intensity, x0 = -60, y0 = -60, w = 360, h = 547, n = 220 }) => {
  if (intensity <= 0) return null;
  const out: React.ReactNode[] = [];
  const count = Math.round(n * intensity);
  for (let i = 0; i < count; i++) {
    const sp = 0.5 + rand(i * 3 + 1) * 0.6;
    const y = y0 + ((rand(i * 3 + 2) * h + frame * sp) % h);
    const x = x0 + ((rand(i * 3 + 3) * w + Math.sin(frame / 20 + i) * 3 + frame * 0.15) % w);
    const big = i % 5 === 0;
    out.push(<rect key={i} x={Math.round(x)} y={Math.round(y)} width={big ? 2 : 1} height={big ? 2 : 1} fill="#ffffff" opacity={big ? 0.9 : 0.75} />);
  }
  return <g>{out}</g>;
};
