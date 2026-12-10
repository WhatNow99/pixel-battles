// Detailed duel backdrops for modern episodes: "night" (Normandy hinterland, D-Day night)
// and "beach" (landing beach). Back layer behind the fighters, front layer for depth.
// Scene px: 135 x 240, visible window x 13–121, y 57–215 (inside the letterbox). Ground line at y 158.
import React from "react";
import { rand } from "../../lib/anim";

const GROUND = 158;
const L = -5;
const W = 145;

const Stars: React.FC<{ local: number }> = ({ local }) => (
  <g>
    {Array.from({ length: 46 }).map((_, i) => {
      const x = Math.floor(rand(i * 3 + 1) * W) + L;
      const y = 56 + Math.floor(rand(i * 3 + 2) * 60);
      const tw = Math.floor((local + i * 7) / 9) % 5 === 0;
      return <rect key={i} x={x} y={y} width={1} height={1} fill={i % 4 === 0 ? "#fff6c8" : "#ffffff"} opacity={tw ? 0.25 : 0.85} />;
    })}
  </g>
);

const Parachute: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={5.5} ry={3} fill="#1b1b24" />
    <ellipse cx={0} cy={-0.4} rx={4.8} ry={2.4} fill="#c9c2a8" />
    <rect x={-4.8} y={0} width={9.6} height={1} fill="#8a846c" />
    <line x1={-4} y1={1} x2={-0.5} y2={6} stroke="#8a846c" strokeWidth={0.4} />
    <line x1={4} y1={1} x2={0.5} y2={6} stroke="#8a846c" strokeWidth={0.4} />
    <rect x={-1} y={6} width={2} height={3} fill="#1b1b24" />
  </g>
);

