import React from "react";
import { interpolate } from "remotion";
import { P } from "../lib/palette";
import { Arrow as ArrowT } from "../episodes/types";

/** Chunky pixel arrow that draws itself along a polyline. */
export const Arrow: React.FC<{ a: ArrowT; frame: number }> = ({ a, frame }) => {
  if (frame < a.from) return null;
  if (a.to !== undefined && frame > a.to) return null;
  const draw = a.draw ?? 20;
  const prog = interpolate(frame, [a.from, a.from + draw], [0, 1], { extrapolateRight: "clamp" });
  const fade = a.to !== undefined ? interpolate(frame, [a.to - 8, a.to], [1, 0], { extrapolateLeft: "clamp" }) : 1;

  // total length
  const segs = a.points.slice(1).map((p, i) => {
    const q = a.points[i];
    return { a: q, b: p, len: Math.hypot(p.x - q.x, p.y - q.y) };
  });
  const total = segs.reduce((s, x) => s + x.len, 0);
  let remaining = total * prog;
  const dots: { x: number; y: number }[] = [];
  let last = a.points[0];
  let dir = { x: 0, y: -1 };
  for (const s of segs) {
    if (remaining <= 0) break;
    const use = Math.min(remaining, s.len);
    for (let d = 0; d <= use; d += 2) {
      const x = s.a.x + ((s.b.x - s.a.x) * d) / s.len;
      const y = s.a.y + ((s.b.y - s.a.y) * d) / s.len;
      dots.push({ x: Math.round(x), y: Math.round(y) });
      last = { x, y };
    }
    dir = { x: (s.b.x - s.a.x) / s.len, y: (s.b.y - s.a.y) / s.len };
    remaining -= use;
  }
  const [main, light] = P[a.faction];
  // arrow head: build from pixel rows perpendicular to dir
  const head: React.ReactNode[] = [];
  const perp = { x: -dir.y, y: dir.x };
  for (let k = 0; k < 6; k++) {
    const cx = last.x + dir.x * (6 - k);
    const cy = last.y + dir.y * (6 - k);
    for (let s = -k; s <= k; s++) {
      head.push(
        <rect key={k + "_" + s} x={Math.round(cx + perp.x * s) - 1} y={Math.round(cy + perp.y * s) - 1} width={2} height={2} fill={main} />,
      );
    }
  }
  return (
    <g opacity={fade}>
      {dots.map((d, i) => (
        <rect key={"o" + i} x={d.x - 2} y={d.y - 2} width={4} height={4} fill={P.ink} opacity={0.6} />
      ))}
      {dots.map((d, i) => (
        <rect key={i} x={d.x - 1} y={d.y - 1} width={3} height={3} fill={i % 6 < 3 ? main : light} />
      ))}
      {prog > 0.05 ? head : null}
    </g>
  );
};

export const Dust: React.FC<{ frame: number; from: number; to: number; x1: number; x2: number; y: number; spread?: number }> = ({
  frame,
  from,
  to,
  x1,
  x2,
  y,
  spread = 6,
}) => {
  if (frame < from || frame > to) return null;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < 26; i++) {
    const life = (frame + i * 5) % 18;
    const seed = Math.floor((frame + i * 5) / 18) * 31 + i;
    const px = x1 + ((Math.sin(seed * 9.1) + 1) / 2) * (x2 - x1);
    const py = y + Math.sin(seed * 3.7) * spread - life * 0.3;
    const size = life < 6 ? 2 : life < 12 ? 3 : 2;
    const col = i % 5 === 0 ? P.white : i % 7 === 0 ? P.gold : P.dust;
    parts.push(<rect key={i} x={Math.round(px)} y={Math.round(py)} width={size} height={size} fill={col} opacity={1 - life / 18} />);
  }
  return <g>{parts}</g>;
};
