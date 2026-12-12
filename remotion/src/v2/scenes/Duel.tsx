import React from "react";
import { interpolate } from "remotion";
import { P } from "../../lib/palette";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { PopBurst } from "../../components/Fx";
import { Snowfall } from "../board/Ambient";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawFighter, FighterPose, STYLES } from "../sprites/units";
import { DuelFighter, DuelSpec } from "../types";

const SW = 135; // scene px (layout space)
const SH = 240;
// visible window (9:16) — zoomed in so fighters are big on a phone
const VX = 13;
const VY = 40;
const VW = 108;
const VH = 192;
const S = 1080 / VW; // video px per scene px
const GROUND = 158;

const BG = {
  sunset: { sky: ["#e8805a", "#f2a65a", "#f7c37c"], sun: "#ffe7a8", mount: "#7a5a8a", mountS: "#5e4470", hill: "#4f6a4a", ground: "#6aa04a", groundD: "#4f8a3a", groundL: "#8bc35a", crowd: "#3a3a52" },
  day: { sky: ["#5aa2e0", "#80bdf0", "#b0dcf8"], sun: "#fff6c8", mount: "#7d8fb0", mountS: "#62739a", hill: "#4f8a3a", ground: "#78b850", groundD: "#5a9a3e", groundL: "#94cf64", crowd: "#2f4a3a" },
  beach: { sky: ["#7fa6c9", "#a9c4d8", "#d6e0e4"], sun: "#fff6c8", mount: "#4a6f96", mountS: "#3a5a7e", hill: "#c9a663", ground: "#e2c482", groundD: "#c9a663", groundL: "#f2dca0", crowd: "#5f665c", sea: true },
  dawnbeach: { sky: ["#5a5a8a", "#c98a7a", "#f2c49a"], sun: "#ffe7a8", mount: "#3f5f86", mountS: "#2f4a6e", hill: "#b89458", ground: "#d8b878", groundD: "#b89458", groundL: "#ecd29a", crowd: "#3a3e3a", sea: true },
  winter: { sky: ["#6e7888", "#949eae", "#c3cad6"], sun: "#e8ecf2", mount: "#5a5f6a", mountS: "#464a54", hill: "#d6dde6", ground: "#e6ecf2", groundD: "#c3ccd8", groundL: "#ffffff", crowd: "#4a4f57", ruins: true },
  dusk: { sky: ["#23234f", "#3d3270", "#7a4478"], sun: "#e8e2ff", mount: "#2e2c4c", mountS: "#22203a", hill: "#2f4a3a", ground: "#3f6a3a", groundD: "#2f5530", groundL: "#5a8a4a", crowd: "#15152a" },
};

const fighterState = (fd: DuelFighter, l: number) => {
  const x = kf(l, fd.keys.map((k) => ({ f: k.f, v: k.x })));
  let pose: FighterPose = fd.keys[0].pose;
  let since = 0;
  for (const k of fd.keys)
    if (l >= k.f) {
      pose = k.pose;
      since = l - k.f;
    }
  return { x, pose, since };
};

