// HOOK: the slot machine. Two reels (URZEIT | HEUTE) spin and lock in one after the other.
import React from "react";
import { Easing, interpolate } from "remotion";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { drawBeast, drawFrog, Species } from "../sprites/beasts";
import { ReelSpec } from "../types";
import { ICONS } from "../sprites/icons";
import { Stadium } from "./Stadium";
import { GOLD, INK, outline } from "./Fx";

const TH = 180; // tile height (video px)
const WIN_W = 380;
const WIN_H = 540;

// tiles that have a sprite (shown when the reel shows that tile)
const SPRITE_OF: Record<string, Species> = { "SÄBELZAHN-TIGER": "smilodon", LÖWE: "lion", "HÖHLEN-BÄR": "cavebear", GRIZZLY: "grizzly" };

export const reelPos = (r: ReelSpec, frame: number) => {
  if (frame < r.stopAt) {
    const p = frame / r.stopAt;
    return r.pick - r.spins * (1 - Easing.out(Easing.cubic)(p));
  }
  const a = frame - r.stopAt;
  return r.pick + Math.sin(a * 0.9) * Math.exp(-a * 0.35) * 0.12; // tiny overshoot bounce
};

const Tile: React.FC<{ text: string; frame: number; dim: boolean }> = ({ text, frame, dim }) => {
  const parts = text.split("-");
  const lines = parts.length > 1 ? [parts[0] + "-", parts.slice(1).join("-")] : [text];
  const sp = SPRITE_OF[text];
  const icon = ICONS[text];
  const longest = Math.max(...lines.map((l) => l.length));
  const size = Math.min(28, Math.floor(330 / longest));
  const anim = Math.floor(frame / 2) % 16;
  return (
    <div style={{ height: TH, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, opacity: dim ? 0.4 : 1 }}>
      <div style={{ height: 92, display: "flex", alignItems: "flex-end" }}>
        {sp ? (
          <Sprite pix={cached(`reel|${sp}|${anim}`, () => drawBeast({ species: sp, pose: "idle", frame: anim }))} px={1.45} />
        ) : icon ? (
          <Sprite pix={cached(`icon|${text}`, icon)} px={2.9} />
        ) : (
          <div style={{ fontFamily: FONT_TITLE, fontSize: 70, color: "#c8392b" }}>?</div>
        )}
      </div>
      <div style={{ fontFamily: FONT_TITLE, fontSize: size, lineHeight: 1.25, color: INK, textAlign: "center" }}>
        {lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  );
};

const Reel: React.FC<{ r: ReelSpec; frame: number; tease?: boolean; teaseEnd?: number; x: number; y: number }> = ({ r, frame, tease, teaseEnd = 0, x, y }) => {
  const items = r.items;
  const n = items.length;
  const ts = r.teaseSpeed ?? 2.4;
  // tease ends exactly on the frame-0 reel position (seamless loop)
  const pos = tease ? r.pick - r.spins - (teaseEnd - frame) * ts : reelPos(r, frame);
  const speed = tease ? ts : Math.abs(reelPos(r, frame + 1) - reelPos(r, frame));
  const blur = speed > 0.25;
  const locked = !tease && frame >= r.stopAt;
  const lockAge = frame - r.stopAt;
  const tiles: React.ReactNode[] = [];
  const base = Math.floor(pos);
  for (let k = base - 2; k <= base + 2; k++) {
    const item = items[((k % n) + n) % n];
    const yy = WIN_H / 2 - TH / 2 + (pos - k) * TH; // reel scrolls downward as pos grows
    const center = locked && k === r.pick;
    tiles.push(
      <div key={k} style={{ position: "absolute", left: 0, right: 0, top: yy }}>
        <Tile text={item} frame={frame} dim={locked && !center} />
      </div>,
    );
    if (blur)
      for (const g of [-0.22, 0.22])
        tiles.push(
          <div key={`${k}_${g}`} style={{ position: "absolute", left: 0, right: 0, top: yy + g * TH, opacity: 0.3 }}>
            <Tile text={item} frame={frame} dim={false} />
          </div>,
        );
  }
  const flash = locked && lockAge < 14 && Math.floor(lockAge / 2) % 2 === 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: WIN_W }}>
      <div
        style={{
          textAlign: "center",
          fontFamily: FONT_TITLE,
          fontSize: 40,
          color: "#fff",
          background: r.color,
          border: `6px solid ${INK}`,
          padding: "12px 0",
          marginBottom: 14,
          textShadow: `4px 4px 0 ${INK}`,
        }}
      >
        {r.label}
      </div>
      <div
        style={{
          position: "relative",
          width: WIN_W,
          height: WIN_H,
          overflow: "hidden",
          background: "linear-gradient(180deg, #8a8478 0%, #f4ecd8 22%, #ffffff 50%, #f4ecd8 78%, #8a8478 100%)",
          border: `10px solid ${flash ? "#ffffff" : GOLD}`,
          boxShadow: `0 0 0 6px ${INK}, inset 0 0 30px rgba(0,0,0,0.35)`,
          boxSizing: "content-box",
        }}
      >
        {tiles}
        {/* payline */}
        <div style={{ position: "absolute", left: 0, right: 0, top: WIN_H / 2 - TH / 2, height: TH, border: `5px solid ${locked ? "#c8392b" : "rgba(200,57,43,0.5)"}`, boxSizing: "border-box" }} />
      </div>
    </div>
  );
};

