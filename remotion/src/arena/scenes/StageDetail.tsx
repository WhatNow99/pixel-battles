// Extra stage detail layers: weather, spectators, props, dust, debris, speed lines, breath.
import React from "react";
import { rand } from "../../lib/anim";
import { ArenaEpisode, BEAST_SCALE, GROUND_Y, SW } from "../types";
import { BEAST_W } from "../sprites/beasts";
import { fighterState, hitPoint } from "./Stage";

const MID = SW / 2;
const BW = BEAST_W * BEAST_SCALE;
type V = { frame: number; v?: "savanne" | "bergwald" };

/** Snow drifting on the ice-age half, heat shimmer + pollen on the savanna half. */
export const Weather: React.FC<V> = ({ frame, v }) => (
  <g>
    {Array.from({ length: 34 }).map((_, i) => {
      const x0 = rand(i + 1) * (MID + 10);
      const sp = 0.25 + rand(i + 50) * 0.35;
      const y = ((rand(i + 9) * 260 + frame * sp) % 230) + 20;
      const x = x0 + Math.sin(frame * 0.05 + i) * 3;
      if (x > MID + 4) return null;
      return <rect key={i} x={Math.round(x)} y={Math.round(y)} width={i % 5 ? 1 : 2} height={i % 5 ? 1 : 2} fill="#ffffff" opacity={0.85} />;
    })}
    {v === "bergwald" ? (
      <>
    {Array.from({ length: 16 }).map((_, i) => {
      const sp = 0.3 + rand(i + 400) * 0.3;
      const y = ((rand(i + 410) * 200 + frame * sp) % 190) + 40;
      const x = MID + 8 + rand(i + 420) * 82 + Math.sin(frame * 0.07 + i) * 5;
      const tilt = Math.floor((frame + i * 4) / 6) % 2;
      return <rect key={`n${i}`} x={Math.round(x)} y={Math.round(y)} width={tilt ? 2 : 1} height={tilt ? 1 : 2} fill={i % 3 ? "#4f7a3a" : "#c8843a"} opacity={0.85} />;
    })}
      </>
    ) : (
      <>
    {Array.from({ length: 5 }).map((_, i) => {
      const y = 150 + i * 7;
      const off = Math.round(Math.sin(frame * 0.15 + i * 1.3) * 2);
      return <rect key={`h${i}`} x={MID + 14 + off + i * 3} y={y} width={60 - i * 6} height={1} fill="#fff6d0" opacity={0.18} />;
    })}
    {Array.from({ length: 10 }).map((_, i) => {
      const x = MID + 10 + ((rand(i + 200) * 80 + frame * 0.2) % 85);
      const y = 120 + rand(i + 300) * 60 + Math.sin(frame * 0.08 + i) * 4;
      return <rect key={`p${i}`} x={Math.round(x)} y={Math.round(y)} width={1} height={1} fill="#fff1a0" opacity={0.7} />;
    })}
      </>
    )}
  </g>
);

/** Vultures circling high over the savanna, a pterosaur-free ice sky (birds only). */
export const SkyLife: React.FC<V> = ({ frame, v }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = frame * 0.03 + i * 2.1;
      const x = Math.round(138 + Math.cos(a) * (18 + i * 4));
      const y = Math.round(70 + Math.sin(a) * 6 + i * 6);
      const flap = Math.floor((frame + i * 3) / 5) % 2;
      return (
        <g key={i} transform={`translate(${x} ${y})`} fill={v === "bergwald" ? "#2a2a2a" : "#3a2a2a"}>
          {v === "bergwald" && i === 0 && <rect x={0} y={-1} width={2} height={1} fill="#ffffff" />}
          <rect x={-1} y={0} width={3} height={1} />
          <rect x={-4} y={flap ? -1 : 1} width={3} height={1} />
          <rect x={2} y={flap ? -1 : 1} width={3} height={1} />
        </g>
      );
    })}
  </g>
);

