import React from "react";
import { Easing, interpolate } from "remotion";
import { P } from "../../lib/palette";
import { FONT_CAPTION, FONT_SMALL } from "../../fonts";
import { Sprite } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { mousePortrait, MouseHat } from "../sprites/mouse";
import { DialogLine } from "../types";

export const CPS = 26; // typewriter speed, characters per second (tools/blips.py uses the same value)

/** Retro RPG dialog box: portrait, name, typewriter text, blinking ▼ when done. Video px. */
export const DialogBox: React.FC<{ dialog: DialogLine[]; frame: number; fps: number; hat: MouseHat; top?: number }> = ({
  dialog,
  frame,
  fps,
  hat,
  top = 1310,
}) => {
  const l = dialog.find((d) => frame >= d.from && frame < d.to);
  if (!l) return null;
  const local = frame - l.from;
  const n = Math.floor((local / fps) * CPS);
  const done = n >= l.text.length;
  const shown = l.text.slice(0, n);
  const typing = !done;
  const expr = typing ? "talk" : l.expr ?? "normal";
  const talkF = typing ? Math.floor(frame / 3) % 2 : 0;
  const portrait = cached(`portrait|${expr}|${hat}|${talkF}`, () => mousePortrait({ expr, hat, frame: talkF * 3 }));
  const chainedIn = dialog.some((d) => d.to === l.from);
  const chainedOut = dialog.some((d) => d.from === l.to);
  const open = chainedIn ? 1 : interpolate(local, [0, 7], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  const close = chainedOut ? 1 : interpolate(frame, [l.to - 6, l.to], [1, 0], { extrapolateLeft: "clamp", easing: Easing.in(Easing.quad) });
  // small bump of the box when a new chained line starts (feels like "next page")
  const bump = chainedIn ? interpolate(local, [0, 3, 7], [1, 1.025, 1], { extrapolateRight: "clamp" }) : 1;
  // keep box size stable: render the full text invisibly to reserve space
  return (
    <div style={{ position: "absolute", left: 60, right: 116, top, transform: `scale(${bump}) scaleY(${open * close})`, transformOrigin: "50% 100%" }}>
      <div
        style={{
          display: "flex",
          gap: 22,
          background: "#14142a",
          border: `6px solid ${P.paper}`,
          boxShadow: `0 0 0 6px ${P.ink}, 0 14px 0 6px rgba(0,0,0,0.35)`,
          padding: "18px 22px",
          minHeight: 190,
        }}
      >
        <div style={{ background: "#3b4a8a", border: `5px solid ${P.gold}`, flexShrink: 0, alignSelf: "flex-start" }}>
          <Sprite pix={portrait} px={4.4} />
        </div>
        <div style={{ position: "relative", flex: 1 }}>
          <div style={{ fontFamily: FONT_SMALL, fontSize: 26, color: P.gold, letterSpacing: 2 }}>FIPS</div>
          <div style={{ position: "relative", marginTop: 6 }}>
            <div style={{ fontFamily: FONT_CAPTION, fontWeight: 700, fontSize: 50, lineHeight: 1.18, color: "transparent" }}>{l.text}</div>
            <div style={{ position: "absolute", inset: 0, fontFamily: FONT_CAPTION, fontWeight: 700, fontSize: 50, lineHeight: 1.18, color: P.white }}>
              {shown}
            </div>
          </div>
          {done && Math.floor(frame / 8) % 2 === 0 ? (
            <div style={{ position: "absolute", right: 0, bottom: -6, fontFamily: FONT_SMALL, fontSize: 30, color: P.gold }}>▼</div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
