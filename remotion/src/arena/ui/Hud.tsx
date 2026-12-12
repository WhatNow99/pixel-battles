import React from "react";
import { interpolate } from "remotion";
import { kf } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { ArenaEpisode } from "../types";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { beastPortrait } from "../sprites/beasts";
import { GOLD, INK, PAPER, outline } from "./Fx";

/** Fighting-game HUD: two health bars with a trailing "damage" bar, names, era tags, round timer. */
export const ArenaHud: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const slide = interpolate(frame - ep.fight.from, [0, 10], [400, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const timer = Math.max(0, 99 - Math.max(0, Math.floor((frame - ep.fight.timerFrom) / ep.fps)));
  const bar = (side: 0 | 1) => {
    const fd = ep.fighters[side];
    const hp = kf(frame, fd.hp);
    const lag = kf(frame - 10, fd.hp); // red "damage" bar trails behind
    const r = side === 1;
    const low = hp < 0.3 && Math.floor(frame / 6) % 2 === 0;
    const hurt = ep.hits.some((h) => h.target === side && frame - h.f >= 0 && frame - h.f < 10 && !h.miss && !h.block && !h.text?.includes("VERFEHLT"));
    const ko = fd.ko && frame >= fd.ko.f;
    const pose = ko ? "ko" : hurt ? "hit" : "idle";
    const flash = hurt && frame % 4 < 2;
    const por = cached(`hudpor|${fd.species}|${pose}|${flash ? 1 : 0}`, () => beastPortrait(fd.species, pose, 0, flash));
    return (
      <div style={{ width: 380, transform: `translateX(${r ? slide : -slide}px)`, textAlign: r ? "right" : "left", position: "relative" }}>
        <div style={{ position: "absolute", top: 76, [r ? "right" : "left"]: 0, background: fd.color, border: `5px solid ${PAPER}`, boxShadow: `0 0 0 4px ${INK}`, transform: r ? "scaleX(-1)" : undefined }}>
          <Sprite pix={por} px={3.4} />
        </div>
        <div style={{ position: "relative", height: 46, background: INK, border: `6px solid ${PAPER}`, boxShadow: `0 0 0 5px ${INK}` }}>
          <div style={{ position: "absolute", top: 0, bottom: 0, [r ? "right" : "left"]: 0, width: `${lag * 100}%`, background: "#c8392b" }} />
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              [r ? "right" : "left"]: 0,
              width: `${hp * 100}%`,
              background: low ? "#ffffff" : hp > 0.5 ? "#f2c14e" : "#f08a2e",
              boxShadow: "inset 0 8px 0 rgba(255,255,255,0.4), inset 0 -6px 0 rgba(0,0,0,0.2)",
            }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: r ? "row-reverse" : "row", alignItems: "center", gap: 14, marginTop: 14, [r ? "marginRight" : "marginLeft"]: 136 }}>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 30, color: "#fff", textShadow: outline(4, 4) }}>{fd.name}</div>
          <div style={{ fontFamily: FONT_SMALL, fontSize: 22, color: "#fff", background: fd.color, padding: "4px 8px", border: `3px solid ${INK}` }}>{fd.era}</div>
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: 170, left: 60, right: 60, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
      {bar(0)}
      <div
        style={{
          marginTop: -10,
          width: 120,
          height: 96,
          background: INK,
          border: `6px solid ${GOLD}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_TITLE,
          fontSize: 48,
          color: "#fff",
          opacity: interpolate(frame - ep.fight.from, [4, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        {String(timer).padStart(2, "0")}
      </div>
      {bar(1)}
    </div>
  );
};
