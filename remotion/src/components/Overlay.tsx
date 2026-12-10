import React from "react";
import { interpolate, spring, useVideoConfig } from "remotion";
import { P, Faction } from "../lib/palette";
import { FONT_CAPTION, FONT_SMALL, FONT_TITLE } from "../fonts";
import { CaptionSeg, Episode } from "../episodes/types";
import { kf } from "../lib/anim";

// All overlay coordinates are in VIDEO px (1080x1920). Safe zone: keep text within x 90..990, y 130..1600.

const outline = (px: number, color: string = P.ink) => {
  const s: string[] = [];
  for (let dx = -px; dx <= px; dx += px) for (let dy = -px; dy <= px; dy += px) if (dx || dy) s.push(`${dx}px ${dy}px 0 ${color}`);
  s.push(`0 ${px + 4}px 0 ${color}`);
  return s.join(",");
};

export const HookTitle: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  const { fps } = useVideoConfig();
  if (frame > ep.hook.to) return null;
  const pop = spring({ frame, fps, config: { damping: 12, stiffness: 180 } });
  const out = interpolate(frame, [ep.hook.to - 8, ep.hook.to], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top: 620,
        textAlign: "center",
        transform: `scale(${frame === 0 ? 1 : 0.85 + pop * 0.15})`,
        opacity: out,
      }}
    >
      <div
        style={{
          fontFamily: FONT_TITLE,
          fontSize: 54,
          lineHeight: 1.45,
          color: P.white,
          textShadow: outline(6),
          background: "rgba(27,27,36,0.55)",
          padding: "34px 26px",
          border: `6px solid ${P.gold}`,
        }}
      >
        {ep.hook.text}
      </div>
    </div>
  );
};

export const TitleBanner: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  const y = interpolate(frame, [0, 10], [-40, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 140 + y, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          background: P.woodDark,
          border: `6px solid ${P.gold}`,
          boxShadow: `0 8px 0 ${P.ink}`,
          padding: "18px 34px 14px",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: FONT_TITLE, fontSize: 46, color: P.gold, textShadow: `0 5px 0 ${P.ink}` }}>{ep.title}</div>
        <div style={{ fontFamily: FONT_SMALL, fontSize: 30, color: P.paper, marginTop: 10 }}>{ep.subtitle}</div>
      </div>
    </div>
  );
};

export const PhaseBanner: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  const cur = [...ep.phases].reverse().find((p) => frame >= p.from);
  if (!cur) return null;
  const local = frame - cur.from;
  const slide = interpolate(local, [0, 8], [-700, 0], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 470, left: 90 + slide }}>
      <div
        style={{
          fontFamily: FONT_SMALL,
          fontSize: 32,
          color: P.ink,
          background: P.paper,
          border: `5px solid ${P.ink}`,
          padding: "8px 18px",
          boxShadow: `6px 6px 0 ${P.ink}`,
        }}
      >
        {cur.label}
      </div>
    </div>
  );
};

export const Hud: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  if (!ep.sides) return null;
  const fmt = (n: number) => Math.round(n).toLocaleString("de-DE");
  const sideBox = (s: NonNullable<Episode["sides"]>[number], align: "left" | "right") => {
    const lost = s.losses ? kf(frame, s.losses) : 0;
    const frac = Math.max(0, (s.count - lost) / s.count);
    const col = P[s.faction as Faction];
    return (
      <div style={{ textAlign: align, minWidth: 360 }}>
        <div style={{ fontFamily: FONT_SMALL, fontSize: 28, color: col[1], textShadow: outline(3) }}>{s.name}</div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 34, color: P.white, textShadow: outline(4), marginTop: 8 }}>{fmt(s.count - lost)}</div>
        <div style={{ marginTop: 10, height: 18, width: 300, background: P.ink, marginLeft: align === "right" ? "auto" : 0, border: `3px solid ${P.ink}` }}>
          <div style={{ height: "100%", width: `${frac * 100}%`, background: col[0], marginLeft: align === "right" ? "auto" : 0 }} />
        </div>
      </div>
    );
  };
  const opacity = interpolate(frame, [ep.hook.to, ep.hook.to + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 315, left: 90, right: 90, display: "flex", justifyContent: "space-between", opacity }}>
      {sideBox(ep.sides[0], "left")}
      {sideBox(ep.sides[1], "right")}
    </div>
  );
};

/** Word-by-word captions: shows a chunk of up to 3 words, active word highlighted gold. */
export const Captions: React.FC<{ segs: CaptionSeg[]; frame: number }> = ({ segs, frame }) => {
  const seg = segs.find((s) => !s.hidden && frame >= s.from && frame < s.to);
  if (!seg) return null;
  const words =
    seg.words ??
    (() => {
      const ws = seg.text.split(/\s+/).filter(Boolean);
      // weight by length so long words stay longer
      const weights = ws.map((w) => 2 + w.length);
      const total = weights.reduce((a, b) => a + b, 0);
      let t = seg.from;
      return ws.map((w, i) => {
        const d = ((seg.to - seg.from) * weights[i]) / total;
        const r = { text: w, from: t, to: t + d };
        t += d;
        return r;
      });
    })();
  const ai = Math.max(0, words.findIndex((w) => frame >= w.from && frame < w.to));
  const CH = 3;
  const start = Math.floor(ai / CH) * CH;
  const chunk = words.slice(start, start + CH);
  return (
    <div style={{ position: "absolute", top: 1390, left: 90, right: 90, textAlign: "center" }}>
      {chunk.map((w, i) => {
        const active = start + i === ai;
        const local = frame - w.from;
        const scale = active ? interpolate(local, [0, 4], [1.25, 1.08], { extrapolateRight: "clamp" }) : 1;
        return (
          <span
            key={start + i}
            style={{
              display: "inline-block",
              margin: "0 14px",
              fontFamily: FONT_CAPTION,
              fontWeight: 700,
              fontSize: 82,
              lineHeight: 1.2,
              color: active ? P.gold : P.white,
              textShadow: outline(6),
              transform: `scale(${scale})`,
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const Outro: React.FC<{ ep: Episode; frame: number }> = ({ ep, frame }) => {
  if (!ep.outro || frame < ep.outro.from) return null;
  const local = frame - ep.outro.from;
  const blink = Math.floor(local / 12) % 2 === 0;
  return (
    <div style={{ position: "absolute", top: 860, left: 90, right: 90, textAlign: "center" }}>
      <div
        style={{
          fontFamily: FONT_TITLE,
          fontSize: 48,
          lineHeight: 1.5,
          color: P.gold,
          textShadow: outline(6),
          opacity: blink ? 1 : 0.75,
        }}
      >
        {ep.outro.text}
      </div>
    </div>
  );
};
