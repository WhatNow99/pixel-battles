import React, { useMemo } from "react";
import { P } from "../../lib/palette";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL } from "../../fonts";
import { Terrain2, WH, WW } from "../types";

const FR = 6; // wooden frame
export const TABLE_M = 60; // table margin around the board (visible in the tilted intro)

const G = { base: "#5a9a3e", dark: "#467d31", darker: "#3a6a28", light: "#78b850", lighter: "#94cf64" };

/** Static grass texture + table — memoized once. */
const GrassAndTable: React.FC = () => {
  const items = useMemo(() => {
    const out: React.ReactNode[] = [];
    // large soft patches (lighter / darker meadow areas)
    for (let i = 0; i < 26; i++) {
      const cx = rand(i + 11) * WW;
      const cy = rand(i + 29) * WH;
      const r = 14 + rand(i + 47) * 26;
      const col = i % 2 ? G.dark : G.light;
      for (let dy = -r; dy <= r; dy += 2) {
        const w = Math.round(Math.sqrt(r * r - dy * dy) * (1 + 0.3 * Math.sin(dy * 0.4 + i)));
        out.push(<rect key={`pa${i}_${dy}`} x={Math.round(cx - w)} y={Math.round(cy + dy)} width={w * 2} height={2} fill={col} opacity={0.35} />);
      }
    }
    // specks & tufts
    for (let i = 0; i < 2600; i++) {
      const x = Math.floor(rand(i * 3 + 1) * WW);
      const y = Math.floor(rand(i * 3 + 2) * WH);
      const k = rand(i * 3 + 3);
      if (k > 0.93) {
        out.push(<rect key={`t${i}`} x={x} y={y} width={1} height={2} fill={G.lighter} />);
        out.push(<rect key={`u${i}`} x={x + 1} y={y + 1} width={1} height={1} fill={G.light} />);
        out.push(<rect key={`v${i}`} x={x - 1} y={y + 1} width={1} height={1} fill={G.light} />);
      } else out.push(<rect key={`s${i}`} x={x} y={y} width={1} height={1} fill={k > 0.5 ? G.dark : G.light} />);
    }
    return out;
  }, []);
  const table = useMemo(() => {
    const out: React.ReactNode[] = [];
    const M = TABLE_M;
    // planks
    for (let y = -M; y < WH + M; y += 12) {
      out.push(<rect key={`pl${y}`} x={-M} y={y} width={WW + 2 * M} height={12} fill={(y / 12) % 2 ? "#5c3a22" : "#664128"} />);
      out.push(<rect key={`pk${y}`} x={-M} y={y + 11} width={WW + 2 * M} height={1} fill="#3a2414" />);
      for (let g = 0; g < 6; g++) {
        const gx = -M + rand(y * 7 + g) * (WW + 2 * M);
        out.push(<rect key={`pg${y}_${g}`} x={Math.round(gx)} y={y + 3 + (g % 3) * 3} width={10 + Math.round(rand(y + g) * 20)} height={1} fill="#4e3019" opacity={0.6} />);
      }
    }
    return out;
  }, []);
  return (
    <g>
      {table}
      {/* board shadow on table */}
      <rect x={4} y={6} width={WW} height={WH} fill="#000" opacity={0.35} />
      <rect x={0} y={0} width={WW} height={WH} fill={G.base} />
      {items}
    </g>
  );
};

