import React from "react";
import { Easing, interpolate } from "remotion";
import { P } from "../../lib/palette";
import { kf } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Episode2 } from "../types";

const ol = (px: number) => `${px}px 0 0 ${P.ink}, -${px}px 0 0 ${P.ink}, 0 ${px}px 0 ${P.ink}, 0 -${px}px 0 ${P.ink}, 0 ${px + 3}px 0 ${P.ink}`;

export const Hud: React.FC<{ ep: Episode2; frame: number }> = ({ ep, frame }) => {
  const show = interpolate(frame, [ep.titleCard.to, ep.titleCard.to + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (show <= 0) return null;
  const side = (s: Episode2["sides"][number], right: boolean) => {
    const lost = s.losses ? kf(frame, s.losses) : 0;
    const frac = Math.max(0, (s.count - lost) / s.count);
    const c = P[s.faction];
    const hit = s.losses && kf(frame, s.losses) - kf(frame - 4, s.losses) > 5;
    return (
      <div style={{ width: 430, background: "rgba(20,20,42,0.82)", border: `5px solid ${P.ink}`, boxShadow: `inset 0 0 0 3px ${c[0]}`, padding: "10px 16px", textAlign: right ? "right" : "left" }}>
        <div style={{ fontFamily: FONT_SMALL, fontSize: 26, color: c[1] }}>{s.name}</div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: s.count >= 1000000 ? 30 : 34, whiteSpace: "nowrap", color: hit ? P.gold : P.white, textShadow: ol(3), marginTop: 6 }}>
          {s.approx ? <span style={{ fontSize: 22 }}>ca. </span> : null}
          {Math.round(s.count - lost).toLocaleString("de-DE")}
        </div>
        <div style={{ marginTop: 8, height: 16, background: P.ink, display: "flex", justifyContent: right ? "flex-end" : "flex-start" }}>
          <div style={{ width: `${frac * 100}%`, background: c[0], boxShadow: `inset 0 4px 0 ${c[1]}` }} />
        </div>
      </div>
    );
  };
  const phase = [...ep.phases].reverse().find((p) => frame >= p.from);
  const slide = phase ? interpolate(frame - phase.from, [0, 12], [-600, 0], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) }) : 0;
  return (
    <div style={{ opacity: show }}>
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontFamily: FONT_TITLE, fontSize: 30, color: P.gold, background: P.woodDark, border: `5px solid ${P.gold}`, padding: "10px 20px", boxShadow: `0 6px 0 ${P.ink}` }}>
          #{ep.number} {ep.title}
        </span>
      </div>
      <div style={{ position: "absolute", top: 205, left: 60, right: 60, display: "flex", justifyContent: "space-between" }}>
        {side(ep.sides[0], false)}
        {side(ep.sides[1], true)}
      </div>
      {phase ? (
        <div style={{ position: "absolute", top: 385, left: 60 + slide }}>
          <span style={{ fontFamily: FONT_SMALL, fontSize: 30, color: P.ink, background: P.paper, border: `5px solid ${P.ink}`, padding: "6px 16px", boxShadow: `6px 6px 0 ${P.ink}` }}>
            {phase.label}
          </span>
        </div>
      ) : null}
    </div>
  );
};
