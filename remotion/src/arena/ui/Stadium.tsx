// Stadium backdrop for hook + outro: packed animal crowd, team banners, sweeping spotlights,
// fireworks, confetti and a cheering front row. Pixel units: 180 x 320 (1 unit = 6 video px).
import React from "react";
import { rand } from "../../lib/anim";

const W = 180;
const H = 320;

const CROWD_COLS = ["#c79a63", "#dca64c", "#7a4a2a", "#8a8a92", "#3a3a42", "#5cb84a", "#e8dcc0", "#a07850", "#d8a040", "#f4f4f4", "#6a7a8a", "#c8392b", "#3d6fd9"];

/** cheer = 0..1 excitement (crowd jumps higher, more arms up). bursts = frames when fireworks pop. */
export const Stadium: React.FC<{ frame: number; cheer?: number; bursts?: number[] }> = ({ frame, cheer = 0.3, bursts = [] }) => {
  const beam = (x0: number, phase: number, color: string) => {
    const a = Math.sin(frame * 0.05 + phase) * 0.5;
    const x1 = x0 + Math.sin(a) * 220;
    return <polygon points={`${x0 - 2},${12} ${x0 + 2},${12} ${x1 + 26},${H} ${x1 - 26},${H}`} fill={color} opacity={0.13} />;
  };
  // crowd tiers (behind the machine, visible at top and sides)
  const tiers: React.ReactNode[] = [];
  for (let row = 0; row < 9; row++) {
    const y = 30 + row * 9;
    tiers.push(<rect key={`t${row}`} x={0} y={y + 5} width={W} height={4} fill={row % 2 ? "#5a4a6a" : "#6a5a7a"} />);
    tiers.push(<rect key={`tl${row}`} x={0} y={y + 5} width={W} height={1} fill="#8a7a9a" />);
    for (let k = 0; k < 30; k++) {
      const seed = row * 100 + k;
      const x = k * 6 + (row % 2) * 3 + Math.floor(rand(seed) * 2);
      const c = CROWD_COLS[Math.floor(rand(seed + 7) * CROWD_COLS.length)];
      const jump = Math.floor((frame + rand(seed + 3) * 20) / (6 - cheer * 2)) % 2 === 0 ? Math.round(cheer * 2) : 0;
      const armsUp = rand(seed + 11) < 0.25 + cheer * 0.5 && Math.floor((frame + k * 3) / 8) % 2 === 0;
      const left = x < W / 2;
      tiers.push(
        <g key={`c${seed}`} transform={`translate(${x} ${y - jump})`}>
          <rect x={0} y={1} width={4} height={4} fill={c} />
          <rect x={0} y={0} width={1} height={1} fill={c} />
          <rect x={3} y={0} width={1} height={1} fill={c} />
          <rect x={1} y={2} width={1} height={1} fill="#1b1b24" />
          <rect x={3} y={2} width={1} height={1} fill="#1b1b24" />
          {armsUp ? <rect x={left ? -1 : 4} y={-2} width={1} height={3} fill={c} /> : null}
          {rand(seed + 21) < 0.06 ? <rect x={1} y={-4} width={3} height={2} fill={left ? "#3d6fd9" : "#c8392b"} /> : null}
        </g>,
      );
    }
  }
  return (
    <svg width={1080} height={1920} viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1f4fae" />
          <stop offset="0.55" stopColor="#4f8fe0" />
          <stop offset="1" stopColor="#ffcf7a" />
        </linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={60} fill="url(#stSky)" />
      {/* stadium roof rim + light towers */}
      <rect x={0} y={22} width={W} height={4} fill="#2a2a3a" />
      <rect x={0} y={26} width={W} height={1} fill="#4a4a5a" />
      {[8, 172].map((tx, i) => (
        <g key={i}>
          <rect x={tx - 1} y={4} width={2} height={20} fill="#3a3a4a" />
          <rect x={tx - 6} y={2} width={12} height={5} fill="#2a2a3a" />
          {[0, 1, 2, 3].map((l) => (
            <rect key={l} x={tx - 5 + l * 3} y={3} width={2} height={3} fill={Math.floor(frame / 5 + l + i) % 4 === 0 ? "#ffffff" : "#fff6b0"} />
          ))}
        </g>
      ))}
      {/* fireworks */}
      {bursts.map((b, i) => {
        const a = frame - b;
        if (a < 0 || a > 22) return null;
        const cx = 30 + rand(b + i) * 120;
        const cy = 10 + rand(b + 5) * 12;
        const col = ["#ffe14e", "#ff7a9a", "#7affc4", "#ffffff"][i % 4];
        return (
          <g key={i} opacity={a > 14 ? 1 - (a - 14) / 8 : 1}>
            {Array.from({ length: 12 }).map((_, k) => {
              const ang = (k / 12) * Math.PI * 2;
              const r = Math.min(a, 12) * 1.3;
              return <rect key={k} x={Math.round(cx + Math.cos(ang) * r)} y={Math.round(cy + Math.sin(ang) * r + a * 0.15)} width={2} height={2} fill={col} />;
            })}
          </g>
        );
      })}
      {/* stands */}
      <rect x={0} y={27} width={W} height={88} fill="#4a3a5a" />
      {tiers}
      {/* team banners on the railing */}
      <rect x={0} y={112} width={W} height={4} fill="#2a2a3a" />
      {Array.from({ length: 12 }).map((_, i) => (
        <g key={i} transform={`translate(${i * 15 + 1} 116)`}>
          <polygon points={`0,0 13,0 13,7 6.5,10 0,7`} fill={i < 6 ? "#3d6fd9" : "#c8392b"} />
          <rect x={0} y={0} width={13} height={1} fill={i < 6 ? "#8fb3ff" : "#ff8a6b"} />
          <rect x={5} y={3} width={3} height={3} fill="#f2c14e" />
        </g>
      ))}
      {/* arena floor */}
      <rect x={0} y={128} width={W} height={H} fill="#c9a263" />
      <rect x={0} y={128} width={W} height={2} fill="#e8c88a" />
      {Array.from({ length: 80 }).map((_, i) => (
        <rect key={i} x={Math.floor(rand(i + 900) * W)} y={130 + Math.floor(rand(i + 950) * 190)} width={2} height={1} fill={i % 2 ? "#a8844a" : "#e2c482"} />
      ))}
      {/* center circle painted on the floor */}
      <ellipse cx={90} cy={232} rx={70} ry={16} fill="none" stroke="#f4ecd8" strokeWidth={2} opacity={0.6} />
      {/* spotlights */}
      {beam(20, 0, "#ffffff")}
      {beam(160, 2.2, "#fff6b0")}
      {beam(90, 4.1, "#a8d8ff")}
      {/* confetti */}
      {Array.from({ length: 46 }).map((_, i) => {
        const x = (rand(i + 1) * W + Math.sin(frame * 0.1 + i) * 4) % W;
        const y = ((rand(i + 2) * H + frame * (0.6 + rand(i + 3) * 0.8)) % (H + 10)) - 5;
        const col = ["#ffe14e", "#ff5a7a", "#5ab8ff", "#7aff8a", "#ffffff", "#ff9a3a"][i % 6];
        const flip = Math.floor((frame + i * 3) / 4) % 2;
        return <rect key={i} x={Math.round(x)} y={Math.round(y)} width={flip ? 2 : 1} height={flip ? 1 : 2} fill={col} />;
      })}
      {/* cheering front row (bottom) */}
      {Array.from({ length: 13 }).map((_, i) => {
        const x = i * 14 - 2;
        const c = CROWD_COLS[(i * 5) % CROWD_COLS.length];
        const j = Math.floor((frame + i * 4) / (5 - cheer * 2)) % 2 ? Math.round(2 + cheer * 4) : 0;
        return (
          <g key={`f${i}`} transform={`translate(${x} ${296 - j})`}>
            <rect x={0} y={4} width={12} height={30} fill="#1b1b24" />
            <rect x={1} y={0} width={10} height={9} fill={c} opacity={0.55} />
            <rect x={1} y={-2} width={2} height={3} fill={c} opacity={0.55} />
            <rect x={9} y={-2} width={2} height={3} fill={c} opacity={0.55} />
            {j > 0 ? <rect x={i % 2 ? -2 : 12} y={-6} width={2} height={9} fill="#1b1b24" /> : null}
          </g>
        );
      })}
    </svg>
  );
};