const Props: React.FC<{ frame: number }> = ({ frame }) => {
  // dice, candle, scroll — outside the board, visible in the tilted intro
  const flick = Math.floor(frame / 3) % 3;
  return (
    <g>
      {/* die */}
      <g transform={`translate(${WW + 14} 40)`}>
        <rect x={0} y={0} width={16} height={16} fill="#f4ecd8" />
        <rect x={0} y={14} width={16} height={2} fill="#c9bfa8" />
        <rect x={14} y={0} width={2} height={16} fill="#c9bfa8" />
        {[[3, 3], [11, 3], [7, 7], [3, 11], [11, 11]].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width={2} height={2} fill="#c8392b" />
        ))}
      </g>
      {/* candle */}
      <g transform={`translate(-40 ${WH - 90})`}>
        <rect x={0} y={20} width={14} height={4} fill="#9c7a4b" />
        <rect x={3} y={4} width={8} height={17} fill="#f4ecd8" />
        <rect x={9} y={4} width={2} height={17} fill="#d9cfb8" />
        <rect x={6} y={1} width={2} height={3} fill="#1b1b24" />
        <rect x={5 + (flick === 1 ? 1 : 0)} y={-5} width={4} height={6} fill="#f2c14e" />
        <rect x={6} y={-3} width={2} height={3} fill="#fff6c8" />
        <circle cx={7} cy={-2} r={22} fill="#ffcf6a" opacity={0.08 + flick * 0.01} />
      </g>
      {/* scroll / map */}
      <g transform={`translate(-52 70) rotate(-8)`}>
        <rect x={0} y={0} width={40} height={26} fill="#e8d6a8" />
        <rect x={0} y={0} width={40} height={3} fill="#c9b07a" />
        <rect x={0} y={23} width={40} height={3} fill="#c9b07a" />
        <rect x={6} y={8} width={20} height={1} fill="#9c7a4b" />
        <rect x={6} y={12} width={26} height={1} fill="#9c7a4b" />
        <rect x={6} y={16} width={14} height={1} fill="#9c7a4b" />
        <rect x={28} y={14} width={3} height={3} fill="#c8392b" />
      </g>
    </g>
  );
};

const Frame: React.FC = () => (
  <g>
    <rect x={-FR} y={-FR} width={WW + 2 * FR} height={FR} fill={P.wood} />
    <rect x={-FR} y={WH} width={WW + 2 * FR} height={FR} fill={P.wood} />
    <rect x={-FR} y={-FR} width={FR} height={WH + 2 * FR} fill={P.wood} />
    <rect x={WW} y={-FR} width={FR} height={WH + 2 * FR} fill={P.wood} />
    <rect x={-FR} y={-FR} width={WW + 2 * FR} height={1} fill={P.woodLight} />
    <rect x={-FR} y={-FR} width={1} height={WH + 2 * FR} fill={P.woodLight} />
    <rect x={-FR} y={WH + FR - 1} width={WW + 2 * FR} height={1} fill={P.woodDark} />
    <rect x={WW + FR - 1} y={-FR} width={1} height={WH + 2 * FR} fill={P.woodDark} />
    <rect x={0} y={0} width={WW} height={2} fill="#000" opacity={0.25} />
    <rect x={0} y={0} width={2} height={WH} fill="#000" opacity={0.25} />
    {/* corner brass */}
    {[[-FR, -FR], [WW, -FR], [-FR, WH], [WW, WH]].map(([x, y], i) => (
      <rect key={i} x={x + 1} y={y + 1} width={FR - 2} height={FR - 2} fill={P.gold} />
    ))}
  </g>
);

const Tree: React.FC<{ x: number; y: number; s: number; v: number }> = ({ x, y, s, v }) => {
  const r = Math.round(4 + s * 3);
  const rows: React.ReactNode[] = [];
  // shadow
  rows.push(<ellipse key="sh" cx={x + 2} cy={y + r * 0.9} rx={r} ry={r * 0.45} fill="#000" opacity={0.25} />);
  rows.push(<rect key="tr" x={x - 1} y={y + r - 3} width={2} height={4} fill="#5e3b20" />);
  for (let dy = -r; dy <= r - 2; dy++) {
    const w = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
    const col = dy < -r * 0.4 ? "#4f9a3a" : dy > r * 0.3 ? "#1f4a1c" : "#2d6a27";
    rows.push(<rect key={dy} x={x - w} y={y + dy - 2} width={w * 2} height={1} fill={col} />);
  }
  rows.push(<rect key="hl" x={x - Math.round(r / 2)} y={y - r} width={2} height={1} fill="#8bd06a" />);
  rows.push(<rect key="hl2" x={x - Math.round(r / 2) + 2 + v} y={y - r + 2} width={1} height={1} fill="#8bd06a" />);
  return <g>{rows}</g>;
};

export const World: React.FC<{ terrain: Terrain2[]; frame: number }> = ({ terrain, frame }) => {
  return (
    <g>
      <GrassAndTable />
      <Props frame={frame} />
      {terrain.map((t, i) => (
        <TerrainPiece key={i} t={t} frame={frame} idx={i} />
      ))}
      <Frame />
    </g>
  );
};

