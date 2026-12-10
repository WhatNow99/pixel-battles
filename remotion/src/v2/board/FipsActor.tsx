import React from "react";
import { interpolate } from "remotion";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawMouse, MouseExpr, MouseHat, MousePose, MOUSE_H, MOUSE_W } from "../sprites/mouse";
import { DialogLine, FipsKey } from "../types";
import { CPS } from "../ui/DialogBox";

/** Current dialog-driven expression: talking while text types, then the line's own expression. */
export const dialogExpr = (dialog: DialogLine[], frame: number, fps: number): MouseExpr | undefined => {
  const l = dialog.find((d) => frame >= d.from && frame < d.to);
  if (!l) return undefined;
  const typed = ((frame - l.from) / fps) * CPS;
  if (typed < l.text.length) return "talk";
  return l.expr ?? "normal";
};

export const fipsSprite = (o: { pose: MousePose; expr: MouseExpr; hat: MouseHat; frame: number }) => {
  const f = Math.floor(o.frame / 2) % 60; // tail/cape animation loop
  const blink = o.expr !== "shock" && Math.floor(o.frame) % 90 > 85;
  const talkF = o.expr === "talk" ? Math.floor(o.frame / 3) % 2 : 0;
  return cached(`fips|${o.pose}|${o.expr}|${o.hat}|${f}|${blink ? 1 : 0}|${talkF}`, () =>
    drawMouse({ pose: o.pose, expr: o.expr, hat: o.hat, frame: f * 2 + talkF * 3, blink }),
  );
};

/** Fips walking/jumping on the board (board px). Jumps between keyframes with an arc + shadow. */
export const FipsActor: React.FC<{ keys: FipsKey[]; dialog: DialogLine[]; hat: MouseHat; frame: number; fps: number }> = ({
  keys,
  dialog,
  hat,
  frame,
  fps,
}) => {
  if (!keys.length || frame < keys[0].f) return null;
  let i = 0;
  while (i < keys.length - 1 && frame >= keys[i + 1].f) i++;
  const k = keys[i];
  const n = keys[i + 1];
  let x = k.x;
  let y = k.y;
  let hop = 0;
  // travel to next key during the last `travel` frames before it
  if (n) {
    const travel = Math.min(18, n.f - k.f);
    const t0 = n.f - travel;
    if (frame >= t0 && (n.x !== k.x || n.y !== k.y)) {
      const p = interpolate(frame, [t0, n.f], [0, 1], { extrapolateRight: "clamp" });
      x = k.x + (n.x - k.x) * p;
      y = k.y + (n.y - k.y) * p;
      hop = Math.sin(Math.PI * p) * (n.jump ?? 14);
    }
  }
  // idle bounce on the spot
  const bob = hop > 0 ? 0 : Math.floor(frame / 10) % 2;
  const scale = k.scale ?? 0.8;
  const expr = dialogExpr(dialog, frame, fps) ?? k.expr ?? "normal";
  const pose = hop > 0 ? "cheer" : k.pose ?? "idle";
  const pix = fipsSprite({ pose, expr: k.expr === "shock" ? "shock" : expr, hat, frame });
  const w = MOUSE_W * scale;
  const h = MOUSE_H * scale;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={w * 0.32 * (1 - hop / 40)} ry={3} fill="#000" opacity={0.3} />
      <g transform={`translate(${Math.round(x - w / 2)} ${Math.round(y - h - hop + bob)}) scale(${scale})`}>
        {k.flip ? (
          <g transform={`translate(${MOUSE_W} 0) scale(-1 1)`}>
            <SpriteG pix={pix} />
          </g>
        ) : (
          <SpriteG pix={pix} />
        )}
      </g>
    </g>
  );
};
