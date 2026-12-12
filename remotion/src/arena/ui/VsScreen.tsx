// VS screen: both fighters, era tags and a 4-row stat comparison. Shown between hook and fight.
import React from "react";
import { interpolate } from "remotion";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { drawBeast } from "../sprites/beasts";
import { ArenaEpisode } from "../types";
import { GOLD, INK, outline } from "./Fx";

export const VsScreen: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const { from, to } = ep.vs;
  if (frame < from - 10 || frame >= to + 10) return null;
  const l = frame - from;
  const [A, B] = ep.fighters;
  const slideA = interpolate(l, [0, 10], [-700, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const slideB = interpolate(l, [0, 10], [700, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const vs = interpolate(l, [6, 12, 16], [4, 0.9, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const anim = Math.floor(frame / 2) % 16;
  const sprite = (sp: typeof A.species, pose: "roar" | "idle") => cached(`vs|${sp}|${pose}|${anim}`, () => drawBeast({ species: sp, pose, frame: anim }));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {/* diagonal split */}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">
        <polygon points="0,0 1080,0 1080,700 0,1220" fill="#22408a" />
        <polygon points="0,1220 1080,700 1080,1920 0,1920" fill="#7a1f17" />
        {Array.from({ length: 24 }).map((_, i) => (
          <rect key={i} x={((i * 97 + l * (i % 2 ? 22 : -22)) % 1300) - 110} y={160 + i * 72} width={140} height={6} fill="#fff" opacity={0.08} />
        ))}
        <polygon points="0,1206 1080,686 1080,714 0,1234" fill="#fff" />
      </svg>

      {/* fighter A */}
      <div style={{ position: "absolute", left: 90, top: 150, transform: `translateX(${slideA}px)`, display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ fontFamily: FONT_SMALL, fontSize: 28, color: "#fff", background: A.color, border: `4px solid ${INK}`, padding: "6px 10px" }}>{A.era}</div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 46, color: "#fff", textShadow: outline(5, 6) }}>{A.fullName}</div>
      </div>
      <div style={{ position: "absolute", left: 40, top: 230, transform: `translateX(${slideA}px)` }}>
        <Sprite pix={sprite(A.species, l > 14 && l < 34 ? "roar" : "idle")} px={7} />
      </div>

      {/* stats */}
      <div style={{ position: "absolute", left: 90, right: 90, top: 700 }}>
        {ep.statLabels.map((lab, i) => {
          const grow = interpolate(l, [14 + i * 14, 28 + i * 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          const a = A.stats[i];
          const b = B.stats[i];
          const win = (x: number, y: number) => (x > y + 0.05 ? GOLD : "#ffffff");
          return (
            <div key={lab} style={{ display: "flex", alignItems: "center", height: 98, gap: 12, opacity: grow > 0 ? 1 : 0 }}>
              <div style={{ flex: 1, position: "relative", height: 62, display: "flex", justifyContent: "flex-end" }}>
                <div style={{ width: `${a.bar * grow * 100}%`, background: A.color, border: `5px solid ${INK}`, boxShadow: "inset 0 8px 0 rgba(255,255,255,0.3)" }} />
                <div style={{ position: "absolute", right: 14, top: 12, fontFamily: FONT_SMALL, fontSize: 36, color: win(a.bar, b.bar), textShadow: outline(3, 3) }}>{a.value}</div>
              </div>
              <div style={{ width: 230, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 28, color: "#fff", background: INK, padding: "16px 0", border: `4px solid ${GOLD}` }}>{lab}</div>
              <div style={{ flex: 1, position: "relative", height: 62, display: "flex", justifyContent: "flex-start" }}>
                <div style={{ width: `${b.bar * grow * 100}%`, background: B.color, border: `5px solid ${INK}`, boxShadow: "inset 0 8px 0 rgba(255,255,255,0.3)" }} />
                <div style={{ position: "absolute", left: 14, top: 12, fontFamily: FONT_SMALL, fontSize: 36, color: win(b.bar, a.bar), textShadow: outline(3, 3) }}>{b.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* VS */}
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 120, color: GOLD, textShadow: outline(9, 12), transform: `scale(${vs})`, opacity: l < 6 ? 0 : 1 }}>VS</div>

      {/* fighter B (mirrored) */}
      <div style={{ position: "absolute", right: 40, top: 1150, transform: `translateX(${slideB}px) scaleX(-1)` }}>
        <Sprite pix={sprite(B.species, l > 22 && l < 42 ? "roar" : "idle")} px={7} />
      </div>
      <div style={{ position: "absolute", right: 90, top: 1530, transform: `translateX(${slideB}px)`, display: "flex", alignItems: "center", gap: 18, flexDirection: "row-reverse" }}>
        <div style={{ fontFamily: FONT_SMALL, fontSize: 28, color: "#fff", background: B.color, border: `4px solid ${INK}`, padding: "6px 10px" }}>{B.era}</div>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 46, color: "#fff", textShadow: outline(5, 6) }}>{B.fullName}</div>
      </div>
    </div>
  );
};
