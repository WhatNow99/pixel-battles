import React from "react";
import { P } from "../../lib/palette";

const COLS = 9;
const ROWS = 16;
const HALF = 9; // frames to cover, frames to uncover

/** Retro block wipe centred on each frame in `at` (screen fully covered at that frame). */
export const PixelWipe: React.FC<{ at: number[]; frame: number }> = ({ at, frame }) => {
  const c = at.find((a) => Math.abs(frame - a) <= HALF);
  if (c === undefined) return null;
  const d = frame - c; // -HALF..HALF
  const blocks: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let k = 0; k < COLS; k++) {
      const order = (r / ROWS + k / COLS) / 2; // diagonal 0..1
      const visible = d <= 0 ? (d + HALF) / HALF > order : 1 - d / HALF > order;
      if (!visible) continue;
      blocks.push(<rect key={`${r}_${k}`} x={k * 120} y={r * 120} width={121} height={121} fill={(r + k) % 2 ? P.ink : "#24243a"} />);
    }
  return (
    <svg style={{ position: "absolute", inset: 0 }} width={1080} height={1920} shapeRendering="crispEdges">
      {blocks}
    </svg>
  );
};