export const SceneryBack: React.FC<{ bg: "night" | "beach"; local: number }> = ({ bg, local }) => {
  if (bg === "night") {
    const beam = (bx: number, base: number, speed: number, ph: number) => {
      const ang = base + Math.sin(local * speed + ph) * 0.35;
      const len = 120;
      const ex = bx + Math.sin(ang) * len;
      const ey = 140 - Math.cos(ang) * len;
      const px = Math.cos(ang) * 6;
      const py = Math.sin(ang) * 6;
      return <polygon points={`${bx - 1},140 ${bx + 1},140 ${ex + px},${ey + py} ${ex - px},${ey - py}`} fill="#e8f0ff" opacity={0.12} />;
    };
    return (
      <g>
        {/* night sky gradient */}
        <rect x={L} y={0} width={W} height={GROUND} fill="#1a1e3d" />
        <rect x={L} y={0} width={W} height={84} fill="#11142c" />
        <rect x={L} y={112} width={W} height={30} fill="#262a52" />
        {[84, 92, 104, 112, 124].map((yy, i) => (
          <rect key={i} x={L} y={yy} width={W} height={1} fill={i % 2 ? "#262a52" : "#11142c"} opacity={0.6} />
        ))}
        <Stars local={local} />
        {/* moon with glow and craters */}
        <circle cx={96} cy={78} r={18} fill="#e8e2ff" opacity={0.08} />
        <circle cx={96} cy={78} r={13} fill="#e8e2ff" opacity={0.1} />
        <circle cx={96} cy={78} r={9} fill="#f4f0dc" />
        <circle cx={93} cy={76} r={2} fill="#d6d0b8" />
        <circle cx={99} cy={81} r={1.5} fill="#d6d0b8" />
        <circle cx={98} cy={74} r={1} fill="#d6d0b8" />
        {/* searchlights */}
        {beam(28, -0.25, 0.045, 0)}
        {beam(112, 0.3, 0.038, 2)}
        {/* flak bursts */}
        {Array.from({ length: 4 }).map((_, i) => {
          const per = 34 + i * 7;
          const a = (local + i * 13) % per;
          if (a > 12) return null;
          const fx = 20 + rand(Math.floor((local + i * 13) / per) * 5 + i) * 95;
          const fy = 66 + rand(Math.floor((local + i * 13) / per) * 7 + i) * 30;
          return (
            <g key={`fl${i}`} opacity={1 - a / 12}>
              {a < 3 ? <circle cx={fx} cy={fy} r={1.5 + a} fill="#ffe48a" /> : null}
              <circle cx={fx} cy={fy} r={2 + a * 0.4} fill="#4a4a5a" opacity={0.7} />
            </g>
          );
        })}
        {/* paratroopers drifting down far away */}
        {Array.from({ length: 6 }).map((_, i) => {
          const sp = 0.12 + rand(i + 50) * 0.08;
          const x = 18 + rand(i + 60) * 90 + Math.sin((local + i * 20) / 14) * 1.5;
          const y = 60 + ((local * sp + rand(i + 70) * 70) % 70);
          return <Parachute key={`pc${i}`} x={x} y={y} s={0.55 + rand(i + 80) * 0.35} />;
        })}
        {/* distant tracer streams */}
        {Array.from({ length: 3 }).map((_, i) => {
          const a = (local * 3 + i * 40) % 60;
          const x0 = 30 + i * 35;
          return <line key={`tr${i}`} x1={x0 + a * 0.4} y1={138 - a} x2={x0 + a * 0.4 + 2} y2={134 - a} stroke="#ffb347" strokeWidth={0.8} opacity={a < 50 ? 0.8 : 0} />;
        })}
        {/* hedgerows (bocage) silhouettes + farmhouse */}
        {Array.from({ length: 16 }).map((_, i) => (
          <ellipse key={`hg${i}`} cx={L + i * 10 + (i % 3)} cy={138 + (i % 2) * 2} rx={7 + (i % 3)} ry={6 + (i % 2) * 2} fill="#1a2a24" />
        ))}
        <polygon points="70,128 80,121 90,128" fill="#14141f" />
        <rect x={72} y={128} width={16} height={9} fill="#1b1b28" />
        <rect x={76} y={131} width={2} height={2} fill="#ffcf6a" opacity={Math.floor(local / 20) % 4 ? 0.9 : 0.4} />
        {/* ground: dark meadow with moonlit tufts */}
        <rect x={L} y={142} width={W} height={100} fill="#24402c" />
        <rect x={L} y={142} width={W} height={2} fill="#3a5a40" />
        {Array.from({ length: 70 }).map((_, i) => (
          <rect key={`gt${i}`} x={Math.floor(rand(i + 140) * W) + L} y={146 + Math.floor(rand(i + 190) * 70)} width={i % 4 ? 2 : 1} height={1} fill={i % 3 ? "#1b3324" : "#4a6e50"} />
        ))}
      </g>
    );
  }
  // ---------------- beach
  const waveY = (x: number, k: number) => 122 + k * 5 + Math.round(Math.sin(x * 0.12 + local * 0.08 + k) * 1);
  return (
    <g>
      {/* overcast, smoky sky */}
      <rect x={L} y={0} width={W} height={GROUND} fill="#a9bccf" />
      <rect x={L} y={0} width={W} height={78} fill="#8ea3b8" />
      <rect x={L} y={96} width={W} height={16} fill="#c4d0da" />
      {Array.from({ length: 5 }).map((_, i) => {
        const cx = ((i * 41 + local * 0.08) % (W + 40)) - 20;
        return <ellipse key={`cl${i}`} cx={cx} cy={64 + (i % 3) * 9} rx={18} ry={4} fill="#d8e0e8" opacity={0.6} />;
      })}
      {/* smoke columns from the bluffs */}
      {[22, 74, 108].map((sx, i) =>
        Array.from({ length: 9 }).map((_, k) => {
          const life = (local * 0.6 + k * 9 + i * 5) % 80;
          return <circle key={`sm${i}_${k}`} cx={sx + life * 0.25 + Math.sin(life / 9) * 2} cy={120 - life * 0.75} r={3 + life * 0.08} fill="#5a5a62" opacity={0.5 * (1 - life / 80)} />;
        }),
      )}
      {/* sea */}
      <rect x={L} y={104} width={W} height={36} fill="#3a6fb0" />
      <rect x={L} y={104} width={W} height={6} fill="#2f5f9e" />
      {[0, 1, 2].map((k) =>
        Array.from({ length: 30 }).map((_, i) => {
          const x = L + i * 5;
          return <rect key={`wv${k}_${i}`} x={x} y={waveY(x, k)} width={3} height={1} fill={k === 2 ? "#e6f2ff" : "#8fc0f0"} opacity={k === 2 ? 0.9 : 0.6} />;
        }),
      )}
      {/* warships on the horizon */}
      {[14, 60, 104].map((sx, i) => (
        <g key={`ws${i}`}>
          <polygon points={`${sx},108 ${sx + 22},108 ${sx + 19},111 ${sx + 3},111`} fill="#525b68" />
          <rect x={sx + 7} y={104} width={6} height={4} fill="#525b68" />
          <rect x={sx + 9} y={101} width={2} height={3} fill="#525b68" />
          {(local + i * 17) % 40 < 3 ? <rect x={sx + 18} y={105} width={3} height={2} fill="#ffe48a" /> : null}
        </g>
      ))}
      {/* landing craft in the surf (bobbing) */}
      {[30, 92].map((bx, i) => {
        const bob = Math.round(Math.sin((local + i * 11) / 7));
        return (
          <g key={`lc${i}`} transform={`translate(0 ${bob})`}>
            <rect x={bx - 1} y={124} width={18} height={7} fill="#1b1b24" />
            <rect x={bx} y={125} width={16} height={5} fill="#7d8796" />
            <rect x={bx} y={125} width={16} height={1} fill="#aeb8c6" />
            <rect x={bx + 16} y={123} width={2} height={8} fill="#9aa3b0" />
            {[3, 6, 9, 12].map((hx) => (
              <rect key={hx} x={bx + hx} y={122} width={2} height={2} fill="#6b7a3c" />
            ))}
            <rect x={bx - 3 - (local % 6)} y={129} width={3} height={1} fill="#e6f2ff" opacity={0.8} />
          </g>
        );
      })}
      {/* water geysers from shells */}
      {[0, 1].map((i) => {
        const per = 46 + i * 12;
        const a = (local + i * 23) % per;
        if (a > 16) return null;
        const gx = 20 + rand(Math.floor((local + i * 23) / per) * 3 + i) * 90;
        const h = Math.sin((a / 16) * Math.PI) * 16;
        return (
          <g key={`gy${i}`}>
            <rect x={gx - 2} y={126 - h} width={4} height={h} fill="#e6f2ff" opacity={0.85} />
            <rect x={gx - 4} y={126 - h * 0.6} width={8} height={h * 0.6} fill="#cfe4f8" opacity={0.6} />
          </g>
        );
      })}
      {/* wet + dry sand */}
      <rect x={L} y={136} width={W} height={110} fill="#e2c482" />
      <rect x={L} y={136} width={W} height={10} fill="#c9a663" />
      {Array.from({ length: 30 }).map((_, i) => (
        <rect key={`fo${i}`} x={L + i * 5} y={136 + Math.round(Math.sin(i * 0.9 + local * 0.1))} width={3} height={1} fill="#e6f2ff" opacity={0.8} />
      ))}
      {/* sand ripples, footprints, shell casings */}
      {Array.from({ length: 40 }).map((_, i) => (
        <rect key={`rp${i}`} x={Math.floor(rand(i + 300) * W) + L} y={150 + Math.floor(rand(i + 340) * 64)} width={3 + (i % 3)} height={1} fill={i % 2 ? "#c9a663" : "#f0d9a0"} />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={`fp${i}`} x={18 + i * 11} y={148 + (i % 2) * 2} width={2} height={1} fill="#b89a5a" />
      ))}
      {/* steel obstacle in the mid-ground */}
      <g>
        <line x1={112} y1={146} x2={120} y2={138} stroke="#3a3f48" strokeWidth={1.4} />
        <line x1={112} y1={138} x2={120} y2={146} stroke="#3a3f48" strokeWidth={1.4} />
        <line x1={116} y1={136} x2={116} y2={147} stroke="#5a606b" strokeWidth={1.2} />
      </g>
    </g>
  );
};