/** Detailed spectator rows: woolly mammoths + woolly rhino left, zebras + giraffe right. */
export const Spectators: React.FC<V> = ({ frame, v }) => {
  const bob = (i: number, p = 8) => Math.floor((frame + i * 5) / p) % 2;
  const mammoth = (x: number, i: number, flip = false) => (
    <g key={`m${i}`} transform={`translate(${x} ${168 - bob(i)}) scale(${flip ? -1 : 1} 1)`}>
      <rect x={0} y={0} width={15} height={8} fill="#5a3f30" />
      <rect x={1} y={-1} width={12} height={2} fill="#6e4e3a" />
      <rect x={-3} y={-3} width={7} height={7} fill="#5a3f30" />
      <rect x={-2} y={-4} width={4} height={2} fill="#6e4e3a" />
      <rect x={-4} y={3} width={2} height={7} fill="#4a3226" />
      <rect x={-6} y={5} width={4} height={1} fill="#f4ecd8" />
      <rect x={-7} y={4} width={1} height={1} fill="#f4ecd8" />
      <rect x={1} y={8} width={3} height={3} fill="#4a3226" />
      <rect x={11} y={8} width={3} height={3} fill="#4a3226" />
      {[2, 5, 8, 11].map((fx) => (
        <rect key={fx} x={fx} y={7} width={1} height={2} fill="#3e2a20" />
      ))}
      <rect x={-1} y={-1} width={1} height={1} fill="#1b1b24" />
    </g>
  );
  const rhino = (x: number, i: number) => (
    <g key={`r${i}`} transform={`translate(${x} ${172 - bob(i, 10)})`}>
      <rect x={0} y={0} width={12} height={6} fill="#6a5a4a" />
      <rect x={-4} y={1} width={5} height={4} fill="#6a5a4a" />
      <rect x={-6} y={-1} width={1} height={3} fill="#e8dcc0" />
      <rect x={-5} y={0} width={1} height={2} fill="#e8dcc0" />
      <rect x={1} y={6} width={2} height={3} fill="#4f4236" />
      <rect x={9} y={6} width={2} height={3} fill="#4f4236" />
      <rect x={1} y={-1} width={9} height={1} fill="#7d6c5a" />
    </g>
  );
  const zebra = (x: number, i: number) => (
    <g key={`z${i}`} transform={`translate(${x} ${168 - bob(i, 7)})`}>
      <rect x={0} y={0} width={10} height={5} fill="#f4f4f4" />
      {[1, 4, 7].map((sx) => (
        <rect key={sx} x={sx} y={0} width={1} height={5} fill="#1b1b24" />
      ))}
      <rect x={9} y={-4} width={3} height={5} fill="#f4f4f4" />
      <rect x={10} y={-4} width={1} height={4} fill="#1b1b24" />
      <rect x={11} y={-5} width={3} height={2} fill="#f4f4f4" />
      <rect x={13} y={-4} width={1} height={1} fill="#1b1b24" />
      <rect x={1} y={5} width={1} height={4} fill="#f4f4f4" />
      <rect x={8} y={5} width={1} height={4} fill="#f4f4f4" />
      <rect x={-1} y={1} width={1} height={3} fill="#1b1b24" />
    </g>
  );
  const giraffe = (x: number, i: number) => (
    <g key={`g${i}`} transform={`translate(${x} ${150 - bob(i, 9)})`}>
      <rect x={0} y={12} width={10} height={6} fill="#d8a040" />
      <rect x={7} y={0} width={3} height={13} fill="#d8a040" />
      <rect x={7} y={-2} width={6} height={3} fill="#d8a040" />
      <rect x={8} y={-4} width={1} height={2} fill="#5a3a1e" />
      <rect x={10} y={-4} width={1} height={2} fill="#5a3a1e" />
      {[[2, 13], [5, 15], [8, 5], [8, 9], [3, 16]].map(([sx, sy], k) => (
        <rect key={k} x={sx} y={sy} width={2} height={1} fill="#8a5a2a" />
      ))}
      <rect x={1} y={18} width={1} height={8} fill="#c08a34" />
      <rect x={8} y={18} width={1} height={8} fill="#c08a34" />
    </g>
  );
  const bison = (x: number, i: number) => (
    <g key={`b${i}`} transform={`translate(${x} ${169 - bob(i, 9)})`}>
      <rect x={0} y={1} width={12} height={6} fill="#4a3424" />
      <rect x={8} y={-2} width={6} height={7} fill="#3a281c" />
      <rect x={9} y={-3} width={4} height={2} fill="#5a4030" />
      <rect x={13} y={1} width={3} height={4} fill="#3a281c" />
      <rect x={14} y={-1} width={1} height={2} fill="#e8dcc0" />
      <rect x={15} y={2} width={1} height={1} fill="#1b1b24" />
      <rect x={14} y={5} width={2} height={2} fill="#2a1c14" />
      <rect x={1} y={7} width={2} height={3} fill="#2a1c14" />
      <rect x={10} y={7} width={2} height={3} fill="#2a1c14" />
      <rect x={-1} y={2} width={1} height={3} fill="#2a1c14" />
    </g>
  );
  const elk = (x: number, i: number) => (
    <g key={`e${i}`} transform={`translate(${x} ${164 - bob(i, 8)}) scale(-1 1)`}>
      <rect x={0} y={4} width={10} height={5} fill="#8a5a34" />
      <rect x={-1} y={5} width={2} height={3} fill="#e8d4a8" />
      <rect x={8} y={0} width={3} height={6} fill="#5a3a22" />
      <rect x={10} y={-1} width={4} height={3} fill="#8a5a34" />
      <rect x={13} y={0} width={1} height={1} fill="#1b1b24" />
      {[[9, -2], [8, -4], [9, -6], [11, -4], [12, -6], [7, -6], [13, -3]].map(([ax, ay], k) => (
        <rect key={k} x={ax} y={ay} width={1} height={2} fill="#e0cca0" />
      ))}
      <rect x={1} y={9} width={1} height={5} fill="#5a3a22" />
      <rect x={8} y={9} width={1} height={5} fill="#5a3a22" />
    </g>
  );
  const wolf = (x: number, i: number) => {
    const howl = Math.floor((frame + i * 20) / 40) % 3 === 0;
    return (
      <g key={`w${i}`} transform={`translate(${x} ${172 - bob(i, 6)})`}>
        <rect x={0} y={0} width={8} height={4} fill="#8a8a92" />
        <rect x={1} y={0} width={6} height={1} fill="#b8b8c0" />
        <rect x={7} y={howl ? -4 : -2} width={3} height={3} fill="#8a8a92" />
        <rect x={9} y={howl ? -6 : -1} width={2} height={2} fill="#8a8a92" />
        <rect x={7} y={howl ? -5 : -3} width={1} height={1} fill="#6a6a72" />
        <rect x={-2} y={0} width={2} height={1} fill="#6a6a72" />
        <rect x={1} y={4} width={1} height={3} fill="#6a6a72" />
        <rect x={6} y={4} width={1} height={3} fill="#6a6a72" />
      </g>
    );
  };
  return (
    <g>
      {[mammoth(10, 0), rhino(32, 1), mammoth(52, 2), mammoth(72, 3)]}
      {v === "bergwald"
        ? [bison(102, 4), elk(132, 5), wolf(146, 6), bison(158, 7)]
        : [zebra(104, 4), giraffe(120, 5), zebra(140, 6), zebra(158, 7)]}
    </g>
  );
};