/** Drifting cloud shadows — drawn above units for atmosphere. */
export const CloudShadows: React.FC<{ frame: number }> = ({ frame }) => {
  const clouds = [0, 1, 2];
  return (
    <g opacity={0.13}>
      {clouds.map((i) => {
        const x = ((frame * (0.12 + i * 0.03) + i * 110) % (WW + 160)) - 80;
        const y = 60 + i * 130;
        return (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={46} ry={20} fill="#0a1a10" />
            <ellipse cx={x + 30} cy={y + 8} rx={30} ry={14} fill="#0a1a10" />
            <ellipse cx={x - 28} cy={y + 6} rx={26} ry={12} fill="#0a1a10" />
          </g>
        );
      })}
    </g>
  );
};

/** x of an edge polyline at height y (linear interpolation, clamped). */
const edgeAt = (pts: { x: number; y: number }[], y: number) => {
  if (y <= pts[0].y) return pts[0].x;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (y <= b.y) return a.x + ((b.x - a.x) * (y - a.y)) / Math.max(1, b.y - a.y);
  }
  return pts[pts.length - 1].x;
};

const TerrainPiece: React.FC<{ t: Terrain2; frame: number; idx: number }> = ({ t, frame, idx }) => {
  switch (t.type) {
    case "river": {
      const freq = t.freq ?? 0.022;
      const rows: React.ReactNode[] = [];
      for (let y = 0; y < WH; y += 1) {
        const c = t.x + Math.sin(y * freq + idx) * t.amp;
        const l = Math.round(c - t.width / 2);
        const w = t.width;
        rows.push(<rect key={`b${y}`} x={l - 3} y={y} width={w + 6} height={1} fill="#c9a663" />);
        rows.push(<rect key={`w${y}`} x={l} y={y} width={w} height={1} fill="#3a6fb0" />);
        rows.push(<rect key={`d${y}`} x={l + 3} y={y} width={w - 6} height={1} fill="#2f5f9e" />);
        const wave = (y + Math.floor(frame / 3)) % 11;
        if (wave === 0) rows.push(<rect key={`h${y}`} x={l + 2 + ((y * 7) % (w - 6))} y={y} width={3} height={1} fill="#8fc0f0" />);
        if (y % 9 === 0) {
          // reeds on the banks
          rows.push(<rect key={`r${y}`} x={l - 4} y={y - 2} width={1} height={3} fill="#3a6a28" />);
          rows.push(<rect key={`r2${y}`} x={l + w + 3} y={y + 3} width={1} height={3} fill="#3a6a28" />);
          rows.push(<rect key={`rt${y}`} x={l - 4} y={y - 3} width={1} height={1} fill="#7a5a34" />);
        }
      }
      return <g>{rows}</g>;
    }
    case "sea": {
      const out: React.ReactNode[] = [];
      out.push(<rect key="sea" x={0} y={t.y1} width={WW} height={t.y2 - t.y1} fill="#2f63a3" />);
      // depth bands
      out.push(<rect key="deep" x={0} y={t.y1 + 18} width={WW} height={t.y2 - t.y1 - 30} fill="#2a5794" />);
      // moving wave dashes
      for (let i = 0; i < 70; i++) {
        const wy = t.y1 + 4 + Math.floor(rand(i * 7 + 3) * (t.y2 - t.y1 - 8));
        const wx = Math.floor((rand(i * 5 + 1) * (WW + 20) + frame * (0.15 + rand(i) * 0.1)) % (WW + 20)) - 10;
        const ph = Math.floor((frame + i * 9) / 12) % 3;
        out.push(<rect key={`wv${i}`} x={wx} y={wy} width={ph === 1 ? 4 : 3} height={1} fill={i % 4 ? "#4f86c6" : "#8fc0f0"} />);
      }
      // foam along the shore lines (top = France beach, bottom = England)
      for (let x = 0; x < WW; x += 2) {
        const o1 = Math.round(Math.sin(x * 0.15 + frame * 0.08) * 1.5 + Math.sin(x * 0.05) * 1);
        out.push(<rect key={`ft${x}`} x={x} y={t.y1 + o1} width={2} height={2} fill="#e8f4ff" opacity={0.85} />);
        out.push(<rect key={`fb${x}`} x={x} y={t.y2 - 2 - o1} width={2} height={2} fill="#e8f4ff" opacity={0.7} />);
      }
      return <g>{out}</g>;
    }
    case "beach": {
      const out: React.ReactNode[] = [];
      out.push(<rect key="b" x={0} y={t.y1} width={WW} height={t.y2 - t.y1} fill="#e2c482" />);
      out.push(<rect key="bw" x={0} y={t.y2 - 6} width={WW} height={6} fill="#c9a663" />); // wet sand
      out.push(<rect key="bd" x={0} y={t.y1} width={WW} height={2} fill="#b89458" />); // bluff edge
      for (let i = 0; i < 180; i++) {
        const x = Math.floor(rand(i * 3 + 400) * WW);
        const y = t.y1 + 2 + Math.floor(rand(i * 3 + 401) * (t.y2 - t.y1 - 4));
        out.push(<rect key={`s${i}`} x={x} y={y} width={1} height={1} fill={i % 3 ? "#c9a663" : "#f2dca0"} />);
      }
      return <g>{out}</g>;
    }
    case "bunker": {
      const dead = t.destroyAt !== undefined && frame >= t.destroyAt;
      const { x, y } = t;
      if (dead) {
        const out: React.ReactNode[] = [<ellipse key="cr" cx={x} cy={y + 2} rx={10} ry={5} fill="#3a2a1a" opacity={0.7} />];
        for (let k = 0; k < 7; k++) out.push(<rect key={k} x={x - 8 + Math.floor(rand(k + x) * 16)} y={y - 2 + Math.floor(rand(k * 3 + x) * 6)} width={3} height={2} fill={k % 2 ? "#9a9aa0" : "#6f6f76"} />);
        // lingering smoke
        for (let k = 0; k < 4; k++) {
          const life = (frame + k * 15) % 60;
          out.push(<rect key={`sm${k}`} x={Math.round(x - 2 + life * 0.15 + Math.sin(life / 8) * 2)} y={Math.round(y - 4 - life * 0.4)} width={3} height={3} fill="#5a5a60" opacity={0.5 * (1 - life / 60)} />);
        }
        return <g>{out}</g>;
      }
      return (
        <g>
          <ellipse cx={x + 2} cy={y + 5} rx={11} ry={4} fill="#000" opacity={0.25} />
          <rect x={x - 10} y={y - 5} width={20} height={10} fill="#9a9aa0" />
          <rect x={x - 10} y={y - 5} width={20} height={2} fill="#c3c3c8" />
          <rect x={x + 8} y={y - 5} width={2} height={10} fill="#6f6f76" />
          <rect x={x - 6} y={y + 1} width={12} height={2} fill="#1b1b24" />
          <rect x={x - 10} y={y + 5} width={20} height={1} fill="#1b1b24" />
          <rect x={x - 11} y={y - 6} width={22} height={1} fill="#1b1b24" />
        </g>
      );
    }
    case "hedgehogs": {
      const out: React.ReactNode[] = [];
      for (let i = 0; i < t.n; i++) {
        const x = Math.round(t.x1 + (i + 0.5) * ((t.x2 - t.x1) / t.n) + (rand(i + 70) - 0.5) * 6);
        const y = Math.round(t.y + (rand(i + 90) - 0.5) * 8);
        out.push(
          <g key={i}>
            <rect x={x - 1} y={y + 2} width={6} height={1} fill="#000" opacity={0.25} />
            <rect x={x - 2} y={y - 2} width={1} height={1} fill="#3a3a44" />
            <rect x={x - 1} y={y - 1} width={1} height={1} fill="#3a3a44" />
            <rect x={x} y={y} width={1} height={1} fill="#55555f" />
            <rect x={x + 1} y={y + 1} width={1} height={1} fill="#3a3a44" />
            <rect x={x + 2} y={y - 2} width={1} height={1} fill="#3a3a44" />
            <rect x={x + 1} y={y - 1} width={1} height={1} fill="#3a3a44" />
            <rect x={x - 1} y={y + 1} width={1} height={1} fill="#3a3a44" />
            <rect x={x} y={y - 3} width={1} height={6} fill="#55555f" />
          </g>,
        );
      }
      return <g>{out}</g>;
    }
    case "sign": {
      const w = t.text.length * 4 + 6;
      return (
        <g>
          <rect x={t.x} y={t.y + 7} width={1} height={8} fill="#3a2414" />
          <rect x={t.x - w / 2 + 2} y={t.y + 2} width={w} height={8} fill="#000" opacity={0.25} />
          <rect x={t.x - w / 2} y={t.y} width={w} height={8} fill={t.color ?? "#e8d6a8"} />
          <rect x={t.x - w / 2} y={t.y + 7} width={w} height={1} fill="#9c7a4b" />
          <text x={t.x} y={t.y + 6} textAnchor="middle" fontFamily={FONT_SMALL} fontSize={6} fill="#1b1b24">
            {t.text}
          </text>
        </g>
      );
    }
    case "trees": {
      const out: React.ReactNode[] = [];
      const d = t.density ?? 1;
      let n = 0;
      for (let y = t.y; y < t.y + t.h; y += 9 / d) {
        for (let x = t.x; x < t.x + t.w; x += 10 / d) {
          n++;
          const jx = (rand(n * 3 + idx * 50) - 0.5) * 6;
          const jy = (rand(n * 5 + idx * 50) - 0.5) * 6;
          out.push(<Tree key={n} x={Math.round(x + jx)} y={Math.round(y + jy)} s={rand(n + idx)} v={n % 3} />);
        }
      }
      return <g>{out}</g>;
    }
    case "rocks": {
      const out: React.ReactNode[] = [];
      for (let i = 0; i < t.n; i++) {
        const x = Math.round(t.x + (rand(i * 7 + idx) - 0.5) * t.spread);
        const y = Math.round(t.y + (rand(i * 11 + idx) - 0.5) * t.spread);
        const w = 3 + Math.floor(rand(i + idx * 9) * 4);
        out.push(
          <g key={i}>
            <rect x={x + 1} y={y + 2} width={w} height={2} fill="#000" opacity={0.25} />
            <rect x={x} y={y} width={w} height={3} fill="#8a8f99" />
            <rect x={x} y={y} width={w - 1} height={1} fill="#c9ced6" />
            <rect x={x + w - 1} y={y + 1} width={1} height={2} fill="#4f535b" />
          </g>,
        );
      }
      return <g>{out}</g>;
    }
    case "road": {
      const out: React.ReactNode[] = [];
      for (let i = 0; i < t.points.length - 1; i++) {
        const a = t.points[i];
        const b = t.points[i + 1];
        const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
        for (let s = 0; s <= steps; s++) {
          const x = Math.round(a.x + ((b.x - a.x) * s) / steps);
          const y = Math.round(a.y + ((b.y - a.y) * s) / steps);
          out.push(<rect key={`${i}-${s}`} x={x - 3} y={y - 3} width={6} height={6} fill="#a8865a" />);
          if (s % 5 === 0) out.push(<rect key={`p${i}-${s}`} x={x - 1} y={y} width={1} height={1} fill="#7d6040" />);
        }
      }
      return <g>{out}</g>;
    }
    case "hill": {
      const out: React.ReactNode[] = [];
      const bands = [
        { k: 1, c: "#467d31" },
        { k: 0.72, c: "#5a9a3e" },
        { k: 0.45, c: "#78b850" },
      ];
      bands.forEach((b, bi) => {
        const rx = t.rx * b.k;
        const ry = t.ry * b.k;
        for (let dy = -ry; dy <= ry; dy++) {
          const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy / ry) ** 2)));
          out.push(<rect key={`${bi}_${dy}`} x={Math.round(t.x - w - bi)} y={Math.round(t.y + dy - bi * 2)} width={w * 2} height={1} fill={b.c} />);
        }
      });
      return <g>{out}</g>;
    }
    case "camp": {
      const c = P[t.faction];
      const n = t.tents ?? 4;
      const out: React.ReactNode[] = [];
      for (let k = 0; k < n; k++) {
        const x = t.x + (k % 3) * 13 - 13;
        const y = t.y + Math.floor(k / 3) * 11;
        out.push(
          <g key={k}>
            <rect x={x + 2} y={y + 8} width={11} height={2} fill="#000" opacity={0.25} />
            <polygon points={`${x},${y + 8} ${x + 5.5},${y} ${x + 11},${y + 8}`} fill="#f4ecd8" />
            <polygon points={`${x + 5.5},${y} ${x + 11},${y + 8} ${x + 7},${y + 8}`} fill="#d9cfb8" />
            <rect x={x + 4} y={y + 5} width={3} height={3} fill="#5e3b20" />
            <rect x={x} y={y + 7} width={11} height={1} fill={c[0]} />
          </g>,
        );
      }
      // waving flag
      const fx = t.x + 26;
      const fy = t.y - 10;
      out.push(<rect key="pole" x={fx} y={fy} width={1} height={18} fill="#5e3b20" />);
      for (let col = 0; col < 8; col++) {
        const off = Math.round(Math.sin(frame * 0.25 - col * 0.8) * 1);
        out.push(<rect key={`f${col}`} x={fx + 1 + col} y={fy + off} width={1} height={5} fill={col === 7 ? c[2] : c[0]} />);
        if (col === 3) out.push(<rect key="em" x={fx + 1 + col} y={fy + off + 2} width={2} height={1} fill={P.gold} />);
      }
      return <g>{out}</g>;
    }
    case "cliffs": {
      const out: React.ReactNode[] = [];
      const left = t.side === "left";
      for (let y = 0; y < WH; y++) {
        const e = Math.round(edgeAt(t.edge, y) + Math.sin(y * 0.31 + idx) * 1.5 + Math.sin(y * 0.07) * 2);
        const x0 = left ? 0 : e;
        const w = left ? e : WW - e;
        out.push(<rect key={`c${y}`} x={x0} y={y} width={w} height={1} fill="#8c7c66" />);
        // darker cliff face along the pass, plus a shadow cast onto the grass
        out.push(<rect key={`f${y}`} x={left ? e - 4 : e} y={y} width={4} height={1} fill="#5f5242" />);
        out.push(<rect key={`s${y}`} x={left ? e : e - 3} y={y} width={3} height={1} fill="#000" opacity={0.22} />);
        if (y % 3 === 0) {
          // ridges / highlights
          const r = rand(y * 13 + idx * 7);
          const hx = left ? Math.floor(r * Math.max(1, e - 10)) : e + 6 + Math.floor(r * Math.max(1, WW - e - 10));
          out.push(<rect key={`h${y}`} x={hx} y={y} width={3 + Math.floor(r * 5)} height={1} fill={y % 2 ? "#b3a389" : "#6f6150"} />);
        }
        if (y % 11 === 0) {
          // scrub / mountain pines
          const r = rand(y * 5 + idx);
          const px = left ? 4 + Math.floor(r * Math.max(1, e - 16)) : e + 8 + Math.floor(r * Math.max(1, WW - e - 16));
          out.push(<rect key={`p${y}`} x={px} y={y} width={4} height={3} fill="#2d5a27" />);
          out.push(<rect key={`pl${y}`} x={px} y={y} width={2} height={1} fill="#5c9a44" />);
        }
      }
      return <g>{out}</g>;
    }
    case "coast": {
      const out: React.ReactNode[] = [];
      const left = t.side === "left";
      for (let y = 0; y < WH; y++) {
        const e = Math.round(edgeAt(t.edge, y) + Math.sin(y * 0.12 + idx) * 2);
        const x0 = left ? 0 : e;
        const w = left ? e : WW - e;
        out.push(<rect key={`b${y}`} x={left ? e : e - 4} y={y} width={4} height={1} fill="#e2c482" />);
        out.push(<rect key={`w${y}`} x={x0} y={y} width={w} height={1} fill="#2f63a3" />);
        out.push(<rect key={`d${y}`} x={left ? 0 : e + 14} y={y} width={Math.max(0, w - 14)} height={1} fill="#2a5794" />);
        const o = Math.round(Math.sin(y * 0.2 + frame * 0.09) * 1.5);
        if (y % 2 === 0) out.push(<rect key={`fo${y}`} x={(left ? e - 2 : e) + o} y={y} width={2} height={2} fill="#e8f4ff" opacity={0.85} />);
      }
      for (let i = 0; i < 40; i++) {
        const wy = Math.floor((rand(i * 7 + 3) * WH + frame * (0.12 + rand(i) * 0.08)) % WH);
        const e = edgeAt(t.edge, wy);
        const wx = left ? Math.floor(rand(i * 5 + 1) * (e - 8)) : Math.floor(e + 6 + rand(i * 5 + 1) * (WW - e - 10));
        out.push(<rect key={`wv${i}`} x={wx} y={wy} width={i % 3 ? 3 : 4} height={1} fill={i % 4 ? "#4f86c6" : "#8fc0f0"} />);
      }
      return <g>{out}</g>;
    }
    case "wall": {
      const out: React.ReactNode[] = [];
      const gaps = t.gaps ?? [];
      for (let x = t.x1; x < t.x2; x += 5) {
        if (gaps.some((g) => Math.abs(g - x) < 5)) {
          out.push(<rect key={`r${x}`} x={x + 1} y={t.y + 2} width={3} height={2} fill="#9a9488" />); // rubble
          continue;
        }
        out.push(<rect key={`sh${x}`} x={x + 1} y={t.y + 4} width={5} height={2} fill="#000" opacity={0.25} />);
        out.push(<rect key={`s${x}`} x={x} y={t.y} width={5} height={4} fill="#b9b2a3" />);
        out.push(<rect key={`l${x}`} x={x} y={t.y} width={4} height={1} fill="#e0d9c8" />);
        out.push(<rect key={`d${x}`} x={x + 4} y={t.y} width={1} height={4} fill="#7c7668" />);
        out.push(<rect key={`m${x}`} x={x} y={t.y + 2} width={5} height={1} fill="#8f897b" />);
      }
      return <g>{out}</g>;
    }
    case "trail": {
      const out: React.ReactNode[] = [];
      let n = 0;
      for (let i = 0; i < t.points.length - 1; i++) {
        const a = t.points[i];
        const b = t.points[i + 1];
        const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
        for (let s = 0; s <= steps; s += 1) {
          n++;
          if (n % 4 > 1) continue;
          const x = Math.round(a.x + ((b.x - a.x) * s) / steps);
          const y = Math.round(a.y + ((b.y - a.y) * s) / steps);
          out.push(<rect key={`${i}-${s}`} x={x - 1} y={y - 1} width={2} height={2} fill="#d9c08a" />);
        }
      }
      return <g>{out}</g>;
    }
    case "city": {
      const out: React.ReactNode[] = [];
      const wy = t.wallY;
      const open = t.gate ? Math.max(0, Math.min(1, kf(frame, t.gate))) : 0;
      // paved ground + main street from the gate
      out.push(<rect key="pv" x={0} y={0} width={WW} height={wy} fill="#cdb68c" />);
      for (let i = 0; i < 220; i++) out.push(<rect key={`pd${i}`} x={Math.floor(rand(i * 3 + 900) * WW)} y={Math.floor(rand(i * 3 + 901) * wy)} width={2} height={1} fill={i % 2 ? "#b89f74" : "#ddc9a0"} />);
      out.push(<rect key="st" x={t.gateX - 8} y={0} width={16} height={wy} fill="#bfa77a" />);
      out.push(<rect key="st2" x={0} y={Math.round(wy * 0.45)} width={WW} height={8} fill="#bfa77a" />);
      // houses (flat roofs, terracotta or whitewashed), leaving the streets free
      let n = 0;
      for (let y = 6; y < wy - 14; y += 15) {
        for (let x = 4; x < WW - 14; x += 17) {
          n++;
          if (Math.abs(x + 7 - t.gateX) < 16) continue;
          if (Math.abs(y + 5 - (wy * 0.45 + 4)) < 10) continue;
          if (Math.abs(x + 7 - t.gateX) < 34 && y < 34) continue; // temple square
          if (rand(n * 7 + 3) < 0.15) continue;
          const hw = 11 + Math.floor(rand(n) * 4);
          const hh = 9 + Math.floor(rand(n + 1) * 3);
          const roof = rand(n + 2) < 0.6 ? ["#b8623a", "#8a4a2a", "#d8885a"] : ["#efe6cf", "#c9bd9c", "#ffffff"];
          out.push(<rect key={`hs${n}`} x={x + 2} y={y + 2} width={hw} height={hh} fill="#000" opacity={0.25} />);
          out.push(<rect key={`h${n}`} x={x} y={y} width={hw} height={hh} fill={roof[0]} />);
          out.push(<rect key={`hd${n}`} x={x} y={y + hh - 2} width={hw} height={2} fill={roof[1]} />);
          out.push(<rect key={`hl${n}`} x={x} y={y} width={hw} height={1} fill={roof[2]} />);
          if (n % 3 === 0) out.push(<rect key={`hy${n}`} x={x + 3} y={y + 3} width={4} height={3} fill={roof[1]} />);
        }
      }
      // temple with columns
      const tx = t.gateX;
      out.push(<rect key="ts" x={tx - 20} y={12} width={42} height={22} fill="#000" opacity={0.25} />);
      out.push(<rect key="tb" x={tx - 22} y={8} width={44} height={22} fill="#efe6cf" />);
      out.push(<rect key="tr" x={tx - 22} y={8} width={44} height={9} fill="#b8623a" />);
      out.push(<rect key="tr2" x={tx - 22} y={16} width={44} height={1} fill="#8a4a2a" />);
      for (let k = 0; k < 6; k++) out.push(<rect key={`tc${k}`} x={tx - 20 + k * 8} y={18} width={3} height={11} fill="#c9bd9c" />);
      // the wall: thick stone band with battlements, towers, gate
      out.push(<rect key="ws" x={0} y={wy + 12} width={WW} height={3} fill="#000" opacity={0.3} />);
      out.push(<rect key="w" x={0} y={wy} width={WW} height={12} fill="#d8c8a0" />);
      out.push(<rect key="wd" x={0} y={wy + 9} width={WW} height={3} fill="#b3a07a" />);
      out.push(<rect key="wl" x={0} y={wy} width={WW} height={1} fill="#efe2bf" />);
      for (let x = 0; x < WW; x += 6) out.push(<rect key={`cr${x}`} x={x} y={wy + 2} width={3} height={2} fill="#b3a07a" />);
      for (let x = 2; x < WW; x += 9) out.push(<rect key={`bk${x}`} x={x} y={wy + 6} width={1} height={3} fill="#b3a07a" />);
      for (const tw of t.towers ?? []) {
        out.push(<rect key={`tws${tw}`} x={tw - 8} y={wy - 3} width={19} height={19} fill="#000" opacity={0.3} />);
        out.push(<rect key={`tw${tw}`} x={tw - 9} y={wy - 4} width={18} height={18} fill="#e0d2ac" />);
        out.push(<rect key={`twd${tw}`} x={tw + 6} y={wy - 4} width={3} height={18} fill="#b3a07a" />);
        out.push(<rect key={`twi${tw}`} x={tw - 6} y={wy - 1} width={12} height={12} fill="#c9b78f" />);
        for (let k = 0; k < 4; k++) out.push(<rect key={`twc${tw}${k}`} x={tw - 9 + k * 5} y={wy - 4} width={3} height={2} fill="#b3a07a" />);
      }
      // gate: dark passage, two wooden doors swing open
      const gx = t.gateX;
      out.push(<rect key="gp" x={gx - 8} y={wy - 1} width={16} height={14} fill="#2a1a10" />);
      const dw = Math.round(8 * (1 - open));
      if (dw > 0) {
        out.push(<rect key="gl" x={gx - 8} y={wy} width={dw} height={12} fill="#7a4f2c" />);
        out.push(<rect key="gr" x={gx + 8 - dw} y={wy} width={dw} height={12} fill="#6b4428" />);
        out.push(<rect key="gb" x={gx - 8} y={wy + 5} width={16} height={1} fill="#3a2414" opacity={dw > 6 ? 1 : 0} />);
      }
      out.push(<rect key="gt1" x={gx - 13} y={wy - 5} width={6} height={18} fill="#e0d2ac" />);
      out.push(<rect key="gt2" x={gx + 7} y={wy - 5} width={6} height={18} fill="#e0d2ac" />);
      out.push(<rect key="gt3" x={gx + 11} y={wy - 5} width={2} height={18} fill="#b3a07a" />);
      return <g>{out}</g>;
    }
    case "flowers": {
      const out: React.ReactNode[] = [];
      for (let i = 0; i < t.n; i++) {
        const x = Math.floor(rand(i * 13 + 7) * WW);
        const y = Math.floor(rand(i * 17 + 3) * WH);
        const col = ["#ffffff", "#ffe48a", "#ff9ab0", "#c4a3ff"][i % 4];
        out.push(
          <g key={i}>
            <rect x={x} y={y} width={1} height={1} fill={col} />
            <rect x={x - 1} y={y + 1} width={1} height={1} fill={col} opacity={0.7} />
            <rect x={x + 1} y={y + 1} width={1} height={1} fill={col} opacity={0.7} />
            <rect x={x} y={y + 2} width={1} height={1} fill={G.darker} />
          </g>,
        );
      }
      return <g>{out}</g>;
    }
  }
};
