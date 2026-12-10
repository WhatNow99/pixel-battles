import React, { useMemo } from "react";
import { P } from "../../lib/palette";
import { rand } from "../../lib/anim";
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
    case "sea": {
      const rows: React.ReactNode[] = [];
      const beach = t.beach ?? 0;
      const shore = (x: number) => t.y1 + Math.round(Math.sin(x * 0.09 + frame * 0.06) * 1.5 + Math.sin(x * 0.23) * 1);
      // beach sand (dry → wet toward the water)
      if (beach > 0) {
        rows.push(<rect key="sand" x={0} y={t.y1} width={WW} height={beach} fill={P.sand} />);
        rows.push(<rect key="wet" x={0} y={t.y1} width={WW} height={Math.round(beach * 0.35)} fill={P.sandDark} />);
        rows.push(<rect key="edge" x={0} y={t.y1 + beach - 1} width={WW} height={2} fill="#b89a5a" />);
        for (let i = 0; i < 160; i++) {
          const x = Math.floor(rand(i * 5 + 1) * WW);
          const y = Math.floor(t.y1 + rand(i * 5 + 2) * beach);
          rows.push(<rect key={`sp${i}`} x={x} y={y} width={1} height={1} fill={i % 3 ? "#f0d9a0" : "#b89a5a"} />);
        }
      }
      // water body in depth bands
      const depth = t.y1 - t.y0;
      rows.push(<rect key="deep" x={0} y={t.y0} width={WW} height={depth} fill={P.waterDeep} />);
      rows.push(<rect key="mid" x={0} y={t.y0 + Math.round(depth * 0.45)} width={WW} height={Math.round(depth * 0.55)} fill={P.water} />);
      rows.push(<rect key="shal" x={0} y={t.y0 + Math.round(depth * 0.82)} width={WW} height={Math.round(depth * 0.18) + 3} fill="#4f8cc8" />);
      // animated wave crests
      for (let i = 0; i < 70; i++) {
        const y = Math.floor(t.y0 + rand(i * 7 + 3) * depth);
        const x = Math.floor(((rand(i * 7 + 4) * WW + frame * 0.25 * (0.5 + rand(i))) % (WW + 10)) - 5);
        const on = Math.floor((frame + i * 5) / 12) % 3 !== 0;
        if (on) rows.push(<rect key={`wv${i}`} x={x} y={y} width={3 + (i % 3)} height={1} fill={P.waterLight} opacity={0.8} />);
      }
      // shoreline foam
      for (let x = 0; x < WW; x += 2) {
        const y = shore(x);
        rows.push(<rect key={`fm${x}`} x={x} y={y - 2} width={2} height={3} fill="#e6f2ff" opacity={0.9} />);
        if ((x + Math.floor(frame / 4)) % 9 === 0) rows.push(<rect key={`fo${x}`} x={x} y={y - 4} width={3} height={1} fill="#e6f2ff" opacity={0.6} />);
      }
      // coast on the far side (grass above y0) gets a sandy rim
      if (t.y0 > 0) rows.push(<rect key="rim" x={0} y={t.y0 - 2} width={WW} height={2} fill={P.sand} />);
      return <g>{rows}</g>;
    }
    case "obstacles": {
      // steel beach obstacles ("hedgehogs"): little X crosses
      const out: React.ReactNode[] = [];
      for (let i = 0; i < t.n; i++) {
        const x = Math.round(4 + rand(i * 9 + 1 + idx) * (WW - 8));
        const y = Math.round(t.y + rand(i * 9 + 2 + idx) * t.h);
        out.push(
          <g key={i}>
            <rect x={x - 1} y={y + 2} width={4} height={1} fill="#000" opacity={0.25} />
            <rect x={x - 2} y={y - 2} width={1} height={1} fill="#3a3f48" />
            <rect x={x - 1} y={y - 1} width={1} height={1} fill="#3a3f48" />
            <rect x={x} y={y} width={1} height={1} fill="#5a606b" />
            <rect x={x + 1} y={y + 1} width={1} height={1} fill="#3a3f48" />
            <rect x={x + 2} y={y - 2} width={1} height={1} fill="#3a3f48" />
            <rect x={x + 1} y={y - 1} width={1} height={1} fill="#3a3f48" />
            <rect x={x - 1} y={y + 1} width={1} height={1} fill="#3a3f48" />
          </g>,
        );
      }
      return <g>{out}</g>;
    }
    case "bunker": {
      const { x, y } = t;
      const dead = t.destroyedAt !== undefined && frame >= t.destroyedAt;
      const firing = !dead && t.fireFrom !== undefined && frame >= t.fireFrom && frame <= (t.fireTo ?? 1e9);
      const out: React.ReactNode[] = [];
      out.push(<rect key="sh" x={x - 9} y={y + 5} width={20} height={3} fill="#000" opacity={0.3} />);
      out.push(<rect key="o" x={x - 10} y={y - 6} width={20} height={12} fill={P.ink} />);
      out.push(<rect key="b" x={x - 9} y={y - 5} width={18} height={10} fill={dead ? "#6a6a6a" : "#a9a9a2"} />);
      out.push(<rect key="t" x={x - 9} y={y - 5} width={18} height={2} fill={dead ? "#7d7d7d" : "#cfcfc6"} />);
      out.push(<rect key="r" x={x + 7} y={y - 5} width={2} height={10} fill="#7d7d76" />);
      out.push(<rect key="slit" x={x - 5} y={y - 3} width={10} height={2} fill={P.ink} />);
      if (firing && frame % 4 < 2) out.push(<rect key="mf" x={x - 2} y={y - 6} width={4} height={2} fill="#ffe48a" />);
      if (dead) {
        out.push(<rect key="c1" x={x - 6} y={y} width={5} height={1} fill={P.ink} />);
        out.push(<rect key="c2" x={x + 1} y={y - 2} width={1} height={4} fill={P.ink} />);
        for (let i = 0; i < 4; i++) {
          const life = (frame + i * 10) % 40;
          out.push(<rect key={`sm${i}`} x={Math.round(x - 2 + Math.sin(i + life / 8) * 2 + life * 0.15)} y={Math.round(y - 6 - life * 0.5)} width={3} height={3} fill="#555" opacity={0.6 * (1 - life / 40)} />);
        }
      }
      return <g>{out}</g>;
    }
    case "sign": {
      if (t.from !== undefined && frame < t.from) return null;
      const w = t.text.length * 4.2 + 6 + (t.arrow ? 6 : 0);
      const c = t.color ? P[t.color] : null;
      const x0 = Math.round(t.x - w / 2);
      const pa = t.from !== undefined ? Math.min(1, (frame - t.from) / 8) : 1;
      return (
        <g transform={`translate(${t.x} ${t.y + 8}) scale(1 ${pa.toFixed(2)}) translate(${-t.x} ${-t.y - 8})`}>
          <rect x={t.x} y={t.y + 3} width={1} height={6} fill="#4e2e17" />
          <rect x={x0 - 1} y={t.y - 5} width={w + 2} height={9} fill={P.ink} />
          <rect x={x0} y={t.y - 4} width={w} height={7} fill={c ? c[0] : "#d9b77a"} />
          <rect x={x0} y={t.y + 2} width={w} height={1} fill={c ? c[2] : "#a8865a"} />
          <text x={x0 + 3} y={t.y + 1.6} fontFamily={FONT_SMALL} fontSize={5.4} fill={c ? P.white : P.ink}>
            {t.text}
            {t.arrow === 1 ? " →" : t.arrow === -1 ? " ←" : ""}
          </text>
        </g>
      );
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