/** Foreground props on the arena floor (in front of the fighters' feet). */
export const Props: React.FC<V> = ({ frame, v }) => (
  <g>
    {/* LEFT: ice boulder, mammoth tusk + bones */}
    <g transform="translate(4 204)">
      <polygon points="0,10 4,2 12,0 18,4 20,10" fill="#a9c4e0" />
      <polygon points="4,2 12,0 10,4 5,5" fill="#e6f2ff" />
      <polygon points="12,6 18,4 20,10 14,10" fill="#7d9cc0" />
    </g>
    <g transform="translate(30 212)">
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x={i} y={Math.round(4 - Math.sin((i / 11) * Math.PI) * 4)} width={2} height={2} fill="#f4ecd8" />
      ))}
      <rect x={14} y={4} width={6} height={2} fill="#e8dcc0" />
      <rect x={13} y={3} width={2} height={4} fill="#f4ecd8" />
      <rect x={19} y={3} width={2} height={4} fill="#f4ecd8" />
    </g>
    {/* snow patches */}
    {[[16, 199, 14], [56, 207, 10], [70, 201, 8]].map(([x, y, w], i) => (
      <rect key={i} x={x} y={y} width={w} height={2} fill="#eef4fb" />
    ))}
    {v === "bergwald" ? (
      <>
    {/* RIGHT: tree stump with axe-free rings, mossy rock, berry bush, ferns */}
    <g transform="translate(160 204)">
      <rect x={0} y={2} width={14} height={10} fill="#6a4a2e" />
      <rect x={0} y={0} width={14} height={3} fill="#c8a070" />
      <rect x={3} y={1} width={8} height={1} fill="#a07a4a" />
      <rect x={6} y={1} width={2} height={1} fill="#6a4a2e" />
      <rect x={2} y={4} width={1} height={7} fill="#4a321e" />
      <rect x={9} y={5} width={1} height={6} fill="#4a321e" />
      <rect x={-2} y={10} width={4} height={2} fill="#4a321e" />
      <rect x={12} y={10} width={4} height={2} fill="#4a321e" />
      <rect x={11} y={3} width={3} height={2} fill="#d8b04a" />
    </g>
    <g transform="translate(134 208)">
      <polygon points="0,8 3,1 10,0 14,8" fill="#7a7f84" />
      <polygon points="3,1 10,0 8,3 4,3" fill="#a0a6aa" />
      <rect x={4} y={0} width={5} height={1} fill="#5f8f3a" />
    </g>
    <g transform="translate(112 200)">
      <ellipse cx={6} cy={6} rx={7} ry={5} fill="#2f5e3a" />
      <ellipse cx={5} cy={4} rx={4} ry={2} fill="#3f7a46" />
      {[[2, 5], [6, 3], [9, 6], [4, 8], [8, 8]].map(([bx, by], k) => (
        <rect key={k} x={bx} y={by} width={1} height={1} fill={k % 2 ? "#5a6ad8" : "#d84a5a"} />
      ))}
    </g>
    {Array.from({ length: 6 }).map((_, i) => {
      const x = 96 + i * 13 + (i % 2) * 4;
      const y = 214 + (i % 3) * 3;
      const sway = Math.round(Math.sin(frame * 0.1 + i) * 1.2);
      return (
        <g key={`fern${i}`}>
          {[-4, -2, 0, 2, 4].map((dx, k) => (
            <line key={k} x1={x} y1={y + 4} x2={x + dx + sway} y2={y - 2 + Math.abs(dx) / 2} stroke={k % 2 ? "#3f7a46" : "#5f9a4a"} strokeWidth={1} />
          ))}
        </g>
      );
    })}
      </>
    ) : (
      <>
    {/* RIGHT: termite mound, rocks, swaying dry grass */}
    <g transform="translate(162 196)">
      <polygon points="0,20 3,6 6,0 9,5 12,20" fill="#a8743c" />
      <polygon points="6,0 9,5 12,20 8,20" fill="#7a5226" />
      <rect x={4} y={10} width={1} height={1} fill="#5a3a1e" />
      <rect x={6} y={14} width={1} height={1} fill="#5a3a1e" />
    </g>
    <g transform="translate(136 210)">
      <polygon points="0,6 3,1 9,0 12,6" fill="#8a7a6a" />
      <polygon points="3,1 9,0 7,3 4,3" fill="#b0a090" />
    </g>
    {Array.from({ length: 9 }).map((_, i) => {
      const x = 100 + i * 9 + (i % 2) * 3;
      const y = 200 + (i % 3) * 6;
      const sway = Math.round(Math.sin(frame * 0.12 + i) * 1.4);
      return (
        <g key={i}>
          <line x1={x} y1={y + 4} x2={x - 2 + sway} y2={y - 1} stroke="#d8b860" strokeWidth={1} />
          <line x1={x + 1} y1={y + 4} x2={x + 1 + sway} y2={y - 3} stroke="#e8cc78" strokeWidth={1} />
          <line x1={x + 2} y1={y + 4} x2={x + 4 + sway} y2={y} stroke="#c09a48" strokeWidth={1} />
        </g>
      );
    })}
      </>
    )}
    {/* footprints / cracks in the arena dirt */}
    {[[40, 199], [48, 201], [120, 200], [128, 198], [86, 203]].map(([x, y], i) => (
      <g key={`f${i}`}>
        <rect x={x} y={y} width={3} height={1} fill="#5f5446" />
        <rect x={x + 1} y={y - 1} width={1} height={1} fill="#5f5446" />
      </g>
    ))}
  </g>
);

