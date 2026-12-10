import React, { useMemo } from "react";
import { P } from "../lib/palette";
import { rand } from "../lib/anim";
import { Terrain } from "../episodes/types";

export const BW = 270;
export const BH = 480;
const FRAME = 8; // wooden frame thickness in board px

/** Static board: wooden frame, dithered grass, terrain features, grid. Drawn in board px inside an SVG. */
export const Board: React.FC<{ terrain: Terrain[]; frame: number }> = ({ terrain, frame }) => {
  const grassSpecks = useMemo(() => {
    const out: { x: number; y: number; c: string }[] = [];
    for (let i = 0; i < 900; i++) {
      const x = Math.floor(rand(i * 3 + 1) * BW);
      const y = Math.floor(rand(i * 3 + 2) * BH);
      out.push({ x, y, c: rand(i * 3 + 3) > 0.5 ? P.grassDark : P.grassLight });
    }
    return out;
  }, []);

  return (
    <g>
      {/* grass */}
      <rect x={0} y={0} width={BW} height={BH} fill={P.grass} />
      {grassSpecks.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={1} height={1} fill={s.c} />
      ))}

      {terrain.map((t, i) => (
        <TerrainPiece key={i} t={t} frame={frame} idx={i} />
      ))}

      {/* subtle strategy-game grid */}
      {Array.from({ length: Math.floor(BW / 30) + 1 }).map((_, i) => (
        <rect key={"gx" + i} x={i * 30} y={0} width={1} height={BH} fill={P.ink} opacity={0.07} />
      ))}
      {Array.from({ length: Math.floor(BH / 30) + 1 }).map((_, i) => (
        <rect key={"gy" + i} x={0} y={i * 30} width={BW} height={1} fill={P.ink} opacity={0.07} />
      ))}

      <WoodFrame />
    </g>
  );
};

const WoodFrame: React.FC = () => {
  const grain = useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => ({
        side: i % 4,
        p: Math.floor(rand(i + 500) * 470),
        len: 6 + Math.floor(rand(i + 900) * 18),
        o: 1 + Math.floor(rand(i + 1300) * (FRAME - 2)),
      })),
    [],
  );
  return (
    <g>
      <rect x={0} y={0} width={BW} height={FRAME} fill={P.wood} />
      <rect x={0} y={BH - FRAME} width={BW} height={FRAME} fill={P.wood} />
      <rect x={0} y={0} width={FRAME} height={BH} fill={P.wood} />
      <rect x={BW - FRAME} y={0} width={FRAME} height={BH} fill={P.wood} />
      {grain.map((g, i) =>
        g.side === 0 ? (
          <rect key={i} x={g.p % BW} y={g.o} width={g.len} height={1} fill={P.woodDark} opacity={0.5} />
        ) : g.side === 1 ? (
          <rect key={i} x={g.p % BW} y={BH - FRAME + g.o} width={g.len} height={1} fill={P.woodDark} opacity={0.5} />
        ) : g.side === 2 ? (
          <rect key={i} x={g.o} y={g.p} width={1} height={g.len} fill={P.woodDark} opacity={0.5} />
        ) : (
          <rect key={i} x={BW - FRAME + g.o} y={g.p} width={1} height={g.len} fill={P.woodDark} opacity={0.5} />
        ),
      )}
      {/* highlight + inner shadow */}
      <rect x={0} y={0} width={BW} height={1} fill={P.woodLight} />
      <rect x={0} y={0} width={1} height={BH} fill={P.woodLight} />
      <rect x={FRAME} y={FRAME} width={BW - 2 * FRAME} height={2} fill={P.ink} opacity={0.35} />
      <rect x={FRAME} y={FRAME} width={2} height={BH - 2 * FRAME} fill={P.ink} opacity={0.35} />
      <rect x={FRAME - 1} y={FRAME - 1} width={BW - 2 * FRAME + 2} height={1} fill={P.woodDark} />
      <rect x={FRAME - 1} y={BH - FRAME} width={BW - 2 * FRAME + 2} height={1} fill={P.woodDark} />
      <rect x={FRAME - 1} y={FRAME - 1} width={1} height={BH - 2 * FRAME + 2} fill={P.woodDark} />
      <rect x={BW - FRAME} y={FRAME - 1} width={1} height={BH - 2 * FRAME + 2} fill={P.woodDark} />
    </g>
  );
};

