import React from "react";
import { Easing, interpolate } from "remotion";
import { P } from "../lib/palette";
import { rand } from "../lib/anim";
import { Pop, Shake } from "../episodes/types";
import { FONT_TITLE } from "../fonts";

/** Decaying random offset (video px) from all active shakes. */
export const shakeOffset = (shakes: Shake[] | undefined, frame: number) => {
  let x = 0;
  let y = 0;
  for (const s of shakes ?? []) {
    const dur = s.dur ?? 12;
    const age = frame - s.f;
    if (age < 0 || age > dur) continue;
    const k = (1 - age / dur) * (s.power ?? 4) * 4;
    const fi = Math.floor(frame);
    x += (rand(fi * 7 + s.f) - 0.5) * 2 * k;
    y += (rand(fi * 13 + s.f) - 0.5) * 2 * k;
  }
  return { x: Math.round(x), y: Math.round(y) };
};

export const Flash: React.FC<{ shakes?: Shake[]; frame: number }> = ({ shakes, frame }) => {
  const s = (shakes ?? []).find((s) => s.flash && frame >= s.f && frame < s.f + 8);
  if (!s) return null;
  const o = interpolate(frame - s.f, [0, 8], [0.55, 0], { easing: Easing.out(Easing.quad) });
  return <div style={{ position: "absolute", inset: 0, background: P.white, opacity: o }} />;
};

/** Comic starburst with pixel text, drawn inside the board SVG (board px). */
export const PopBurst: React.FC<{ p: Pop; frame: number }> = ({ p, frame }) => {
  const dur = p.dur ?? 26;
  const age = frame - p.f;
  if (age < 0 || age > dur) return null;
  const scale = age < 3 ? 0.4 + age * 0.3 : age < 5 ? 1.15 - (age - 3) * 0.075 : 1;
  const out = interpolate(age, [dur - 5, dur], [1, 0], { extrapolateLeft: "clamp" });
  const wob = Math.floor(age / 3) % 2 ? 0.08 : 0; // jittery outline, comic feel
  const n = 12;
  const R = 10 + p.text.length * 3.6;
  const pts = (rOut: number, rIn: number) =>
    Array.from({ length: n * 2 })
      .map((_, i) => {
        const r = i % 2 ? rIn : rOut;
        const a = (i / (n * 2)) * Math.PI * 2 + wob;
        return `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r * 0.62).toFixed(1)}`;
      })
      .join(" ");
  const col = p.faction ? P[p.faction][0] : P.red[0];
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${scale})`} opacity={out}>
      <polygon points={pts(R + 2, R * 0.7 + 2)} fill={P.ink} />
      <polygon points={pts(R, R * 0.7)} fill={P.gold} />
      <polygon points={pts(R * 0.72, R * 0.5)} fill={P.white} opacity={0.35} />
      <text x={1} y={4.2} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={6.5} fill={P.ink}>
        {p.text}
      </text>
      <text x={0} y={3.5} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={6.5} fill={col}>
        {p.text}
      </text>
    </g>
  );
};