/** Run dust behind the paws, cold breath puffs on the ice side, speed lines on lunges. */
export const MotionFx: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    {ep.fighters.map((fd, side) => {
      const out: React.ReactNode[] = [];
      for (let back = 0; back < 12; back += 3) {
        const st = fighterState(fd, frame - back);
        if ((st.pose !== "run" && st.pose !== "pounce") || st.y > 2) continue;
        const x = side === 0 ? st.x + 8 : st.x + BW - 8;
        out.push(<rect key={`d${back}`} x={Math.round(x - (side === 0 ? back : -back) * 0.6)} y={Math.round(GROUND_Y - 2 - back * 0.4)} width={3 + back / 3} height={2 + back / 4} fill="#e8dcc0" opacity={0.8 - back / 15} />);
      }
      const st = fighterState(fd, frame);
      // speed lines during pounce
      if (st.pose === "pounce" || st.pose === "jump" || st.ghost)
        for (let k = 0; k < 5; k++) {
          const y = GROUND_Y - 40 - st.y + k * 7;
          const x = side === 0 ? st.x - 14 - (k % 2) * 6 : st.x + BW + 2 + (k % 2) * 6;
          out.push(<rect key={`s${k}`} x={Math.round(x)} y={y} width={12} height={1} fill="#ffffff" opacity={0.8} />);
        }
      // cold breath: only on the ice-age half, every ~1.5 s
      const mouthX = side === 0 ? st.x + BW * 0.95 : st.x + BW * 0.05;
      const cyc = (frame + side * 20) % 45;
      if (mouthX < MID && cyc < 16 && st.pose !== "ko" && st.y < 2)
        out.push(<rect key="b" x={Math.round(mouthX + (side === 0 ? cyc * 0.5 : -cyc * 0.5))} y={Math.round(GROUND_Y - 36 - cyc * 0.3)} width={3 + cyc / 5} height={2 + cyc / 8} fill="#ffffff" opacity={0.55 - cyc / 32} />);
      return <g key={side}>{out}</g>;
    })}
  </g>
);