/** Foreground layer drawn over the fighters' feet line: parallax grass / wire / obstacles. */
export const SceneryFront: React.FC<{ bg: "night" | "beach"; local: number }> = ({ bg, local }) => {
  const drift = (local * 0.35) % 60;
  if (bg === "night") {
    return (
      <g>
        {[0, 60, 120].map((ox) => (
          <g key={ox} transform={`translate(${ox - drift} 0)`}>
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i}>
                <rect x={i * 5} y={205 - (i % 3) * 2} width={1} height={10} fill="#0f1f16" />
                <rect x={i * 5 + 2} y={207 - (i % 2) * 3} width={1} height={8} fill="#132a1d" />
              </g>
            ))}
            {/* fence post with wire */}
            <rect x={30} y={190} width={3} height={25} fill="#1b140e" />
            <line x1={0} y1={196} x2={60} y2={198} stroke="#3a3a44" strokeWidth={0.6} />
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      {[0, 70, 140].map((ox) => (
        <g key={ox} transform={`translate(${ox - drift * 1.2} 0)`}>
          {/* hedgehog obstacle, big and close */}
          <line x1={6} y1={214} x2={22} y2={196} stroke="#1b1b24" strokeWidth={3.2} />
          <line x1={6} y1={196} x2={22} y2={214} stroke="#1b1b24" strokeWidth={3.2} />
          <line x1={6} y1={214} x2={22} y2={196} stroke="#4a4f58" strokeWidth={1.8} />
          <line x1={6} y1={196} x2={22} y2={214} stroke="#5a606b" strokeWidth={1.8} />
          {/* barbed wire coil */}
          {Array.from({ length: 8 }).map((_, i) => (
            <circle key={i} cx={34 + i * 4} cy={208} r={3} fill="none" stroke="#2a2a30" strokeWidth={0.7} />
          ))}
          <rect x={30} y={212} width={34} height={3} fill="#c9a663" />
        </g>
      ))}
    </g>
  );
};