/** Bulb marquee + machine body + reels + lever. `tease` = endless "???" spin for the outro. */
export const SlotMachine: React.FC<{ reels: [ReelSpec, ReelSpec]; frame: number; tease?: boolean; teaseEnd?: number; title?: string }> = ({ reels, frame, tease, teaseEnd, title = "PIXEL ARENA" }) => {
  const lever = interpolate(frame, [0, 3, 10], [1, 1, 0], { extrapolateRight: "clamp" }); // pulled at frame 0
  const bothLocked = !tease && frame >= reels[1].stopAt;
  return (
    <div style={{ position: "absolute", left: 90, top: 300, width: 900, height: 900 }}>
      {/* lever */}
      <div style={{ position: "absolute", right: -66, top: 340, width: 26, height: 260, background: "#7d808c", border: `5px solid ${INK}`, transformOrigin: "50% 100%", transform: `scaleY(${1 - lever * 0.55})` }} />
      <div style={{ position: "absolute", right: -82, top: 300 + lever * 140, width: 58, height: 58, borderRadius: 0, background: "#c8392b", border: `6px solid ${INK}`, boxShadow: "inset -8px -8px 0 #7a1f17" }} />
      {/* body */}
      <div style={{ position: "absolute", inset: 0, background: "#7a1f17", border: `8px solid ${INK}`, boxShadow: "inset 0 0 0 10px #c8392b, inset 0 0 0 16px #7a1f17" }} />
      {/* chasing bulbs around the whole cabinet */}
      {Array.from({ length: 40 }).map((_, i) => {
        const per = 40;
        const t = i / per;
        let bx = 0;
        let by = 0;
        if (t < 0.25) [bx, by] = [t * 4 * 900, 0];
        else if (t < 0.5) [bx, by] = [900, (t - 0.25) * 4 * 900];
        else if (t < 0.75) [bx, by] = [900 - (t - 0.5) * 4 * 900, 900];
        else [bx, by] = [0, 900 - (t - 0.75) * 4 * 900];
        const on = (i + Math.floor(frame / 2)) % 4 === 0 || (bothLocked && Math.floor(frame / 4) % 2 === 0);
        return <div key={`b${i}`} style={{ position: "absolute", left: bx - 9, top: by - 9, width: 18, height: 18, background: on ? "#fff6b0" : "#b8862b", border: `3px solid ${INK}`, boxShadow: on ? "0 0 14px 4px rgba(255,240,150,0.7)" : undefined }} />;
      })}
      {/* marquee */}
      <div style={{ position: "absolute", left: 30, right: 30, top: 26, height: 108, background: INK, border: `6px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 56, color: GOLD, textShadow: `5px 5px 0 #7a1f17` }}>{title}</div>
        {Array.from({ length: 22 }).map((_, i) => {
          const on = (i + Math.floor(frame / 3)) % 3 === 0 || bothLocked;
          const top = i < 11;
          const k = i % 11;
          return <div key={i} style={{ position: "absolute", left: 14 + k * 76, top: top ? -16 : 90, width: 16, height: 16, background: on ? "#fff6b0" : "#8a6d12", border: `3px solid ${INK}` }} />;
        })}
      </div>
      <Reel r={reels[0]} frame={frame} tease={tease} teaseEnd={teaseEnd} x={40} y={170} />
      <Reel r={reels[1]} frame={frame} tease={tease} teaseEnd={teaseEnd} x={460} y={170} />
      {/* VS badge between the reels */}
      <div
        style={{
          position: "absolute",
          left: 450 - 62,
          top: 170 + 84 + WIN_H / 2 - 52,
          width: 124,
          height: 104,
          background: GOLD,
          border: `7px solid ${INK}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: FONT_TITLE,
          fontSize: 50,
          color: "#c8392b",
          transform: `scale(${bothLocked ? interpolate(frame - reels[1].stopAt, [0, 4, 8], [1, 1.35, 1.1], { extrapolateRight: "clamp" }) : 1})`,
        }}
      >
        VS
      </div>
    </div>
  );
};

/** Full hook screen: stadium, question, machine, referee frog on his podium. */
export const HookScreen: React.FC<{ reels: [ReelSpec, ReelSpec]; question: string; frame: number; to: number }> = ({ reels, question, frame, to }) => {
  if (frame >= to + 10) return null;
  const locked = frame >= reels[1].stopAt;
  const frogPose = frame < reels[1].stopAt ? "whistle" : "cheer";
  const frog = cached(`hookfrog|${frogPose}|${Math.floor(frame / 3) % 2}`, () => drawFrog({ pose: frogPose, expr: "happy", frame: (Math.floor(frame / 3) % 2) * 3 }));
  const cheer = locked ? 1 : frame >= reels[0].stopAt ? 0.6 : 0.35;
  const pulse = 1 + Math.sin(frame * 0.5) * 0.03;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Stadium frame={frame} cheer={cheer} bursts={[reels[0].stopAt, reels[1].stopAt, reels[1].stopAt + 4]} />
      <HookTitle question={question} pulse={pulse} />
      <SlotMachine reels={reels} frame={frame} />
      {/* podium + frog */}
      <div style={{ position: "absolute", left: 360, top: 1530, width: 360, height: 60, background: "#c8392b", border: `6px solid ${INK}`, boxShadow: "inset 0 10px 0 #ee6a55" }} />
      <div style={{ position: "absolute", left: 380, top: 1240, transform: `translateY(${Math.round(Math.abs(Math.sin(frame * 0.4)) * -16)}px)` }}>
        <Sprite pix={frog} px={8} />
      </div>
    </div>
  );
};

export const HookTitle: React.FC<{ question: string; pulse: number; sub?: string }> = ({ question, pulse, sub = "URZEIT gegen HEUTE" }) => (
  <div style={{ position: "absolute", top: 130, left: 90, right: 90, textAlign: "center" }}>
    <div style={{ display: "inline-block", fontFamily: FONT_SMALL, fontSize: 34, color: INK, background: GOLD, padding: "6px 16px", border: `5px solid ${INK}` }}>{sub}</div>
    <div style={{ fontFamily: FONT_TITLE, fontSize: Math.min(68, Math.floor(880 / question.length)), whiteSpace: "nowrap", color: "#fff", textShadow: outline(7, 9), marginTop: 14, transform: `scale(${pulse})` }}>
      {question.split(" ").map((w, i) => (
        <span key={i} style={{ color: i === 0 ? GOLD : "#fff" }}>
          {w}{" "}
        </span>
      ))}
    </div>
  </div>
);

export const ArcadeBackdrop: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: "absolute", inset: 0, background: "#1a1030", overflow: "hidden" }}>
    {/* sun-burst rays */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }} shapeRendering="crispEdges">
      {Array.from({ length: 16 }).map((_, i) => {
        const a0 = (i / 16) * Math.PI * 2 + frame * 0.01;
        const a1 = a0 + Math.PI / 16;
        const R = 1600;
        return <polygon key={i} points={`540,760 ${540 + Math.cos(a0) * R},${760 + Math.sin(a0) * R} ${540 + Math.cos(a1) * R},${760 + Math.sin(a1) * R}`} fill={i % 2 ? "#24164a" : "#2c1c5a"} />;
      })}
    </svg>
    {/* checker floor */}
    <div style={{ position: "absolute", left: 0, right: 0, top: 1220, bottom: 0, backgroundImage: "repeating-conic-gradient(#2a1f4a 0% 25%, #1a1030 0% 50%)", backgroundSize: "120px 120px" }} />
  </div>
);
