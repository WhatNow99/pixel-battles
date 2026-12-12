import React from "react";
import { Easing, interpolate } from "remotion";
import { rand } from "../../lib/anim";
import { FONT_TITLE } from "../../fonts";
import { Banner } from "../types";

export const INK = "#1b1b24";
export const GOLD = "#f2c14e";
export const PAPER = "#f4ecd8";

/** Chunky pixel outline for big text (video px). */
export const outline = (px: number, drop = 5) =>
  `${px}px 0 0 ${INK}, -${px}px 0 0 ${INK}, 0 ${px}px 0 ${INK}, 0 -${px}px 0 ${INK}, ${px}px ${px}px 0 ${INK}, -${px}px ${px}px 0 ${INK}, ${px}px -${px}px 0 ${INK}, -${px}px -${px}px 0 ${INK}, 0 ${px + drop}px 0 ${INK}`;

export const shake = (shakes: { f: number; power?: number; dur?: number }[], frame: number) => {
  let x = 0;
  let y = 0;
  for (const s of shakes) {
    const dur = s.dur ?? 10;
    const a = frame - s.f;
    if (a < 0 || a > dur) continue;
    const k = (1 - a / dur) * (s.power ?? 2) * 7;
    x += (rand(frame * 7 + s.f) - 0.5) * 2 * k;
    y += (rand(frame * 13 + s.f) - 0.5) * 2 * k;
  }
  return { x: Math.round(x / 6) * 6, y: Math.round(y / 6) * 6 }; // snap to stage pixels
};

export const WhiteFlash: React.FC<{ shakes: { f: number; flash?: boolean }[]; frame: number }> = ({ shakes, frame }) => {
  const s = shakes.find((s) => s.flash && frame >= s.f && frame < s.f + 8);
  if (!s) return null;
  const o = interpolate(frame - s.f, [0, 8], [0.5, 0], { easing: Easing.out(Easing.quad) });
  return <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: o }} />;
};

/** Fighting-game announcer text: slams in big, holds, drops away. */
export const BannerText: React.FC<{ b: Banner; frame: number }> = ({ b, frame }) => {
  const a = frame - b.f;
  if (a < 0 || a >= b.dur) return null;
  const s = interpolate(a, [0, 5, 8], [3.2, 0.9, 1], { extrapolateRight: "clamp" });
  const out = interpolate(a, [b.dur - 6, b.dur], [1, 0], { extrapolateLeft: "clamp" });
  const size = b.size ?? 120;
  return (
    <div
      style={{
        position: "absolute",
        top: b.y ?? 560,
        left: 90,
        right: 90,
        textAlign: "center",
        fontFamily: FONT_TITLE,
        fontSize: size,
        color: b.color ?? GOLD,
        textShadow: outline(Math.round(size / 14), Math.round(size / 10)),
        transform: `scale(${s})`,
        opacity: out,
        lineHeight: 1.2,
      }}
    >
      {b.text}
    </div>
  );
};

/** Comic hit word (video px), pops and floats up. */
export const HitWord: React.FC<{ text: string; x: number; y: number; age: number; big?: boolean }> = ({ text, x, y, age, big }) => {
  const dur = 30;
  if (age < 0 || age > dur) return null;
  const s = age < 3 ? 0.5 + age * 0.25 : age < 6 ? 1.25 - (age - 3) * 0.08 : 1;
  const o = interpolate(age, [dur - 6, dur], [1, 0], { extrapolateLeft: "clamp" });
  const size = big ? 64 : 48;
  const w = text.length * size;
  const cx = Math.max(90 + w / 2, Math.min(990 - w / 2, x));
  return (
    <div
      style={{
        position: "absolute",
        left: cx - w / 2,
        width: w,
        top: y - age * 2,
        textAlign: "center",
        fontFamily: FONT_TITLE,
        fontSize: size,
        color: big ? GOLD : "#ffffff",
        textShadow: outline(5, 6),
        transform: `scale(${s}) rotate(${big ? -4 : 3}deg)`,
        opacity: o,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};
