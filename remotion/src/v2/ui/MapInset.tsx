// Small pixel map card: "where is this?" (e.g. Vietnam with Saigon and Cu Chi). Rasterized on a grid, so it reads as pixel art.
import React from "react";
import { interpolate } from "remotion";
import { P } from "../../lib/palette";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Episode2 } from "../types";

// Rough outline of Vietnam in a 100 x 200 box (north at the top), hand-simplified.
const VIETNAM: [number, number][] = [
  [26, 2], [44, 0], [58, 6], [70, 14], [64, 24], [52, 30], [46, 40], [50, 52], [58, 64], [68, 78], [78, 94], [84, 110], [84, 126], [78, 140],
  [66, 152], [54, 162], [42, 172], [30, 182], [18, 186], [14, 178], [24, 168], [34, 160], [44, 150], [50, 138], [52, 124], [48, 108], [40, 92],
  [32, 78], [26, 64], [22, 50], [14, 38], [6, 26], [10, 12],
];
const inside = (x: number, y: number, poly: [number, number][]) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const COLS = 34;
const ROWS = 62;
const CELL = 10;
const GRID = (() => {
  // 1 = Vietnam, 2 = neighbouring land (west of the country, rows above the delta), 0 = sea
  const cells: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: number[] = [];
    for (let c = 0; c < COLS; c++) row.push(inside(((c + 0.5) / COLS) * 100, ((r + 0.5) / ROWS) * 200, VIETNAM) ? 1 : 0);
    const first = row.indexOf(1);
    const y = ((r + 0.5) / ROWS) * 200;
    for (let c = 0; c < COLS; c++) if (row[c] === 0 && ((first > 0 && c < first && y < 176) || y < 4)) row[c] = 2;
    cells.push(...row);
  }
  return cells;
})();

export const MapInset: React.FC<{ ep: Episode2; frame: number }> = ({ ep, frame }) => {
  const m = ep.mapInset;
  if (!m || frame < m.from || frame > m.to) return null;
  const age = frame - m.from;
  const pop = age < 6 ? 0.5 + age * 0.09 : 1;
  const fade = interpolate(frame, [m.to - 6, m.to], [1, 0], { extrapolateLeft: "clamp" });
  const W = COLS * CELL;
  const H = ROWS * CELL;
  const blink = Math.floor(frame / 8) % 2;
  return (
    <div style={{ position: "absolute", right: 96, top: 440, opacity: fade, transform: `scale(${pop})`, transformOrigin: "100% 0%" }}>
      <div style={{ background: P.ink, padding: 8, boxShadow: "12px 14px 0 rgba(0,0,0,0.45)" }}>
        <div style={{ background: "#f2e6c4", padding: "14px 16px 16px", border: `4px solid ${P.gold}` }}>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 40, color: P.ink, textAlign: "center", marginBottom: 10 }}>{m.title}</div>
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" style={{ display: "block", background: "#4f86c6" }}>
            {GRID.map((v, i) =>
              v ? <rect key={i} x={(i % COLS) * CELL} y={Math.floor(i / COLS) * CELL} width={CELL} height={CELL} fill={v === 1 ? "#5e9a54" : "#a8b880"} /> : null,
            )}
            {m.places.map((p, i) => {
              const px = (p.x / 100) * W;
              const py = (p.y / 200) * H;
              return (
                <g key={i}>
                  {p.main ? <rect x={px - 14} y={py - 14} width={28} height={28} fill="none" stroke={P.red[0]} strokeWidth={4} opacity={blink ? 1 : 0.4} /> : null}
                  <rect x={px - 5} y={py - 5} width={10} height={10} fill={p.main ? P.red[0] : P.ink} />
                  <text x={p.main ? px + 4 : px + 12} y={p.main ? py - 22 : py + 14} textAnchor={p.main ? "middle" : "start"} fontFamily={FONT_SMALL} fontSize={p.main ? 30 : 24} fill={P.ink} stroke="#f2e6c4" strokeWidth={5} paintOrder="stroke">
                    {p.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