/** Pixel debris + fur tufts flying out of every hit. */
export const Debris: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    {ep.hits.map((h, i) => {
      const a = frame - h.f;
      if (a < 0 || a > 18 || h.miss || h.block || h.text?.includes("VERFEHLT")) return null;
      const pt = hitPoint(ep, h.target, h.f);
      const dir = h.target === 0 ? -1 : 1;
      const n = h.big ? 14 : 8;
      return Array.from({ length: n }).map((_, k) => {
        const ang = (rand(i * 31 + k) - 0.5) * 2.2;
        const sp = 1.2 + rand(i * 17 + k) * 1.8;
        const x = pt.x + dir * Math.cos(ang) * sp * a;
        const y = pt.y + Math.sin(ang) * sp * a + 0.12 * a * a;
        const c = k % 3 === 0 ? "#ffffff" : k % 3 === 1 ? "#f2c14e" : ({ lion: "#dca64c", smilodon: "#c79a63", cavebear: "#7a5238", grizzly: "#b08050" } as Record<string, string>)[ep.fighters[h.target].species];
        return <rect key={`${i}_${k}`} x={Math.round(x)} y={Math.round(y)} width={k % 4 === 0 ? 2 : 1} height={k % 4 === 0 ? 2 : 1} fill={c} opacity={a > 12 ? 0.5 : 1} />;
      });
    })}
  </g>
);

