import React from "react";
import { Pix } from "./canvas";

/** Draw a Pix inside an existing SVG (units = the SVG's units). */
export const SpriteG: React.FC<{ pix: Pix; x?: number; y?: number; scale?: number; opacity?: number }> = ({
  pix,
  x = 0,
  y = 0,
  scale = 1,
  opacity = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
    {pix.runs().map((r, i) => (
      <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.c} />
    ))}
  </g>
);

/** Standalone sprite for HTML layers (e.g. dialog portrait). `px` = screen px per sprite pixel. */
export const Sprite: React.FC<{ pix: Pix; px: number; style?: React.CSSProperties }> = ({ pix, px, style }) => (
  <svg width={pix.w * px} height={pix.h * px} viewBox={`0 0 ${pix.w} ${pix.h}`} shapeRendering="crispEdges" style={style}>
    <SpriteG pix={pix} />
  </svg>
);