const TerrainPiece: React.FC<{ t: Terrain; frame: number; idx: number }> = ({ t, frame, idx }) => {
  switch (t.type) {
    case "river": {
      const freq = t.freq ?? 0.02;
      const rows: React.ReactNode[] = [];
      const len = t.vertical === false ? BW : BH;
      for (let s = 0; s < len; s += 2) {
        const c = Math.round(t.x + Math.sin(s * freq + idx) * t.amp);
        const shimmer = Math.floor((s + frame / 2) / 8) % 5 === 0;
        if (t.vertical === false) {
          rows.push(<rect key={s} x={s} y={c - t.width / 2} width={2} height={t.width} fill={P.water} />);
          rows.push(<rect key={"b" + s} x={s} y={c - t.width / 2} width={2} height={1} fill={P.sandDark} />);
          if (shimmer) rows.push(<rect key={"l" + s} x={s} y={c - 1} width={2} height={1} fill={P.waterLight} />);
        } else {
          rows.push(<rect key={s} x={c - t.width / 2} y={s} width={t.width} height={2} fill={P.water} />);
          rows.push(<rect key={"b" + s} x={c - t.width / 2 - 1} y={s} width={1} height={2} fill={P.sandDark} />);
          rows.push(<rect key={"c" + s} x={c + t.width / 2} y={s} width={1} height={2} fill={P.sandDark} />);
          if (shimmer) rows.push(<rect key={"l" + s} x={c - 2} y={s} width={3} height={1} fill={P.waterLight} />);
        }
      }
      return <g>{rows}</g>;
    }
    case "sea": {
      const { edge, size } = t;
      const r =
        edge === "top"
          ? { x: 0, y: 0, w: BW, h: size }
          : edge === "bottom"
            ? { x: 0, y: BH - size, w: BW, h: size }
            : edge === "left"
              ? { x: 0, y: 0, w: size, h: BH }
              : { x: BW - size, y: 0, w: size, h: BH };
      const waves: React.ReactNode[] = [];
      for (let i = 0; i < 60; i++) {
        const wx = r.x + Math.floor(rand(i + 77) * r.w);
        const wy = r.y + Math.floor(rand(i + 99) * r.h);
        const on = Math.floor(frame / 10 + i) % 3 !== 0;
        if (on) waves.push(<rect key={i} x={wx} y={wy} width={4} height={1} fill={P.waterLight} />);
      }
      // beach strip
      const beach =
        edge === "bottom" ? (
          <rect x={0} y={BH - size - 10} width={BW} height={10} fill={P.sand} />
        ) : edge === "top" ? (
          <rect x={0} y={size} width={BW} height={10} fill={P.sand} />
        ) : edge === "left" ? (
          <rect x={size} y={0} width={10} height={BH} fill={P.sand} />
        ) : (
          <rect x={BW - size - 10} y={0} width={10} height={BH} fill={P.sand} />
        );
      return (
        <g>
          {beach}
          <rect x={r.x} y={r.y} width={r.w} height={r.h} fill={P.water} />
          {waves}
        </g>
      );
    }
    case "hill": {
      const rings = [t.r, t.r * 0.7, t.r * 0.4];
      const cols = [P.grassDark, P.dirt, P.sand];
      return (
        <g>
          {rings.map((rr, k) => {
            const out: React.ReactNode[] = [];
            for (let dy = -rr; dy <= rr; dy += 2) {
              const w = Math.round(Math.sqrt(Math.max(0, rr * rr - dy * dy)) * 1.4);
              out.push(
                <rect key={dy} x={t.x - w} y={t.y + dy} width={w * 2} height={2} fill={cols[k]} opacity={k === 0 ? 0.6 : 0.45} />,
              );
            }
            return <g key={k}>{out}</g>;
          })}
        </g>
      );
    }
    case "forest": {
      const trees: React.ReactNode[] = [];
      let n = 0;
      for (let y = t.y; y < t.y + t.h; y += 6) {
        for (let x = t.x; x < t.x + t.w; x += 6) {
          n++;
          const ox = Math.floor(rand(n + idx * 100) * 3);
          trees.push(
            <g key={n}>
              <rect x={x + ox} y={y} width={5} height={5} fill={P.forest} />
              <rect x={x + ox + 1} y={y} width={2} height={1} fill={P.grassLight} />
              <rect x={x + ox} y={y + 4} width={5} height={1} fill={P.ink} opacity={0.3} />
            </g>,
          );
        }
      }
      return <g>{trees}</g>;
    }
    case "road":
    case "wall": {
      const col = t.type === "road" ? P.dirt : P.rock;
      const w = t.type === "road" ? 4 : 3;
      const segs: React.ReactNode[] = [];
      for (let i = 0; i < t.points.length - 1; i++) {
        const a = t.points[i];
        const b = t.points[i + 1];
        const steps = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y));
        for (let s = 0; s <= steps; s += 1) {
          const x = Math.round(a.x + ((b.x - a.x) * s) / steps);
          const y = Math.round(a.y + ((b.y - a.y) * s) / steps);
          segs.push(<rect key={i + "-" + s} x={x - w / 2} y={y - w / 2} width={w} height={w} fill={col} />);
        }
      }
      return <g>{segs}</g>;
    }
    case "camp": {
      const c = P[t.faction];
      return (
        <g>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <rect x={t.x + k * 8} y={t.y + 2} width={6} height={4} fill={P.paper} />
              <rect x={t.x + k * 8 + 1} y={t.y} width={4} height={2} fill={P.paper} />
              <rect x={t.x + k * 8 + 2} y={t.y + 4} width={2} height={2} fill={P.ink} opacity={0.5} />
            </g>
          ))}
          <rect x={t.x + 26} y={t.y - 6} width={1} height={12} fill={P.woodDark} />
          <rect x={t.x + 27} y={t.y - 6} width={5} height={3} fill={c[0]} />
        </g>
      );
    }
  }
};