/** Soil cross-section under the arena with fossils (fills the lower screen; fits the URZEIT theme). */
export const Strata: React.FC = () => {
  const layers = [
    { y: 224, h: 18, c: "#6a5a44" },
    { y: 242, h: 16, c: "#5a4a38" },
    { y: 258, h: 22, c: "#4a3c30" },
    { y: 280, h: 40, c: "#3a3028" },
  ];
  return (
    <g>
      {layers.map((l, i) => (
        <g key={i}>
          <rect x={-20} y={l.y} width={SW + 40} height={l.h} fill={l.c} />
          {Array.from({ length: 16 }).map((_, k) => (
            <rect key={k} x={Math.floor(rand(i * 50 + k) * SW)} y={l.y + Math.floor(rand(i * 70 + k) * l.h)} width={k % 3 ? 2 : 3} height={1} fill={k % 2 ? "#00000033" : "#ffffff18"} />
          ))}
          {/* wavy layer border */}
          {Array.from({ length: 45 }).map((_, k) => (
            <rect key={`w${k}`} x={k * 4} y={l.y + (k % 3 === 0 ? -1 : 0)} width={4} height={1} fill="#00000040" />
          ))}
        </g>
      ))}
      {/* ammonite */}
      <g transform="translate(30 250)">
        {Array.from({ length: 26 }).map((_, k) => {
          const a = k * 0.55;
          const r = 1 + k * 0.22;
          return <rect key={k} x={Math.round(Math.cos(a) * r)} y={Math.round(Math.sin(a) * r)} width={1} height={1} fill="#c9b48a" />;
        })}
      </g>
      {/* fossil fish skeleton */}
      <g transform="translate(120 266)" fill="#c9b48a">
        <rect x={0} y={2} width={16} height={1} />
        {[2, 5, 8, 11].map((x) => (
          <g key={x}>
            <rect x={x} y={0} width={1} height={2} />
            <rect x={x} y={3} width={1} height={2} />
          </g>
        ))}
        <rect x={16} y={1} width={3} height={3} />
        <rect x={-3} y={0} width={2} height={1} />
        <rect x={-3} y={4} width={2} height={1} />
      </g>
      {/* buried saber-tooth skull, a wink to the episode */}
      <g transform="translate(70 292)" fill="#d8c8a4">
        <rect x={0} y={2} width={12} height={5} />
        <rect x={2} y={0} width={7} height={2} />
        <rect x={12} y={4} width={4} height={2} />
        <rect x={12} y={6} width={1} height={5} fill="#fff8e6" />
        <rect x={4} y={3} width={2} height={2} fill="#3a3028" />
        <rect x={0} y={7} width={10} height={1} />
      </g>
      {/* small bones & pebbles */}
      {[[12, 236], [96, 233], [150, 248], [160, 300], [48, 306], [140, 286]].map(([x, y], i) => (
        <g key={i}>
          <rect x={x} y={y} width={5} height={1} fill="#c9b48a" />
          <rect x={x - 1} y={y - 1} width={1} height={3} fill="#c9b48a" />
          <rect x={x + 5} y={y - 1} width={1} height={3} fill="#c9b48a" />
        </g>
      ))}
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={`p${i}`} x={Math.floor(rand(i + 400) * SW)} y={226 + Math.floor(rand(i + 500) * 90)} width={2} height={2} fill="#8a7a64" />
      ))}
    </g>
  );
};
