import React from "react";
import { Easing, interpolate } from "remotion";
import { FONT_CAPTION, FONT_SMALL } from "../../fonts";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { frogPortrait } from "../sprites/beasts";
import { DialogLine } from "../types";
import { GOLD, INK, PAPER } from "./Fx";

export const CPS = 26; // same typewriter speed as Pixel Battles (tools/episode_audio.py)

/** Retro dialog box with the referee frog (portrait, name, typewriter text). Video px. */
export const FrogDialog: React.FC<{ dialog: DialogLine[]; frame: number; fps: number; top?: number }> = ({ dialog, frame, fps, top = 1310 }) => {
  const l = dialog.find((d) => frame >= d.from && frame < d.to);
  if (!l) return null;
  const local = frame - l.from;
  const n = Math.floor((local / fps) * CPS);
  const done = n >= l.text.length;
  const expr = !done ? "talk" : l.expr === "talk" ? "normal" : l.expr ?? "normal";
  const talkF = !done ? Math.floor(frame / 3) % 2 : 0;
  const portrait = cached(`frogportrait|${expr}|${talkF}`, () => frogPortrait({ expr, frame: talkF * 3 }));
  const open = interpolate(local, [0, 6], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const close = interpolate(frame, [l.to - 5, l.to], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, transform: `scaleY(${Math.min(open, close)})`, transformOrigin: "50% 100%" }}>
      <div style={{ display: "flex", gap: 22, background: "#10241a", border: `6px solid ${PAPER}`, boxShadow: `0 0 0 6px ${INK}, 0 14px 0 6px rgba(0,0,0,0.35)`, padding: "18px 22px", minHeight: 190 }}>
        <div style={{ background: "#2f6a3a", border: `5px solid ${GOLD}`, flexShrink: 0, alignSelf: "flex-start" }}>
          <Sprite pix={portrait} px={5} />
        </div>
        <div style={{ position: "relative", flex: 1 }}>
          <div style={{ fontFamily: FONT_SMALL, fontSize: 26, color: GOLD, letterSpacing: 2 }}>SCHIRI QUAK</div>
          <div style={{ position: "relative", marginTop: 6 }}>
            <div style={{ fontFamily: FONT_CAPTION, fontWeight: 700, fontSize: 50, lineHeight: 1.18, color: "transparent" }}>{l.text}</div>
            <div style={{ position: "absolute", inset: 0, fontFamily: FONT_CAPTION, fontWeight: 700, fontSize: 50, lineHeight: 1.18, color: "#fff" }}>{l.text.slice(0, n)}</div>
          </div>
          {done && Math.floor(frame / 8) % 2 === 0 ? <div style={{ position: "absolute", right: 0, bottom: -6, fontFamily: FONT_SMALL, fontSize: 30, color: GOLD }}>▼</div> : null}
        </div>
      </div>
    </div>
  );
};
