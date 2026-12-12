import React from "react";
import { AbsoluteFill } from "remotion";
import { Sprite } from "../pixel/Sprite";
import { drawMouse, MouseExpr, MouseHat, MousePose } from "../sprites/mouse";

export const MouseTest: React.FC = () => {
  const poses: MousePose[] = ["idle", "point", "cheer", "shock", "think"];
  const exprs: MouseExpr[] = ["normal", "happy", "shock", "angry", "smug", "talk"];
  const hats: MouseHat[] = ["roman", "tricorne", "brodie", "viking", "crown", "greek", "none"];
  return (
    <AbsoluteFill style={{ background: "#4f8f3a", padding: 20, display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", gap: 10 }}>{poses.map((p) => <Sprite key={p} pix={drawMouse({ pose: p })} px={5} />)}</div>
      <div style={{ display: "flex", gap: 10 }}>{exprs.map((e) => <Sprite key={e} pix={drawMouse({ expr: e })} px={4} />)}</div>
      <div style={{ display: "flex", gap: 10 }}>{hats.map((h) => <Sprite key={h} pix={drawMouse({ hat: h })} px={4} />)}</div>
    </AbsoluteFill>
  );
};
