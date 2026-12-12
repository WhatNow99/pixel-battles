import React from "react";
import { interpolate, spring } from "remotion";
import { P } from "../../lib/palette";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Sprite } from "../pixel/Sprite";
import { fipsSprite } from "../board/FipsActor";
import { cached } from "../sprites/cache";
import { drawWoodHorse } from "../sprites/units";
import { Episode2 } from "../types";

const ol = (px: number) => `${px}px 0 0 ${P.ink}, -${px}px 0 0 ${P.ink}, 0 ${px}px 0 ${P.ink}, 0 -${px}px 0 ${P.ink}, 0 ${px + 5}px 0 ${P.ink}`;

/** HOOK: question + big Fips. Frame 0 is fully composed (thumbnail). */
export const Hook: React.FC<{ ep: Episode2; frame: number; fps: number }> = ({ ep, frame, fps }) => {
  if (frame >= ep.hook.to) return null;
  const out = interpolate(frame, [ep.hook.to - 8, ep.hook.to], [1, 0], { extrapolateLeft: "clamp" });
  const bounce = frame === 0 ? 1 : spring({ frame, fps, config: { damping: 9, stiffness: 160 } });
  const words = ep.hook.text.split(" ");
  const pix = fipsSprite({ pose: "think", expr: frame < 40 ? "normal" : "smug", hat: ep.hat, frame });
  return (
    <div style={{ position: "absolute", inset: 0, opacity: out }}>
      <div style={{ position: "absolute", inset: 0, background: ep.hook.prop === "scene" ? "linear-gradient(180deg, rgba(20,20,42,0.9) 0%, rgba(20,20,42,0.78) 30%, rgba(20,20,42,0) 40%)" : "radial-gradient(ellipse at 50% 60%, rgba(20,20,42,0.35) 0%, rgba(20,20,42,0.85) 75%)" }} />
      <div style={{ position: "absolute", top: 250, left: 70, right: 70, textAlign: "center" }}>
        {ep.hook.tag ? (
          <div style={{ display: "inline-block", fontFamily: FONT_TITLE, fontSize: 40, color: P.ink, background: P.gold, padding: "14px 26px 10px", whiteSpace: "nowrap", marginBottom: 30, boxShadow: `0 0 0 6px ${P.ink}, 10px 12px 0 6px rgba(0,0,0,0.45)`, transform: `scale(${frame === 0 ? 1 : Math.min(1, 0.7 + frame * 0.06)})`, letterSpacing: 2 }}>
            {ep.hook.tag}
          </div>
        ) : (
          <div style={{ fontFamily: FONT_SMALL, fontSize: 34, color: P.gold, marginBottom: 26, letterSpacing: 3 }}>FIPS FRAGT:</div>
        )}
        <div style={{ fontFamily: FONT_TITLE, fontSize: 58, lineHeight: 1.45, color: P.white, textShadow: ol(6) }}>
          {words.map((w, i) => {
            const appear = frame === 0 ? 1 : interpolate(frame, [i * 2, i * 2 + 4], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
            const hl = (ep.hook.highlight ? ep.hook.highlight.some((h) => w.toLowerCase().includes(h.toLowerCase())) : /doppelt|groß|größer|nur|halb/i.test(w));
            return (
              <span key={i} style={{ display: "inline-block", margin: "0 12px", transform: `scale(${0.6 + appear * 0.4})`, opacity: Math.max(0.0001, appear), color: hl ? P.gold : P.white }}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
      {ep.hook.prop === "scene" ? (
        <div style={{ position: "absolute", left: 30, top: ep.hook.tag ? 1460 : 1180, transform: `translateX(${(1 - bounce) * -400}px)` }}>
          <Sprite pix={fipsSprite({ pose: "point", expr: frame < 30 ? "shock" : "smug", hat: ep.hat, frame })} px={8} />
        </div>
      ) : ep.hook.prop === "woodhorse" ? (
        <HookHorse frame={frame} fps={fps} hat={ep.hat} />
      ) : (
        <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", justifyContent: "center", transform: `translateY(${(1 - bounce) * 500}px)` }}>
          <Sprite pix={pix} px={11} />
        </div>
      )}
    </div>
  );
};

/** Hook variant: the episode's star prop big in the middle (here the wooden horse), Fips points at it. */
const HookHorse: React.FC<{ frame: number; fps: number; hat: Episode2["hat"] }> = ({ frame, fps, hat }) => {
  const pop = frame === 0 ? 1 : spring({ frame, fps, config: { damping: 8, stiffness: 180 } });
  const horse = cached(`hookhorse|${Math.floor(frame / 3) % 2}`, () => drawWoodHorse({ frame: Math.floor(frame / 3) % 2 ? 3 : 0, moving: true }));
  const fips = fipsSprite({ pose: "point", expr: frame < 30 ? "shock" : "smug", hat, frame });
  const zoom = 1 + frame * 0.002; // slow push-in keeps the still frame alive
  const q = Math.floor(frame / 6) % 2;
  return (
    <>
      {/* warm spotlight behind the horse */}
      <div style={{ position: "absolute", left: 200, top: 590, width: 800, height: 700, background: "radial-gradient(ellipse at 50% 55%, rgba(255,214,120,0.45) 0%, rgba(255,214,120,0.12) 45%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 120, right: 0, top: 640, display: "flex", justifyContent: "center", transform: `scale(${zoom * (0.7 + pop * 0.3)})`, transformOrigin: "50% 80%" }}>
        <div style={{ position: "relative" }}>
          <div style={{ position: "absolute", left: 40, right: 40, bottom: -10, height: 40, background: "rgba(0,0,0,0.45)", borderRadius: "50%" }} />
          <Sprite pix={horse} px={15} />
        </div>
      </div>
      {/* pixel question marks */}
      {[{ x: 860, y: 610, d: 0 }, { x: 930, y: 705, d: 1 }].map((m, i) => (
        <div key={i} style={{ position: "absolute", left: m.x, top: m.y - (q === m.d ? 14 : 0), fontFamily: FONT_TITLE, fontSize: 110, color: P.gold, textShadow: ol(7) }}>?</div>
      ))}
      <div style={{ position: "absolute", left: 50, top: 1190, transform: `translateX(${(1 - pop) * -400}px)` }}>
        <Sprite pix={fips} px={8} />
      </div>
    </>
  );
};

/** Title card slam: "SCHLACHT #1 · CANNAE · 216 v. Chr." */
export const TitleCard: React.FC<{ ep: Episode2; frame: number }> = ({ ep, frame }) => {
  const { from, to } = ep.titleCard;
  if (frame < from || frame >= to) return null;
  const l = frame - from;
  const slam = interpolate(l, [0, 6], [3, 1], { extrapolateRight: "clamp" });
  const out = interpolate(frame, [to - 8, to], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", top: 650, left: 0, right: 0, padding: "50px 0 60px", textAlign: "center", opacity: out, background: "linear-gradient(180deg, rgba(20,20,42,0) 0%, rgba(20,20,42,0.82) 20%, rgba(20,20,42,0.82) 80%, rgba(20,20,42,0) 100%)" }}>
      <div style={{ fontFamily: FONT_SMALL, fontSize: 40, color: P.paper, textShadow: ol(4), letterSpacing: 4 }}>SCHLACHT #{ep.number}</div>
      <div style={{ fontFamily: FONT_TITLE, fontSize: Math.min(104, Math.floor(880 / ep.title.length)), color: P.gold, textShadow: ol(8), transform: `scale(${slam})`, marginTop: 24 }}>{ep.title}</div>
      <div style={{ fontFamily: FONT_TITLE, fontSize: 38, color: P.white, textShadow: ol(4), marginTop: 30 }}>{ep.subtitle}</div>
    </div>
  );
};