export const Duel: React.FC<{ spec: DuelSpec; local: number }> = ({ spec, local }) => {
  const c = BG[spec.bg] as (typeof BG)["day"] & { sea?: boolean; ruins?: boolean };
  // shake from hits
  let shx = 0;
  let shy = 0;
  let flash = 0;
  for (const h of spec.hits) {
    const a = local - h.f;
    if (a >= 0 && a < 8) {
      const k = (1 - a / 8) * (h.big ? 3 : 1.5);
      shx += (rand(local * 7 + h.f) - 0.5) * 2 * k;
      shy += (rand(local * 13 + h.f) - 0.5) * 2 * k;
      if (h.big && a < 3) flash = Math.max(flash, 0.7 - a * 0.22);
    }
  }
  const fighter = (fd: DuelFighter, side: "L" | "R") => {
    const st = fighterState(fd, local);
    const dir = side === "L" ? 1 : -1;
    const flashOn = st.pose === "hit" && st.since < 6 && local % 4 < 2;
    const pix = cached(`fighter|${fd.style}|${st.pose}|${dir}|${Math.floor(local / 2) % 8}|${flashOn ? 1 : 0}`, () =>
      drawFighter({ style: STYLES[fd.style], pose: st.pose, frame: Math.floor(local / 2) % 8 * 2, dir, flash: flashOn }),
    );
    let x = st.x;
    let y = GROUND - 43;
    let rot = 0;
    if (fd.flyAt !== undefined && local >= fd.flyAt) {
      const p = (local - fd.flyAt) / 22;
      x += -dir * p * 110;
      y -= Math.sin(Math.min(p, 1) * Math.PI) * 55 - Math.max(0, p - 1) * 40;
      rot = -dir * (Math.floor((local - fd.flyAt) / 3) % 4) * 90;
    }
    return (
      <g>
        <ellipse cx={st.x + 24} cy={GROUND + 1} rx={14} ry={2} fill="#000" opacity={0.3} />
        <g transform={`translate(${Math.round(x + 26)} ${Math.round(y + 22)}) rotate(${rot})`}>
          <SpriteG pix={pix} x={-26} y={-22} />
        </g>
      </g>
    );
  };
  const mountX = -((local * 0.06) % SW);
  const hillX = -((local * 0.2) % SW);
  const vsIn = interpolate(local, [0, 6, 14, 20], [3, 1, 1, 0], { extrapolateRight: "clamp" });
  const nameSlide = interpolate(local, [0, 8], [300, 0], { extrapolateRight: "clamp" });
  const hpL = kf(local, spec.left.hp);
  const hpR = kf(local, spec.right.hp);
  const titleIn = interpolate(local, [10, 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const ol = `4px 0 0 ${P.ink}, -4px 0 0 ${P.ink}, 0 4px 0 ${P.ink}, 0 -4px 0 ${P.ink}, 0 8px 0 ${P.ink}`;

  return (
    <div style={{ position: "absolute", inset: 0, background: P.ink }}>
      <svg width={1080} height={1920} viewBox={`${VX} ${VY} ${VW} ${VH}`} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${Math.round(shx)} ${Math.round(shy)})`}>
          {/* sky bands */}
          <rect x={-5} y={-5} width={SW + 10} height={GROUND} fill={c.sky[2]} />
          <rect x={-5} y={-5} width={SW + 10} height={70} fill={c.sky[0]} />
          <rect x={-5} y={65} width={SW + 10} height={22} fill={c.sky[1]} />
          {[70, 76, 80, 84].map((yy, i) => (
            <rect key={i} x={-5} y={yy} width={SW + 10} height={1} fill={c.sky[i % 2 ? 2 : 1]} />
          ))}
          <circle cx={98} cy={92} r={13} fill={c.sun} />
          {/* sea with ships (beach backgrounds) */}
          {c.sea ? (
            <g>
              <rect x={-5} y={112} width={SW + 10} height={40} fill={c.mount} />
              <rect x={-5} y={112} width={SW + 10} height={2} fill={c.sky[2]} opacity={0.6} />
              {Array.from({ length: 18 }).map((_, i) => (
                <rect key={i} x={Math.floor((rand(i + 7) * SW + local * 0.3) % SW)} y={118 + Math.floor(rand(i + 30) * 28)} width={3} height={1} fill={c.mountS} />
              ))}
              {[20, 70, 108].map((sx, i) => (
                <g key={i} transform={`translate(${Math.round(sx + mountX * 0.5) % SW} ${114 - i})`}>
                  <rect x={0} y={0} width={16 - i * 2} height={2} fill="#4a4f57" />
                  <rect x={5} y={-3} width={4} height={3} fill="#4a4f57" />
                  <rect x={7} y={-5} width={1} height={2} fill="#4a4f57" />
                </g>
              ))}
            </g>
          ) : null}
          {/* ruined city skyline (winter background) */}
          {c.ruins && [0, SW].map((ox) => (
            <g key={`ru${ox}`} transform={`translate(${mountX * 2 + ox} 0)`}>
              {[[0, 104, 14], [16, 96, 10], [28, 110, 18], [48, 92, 12], [62, 106, 16], [80, 98, 9], [91, 112, 14], [107, 94, 13], [122, 104, 13]].map(([bx, by, bw], i) => (
                <g key={i}>
                  <rect x={bx} y={by} width={bw} height={140 - by} fill={c.mount} />
                  <rect x={bx + bw - 3} y={by + (i % 3) * 3} width={3} height={4} fill={c.sky[1]} />
                  {Array.from({ length: Math.floor((136 - by) / 7) }).map((_, k) => (
                    <rect key={k} x={bx + 2 + (k % 2) * 5} y={by + 4 + k * 6} width={2} height={3} fill={c.mountS} />
                  ))}
                </g>
              ))}
              {/* smoke columns */}
              {[30, 95].map((sx, i) => (
                <g key={`sm${i}`}>
                  {Array.from({ length: 6 }).map((_, k) => {
                    const life = (local + k * 10 + i * 17) % 60;
                    return <rect key={k} x={Math.round(sx + life * 0.15 + Math.sin(life / 9) * 2)} y={Math.round(100 - life * 0.9)} width={5} height={5} fill="#3a3c44" opacity={0.5 * (1 - life / 60)} />;
                  })}
                </g>
              ))}
            </g>
          ))}
          {/* mountains (parallax) */}
          {!c.sea && !c.ruins && [0, SW].map((ox) => (
            <g key={ox} transform={`translate(${mountX + ox} 0)`}>
              <polygon points={`0,128 18,102 30,112 48,94 66,114 80,100 100,118 118,98 135,112 135,135 0,135`} fill={c.mount} />
              <polygon points={`48,94 56,104 52,108 66,114 48,135 40,135`} fill={c.mountS} />
            </g>
          ))}
          {/* surf line + hedgehogs on beach backgrounds */}
          {c.sea ? (
            <g>
              <rect x={-5} y={146} width={SW + 10} height={3} fill="#e8f4ff" opacity={0.8} />
              {[10, 34, 61, 92, 118].map((hx, i) => (
                <g key={i} transform={`translate(${Math.round(hx + hillX) % SW + (hx + hillX < 0 ? SW : 0)} 152)`}>
                  <rect x={0} y={0} width={1} height={6} fill="#3a3a44" />
                  <rect x={-2} y={2} width={5} height={1} fill="#3a3a44" />
                  <rect x={-1} y={4} width={3} height={1} fill="#55555f" />
                </g>
              ))}
            </g>
          ) : null}
          {/* hills + distant battle crowd */}
          {!c.sea && [0, SW].map((ox) => (
            <g key={ox} transform={`translate(${hillX + ox} 0)`}>
              <polygon points={`0,136 22,126 44,134 66,124 90,132 112,124 135,132 135,150 0,150`} fill={c.hill} />
              {Array.from({ length: 34 }).map((_, i) => {
                const bx = i * 4 + (i % 2);
                const by = 132 + Math.round(Math.sin(i * 1.7) * 2);
                const jig = Math.floor((local + i * 3) / 6) % 2;
                return (
                  <g key={i}>
                    <rect x={bx} y={by - jig} width={2} height={3} fill={c.crowd} />
                    {i % 3 === 0 ? <rect x={bx + 1} y={by - 4 - jig} width={1} height={3} fill={c.crowd} /> : null}
                  </g>
                );
              })}
            </g>
          ))}
          {/* ground */}
          <rect x={-5} y={148} width={SW + 10} height={SH} fill={c.ground} />
          <rect x={-5} y={148} width={SW + 10} height={2} fill={c.groundL} />
          {Array.from({ length: 60 }).map((_, i) => (
            <rect key={i} x={Math.floor(rand(i + 40) * SW)} y={152 + Math.floor(rand(i + 90) * 80)} width={2} height={1} fill={i % 3 ? c.groundD : c.groundL} />
          ))}
          {fighter(spec.left, "L")}
          {fighter(spec.right, "R")}
          {c.ruins ? <Snowfall frame={local} intensity={1} x0={0} y0={30} w={SW} h={200} n={90} /> : null}
          {/* hit sparks */}
          {spec.hits.map((h, i) => {
            const a = local - h.f;
            if (a < 0 || a > 7) return null;
            const r = (h.big ? 13 : 8) * (a < 2 ? 0.6 + a * 0.3 : 1.2 - a * 0.05);
            const pts = (rr: number) =>
              Array.from({ length: 16 })
                .map((_, k) => {
                  const ang = (k / 16) * Math.PI * 2 + a * 0.2;
                  const q = k % 2 ? rr * 0.42 : rr;
                  return `${(h.x + Math.cos(ang) * q).toFixed(1)},${(h.y + Math.sin(ang) * q).toFixed(1)}`;
                })
                .join(" ");
            return (
              <g key={i} opacity={a > 5 ? 0.5 : 1}>
                <polygon points={pts(r + 1.5)} fill={P.ink} />
                <polygon points={pts(r)} fill={P.white} />
                <polygon points={pts(r * 0.6)} fill={P.gold} />
              </g>
            );
          })}
          {(spec.pops ?? []).map((p, i) => (
            <PopBurst key={i} p={{ f: p.f, text: p.text, x: p.x, y: p.y, faction: "red", dur: 30 }} frame={local} />
          ))}
        </g>
        {/* letterbox */}
        <rect x={VX} y={VY} width={VW} height={17} fill={P.ink} />
        <rect x={VX} y={VY + VH - 17} width={VW} height={17} fill={P.ink} />
      </svg>

      {/* health bars + names */}
      <div style={{ position: "absolute", top: 200, left: 50, right: 50, display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        {[{ fd: spec.left, hp: hpL, r: false }, { fd: spec.right, hp: hpR, r: true }].map(({ fd, hp, r }, i) => (
          <div key={i} style={{ width: 400, transform: `translateX(${r ? nameSlide : -nameSlide}px)`, textAlign: r ? "right" : "left" }}>
            <div style={{ height: 34, background: P.ink, border: `5px solid ${P.paper}`, display: "flex", justifyContent: r ? "flex-end" : "flex-start" }}>
              <div style={{ width: `${hp * 100}%`, background: hp > 0.5 ? "#3aa35b" : hp > 0.25 ? "#e0b62e" : "#c8392b", boxShadow: "inset 0 6px 0 rgba(255,255,255,0.35)" }} />
            </div>
            <div style={{ fontFamily: FONT_SMALL, fontSize: 32, color: P.white, marginTop: 10, textShadow: ol }}>{fd.name}</div>
          </div>
        ))}
      </div>
      {vsIn > 0 ? (
        <div style={{ position: "absolute", top: 600, left: 0, right: 0, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 140, color: P.gold, textShadow: `8px 0 0 ${P.ink}, -8px 0 0 ${P.ink}, 0 8px 0 ${P.ink}, 0 -8px 0 ${P.ink}, 0 16px 0 ${P.ink}`, transform: `scale(${vsIn})`, opacity: Math.min(1, vsIn) }}>
          VS
        </div>
      ) : null}
      {spec.title ? (
        <div style={{ position: "absolute", top: 1400, left: 60, right: 60, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 46, lineHeight: 1.4, color: P.white, textShadow: ol, opacity: titleIn }}>
          {spec.title}
        </div>
      ) : null}
      {flash > 0 ? <div style={{ position: "absolute", inset: 0, background: P.white, opacity: flash }} /> : null}
    </div>
  );
};
