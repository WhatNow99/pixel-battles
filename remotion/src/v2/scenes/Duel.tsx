import React from "react";
import { interpolate } from "remotion";
import { P } from "../../lib/palette";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { PopBurst } from "../../components/Fx";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawFighterHD, FighterPose, STYLES } from "../sprites/units";
import { DuelFighter, DuelSpec } from "../types";

const SW = 135; // scene px (layout space)
const SH = 240;
// visible window (9:16) — zoomed in so fighters are big on a phone
const VW = 86; // tighter framing (was 108) so the detailed fighters fill the phone screen
const VH = (VW * 16) / 9;
const VX = 67 - VW / 2;
const VY = 158 - VH * 0.66;
const S = 1080 / VW; // video px per scene px
const GROUND = 158;

const BG = {
  sunset: { sky: ["#e8805a", "#f2a65a", "#f7c37c"], sun: "#ffe7a8", mount: "#7a5a8a", mountS: "#5e4470", hill: "#4f6a4a", ground: "#6aa04a", groundD: "#4f8a3a", groundL: "#8bc35a", crowd: "#3a3a52" },
  day: { sky: ["#5aa2e0", "#80bdf0", "#b0dcf8"], sun: "#fff6c8", mount: "#7d8fb0", mountS: "#62739a", hill: "#4f8a3a", ground: "#78b850", groundD: "#5a9a3e", groundL: "#94cf64", crowd: "#2f4a3a" },
  beach: { sky: ["#7fa6c9", "#a9c4d8", "#d6e0e4"], sun: "#fff6c8", mount: "#4a6f96", mountS: "#3a5a7e", hill: "#c9a663", ground: "#e2c482", groundD: "#c9a663", groundL: "#f2dca0", crowd: "#5f665c", sea: true },
  dawnbeach: { sky: ["#5a5a8a", "#c98a7a", "#f2c49a"], sun: "#ffe7a8", mount: "#3f5f86", mountS: "#2f4a6e", hill: "#b89458", ground: "#d8b878", groundD: "#b89458", groundL: "#ecd29a", crowd: "#3a3e3a", sea: true },
  troy: { sky: ["#5aa2e0", "#80bdf0", "#b0dcf8"], sun: "#fff6c8", mount: "#7d8fb0", mountS: "#62739a", hill: "#c9b48a", ground: "#c9a663", groundD: "#a8865a", groundL: "#e2c482", crowd: "#5a4632", city: "day" },
  troynight: { sky: ["#141436", "#23234f", "#3d3270"], sun: "#e8e2ff", mount: "#2e2c4c", mountS: "#22203a", hill: "#4a3e30", ground: "#5a4a36", groundD: "#463a2a", groundL: "#7a6448", crowd: "#15152a", city: "night" },
  jungle: { sky: ["#7fb88a", "#a8d0a0", "#cfe6c0"], sun: "#fff6c8", mount: "#2d5a27", mountS: "#1f4a1c", hill: "#2d6a27", ground: "#5a6a2a", groundD: "#3f4a1c", groundL: "#7d8a3a", crowd: "#1f2a14", scene: "jungle" },
  tunnel: { sky: ["#1a120c", "#2a1d12", "#3a2818"], sun: "#ffd27a", mount: "#3a2818", mountS: "#2a1d12", hill: "#4a3320", ground: "#4a3320", groundD: "#33231a", groundL: "#6b4a2c", crowd: "#1a120c", scene: "tunnel" },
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

export const Duel: React.FC<{ spec: DuelSpec; local: number }> = ({ spec, local: raw }) => {
  // hit-stop: time freezes briefly on every hit (longer on the big one) — sells the impact
  let local = raw;
  for (const h of spec.hits) local -= Math.max(0, Math.min(raw - h.f, h.big ? 5 : 2));
  // camera punch-in on hits
  let punch = 0;
  for (const h of spec.hits) {
    const a = raw - h.f;
    if (a >= 0 && a < 10) punch = Math.max(punch, (1 - a / 10) * (h.big ? 0.12 : 0.05));
  }
  const c = BG[spec.bg] as (typeof BG)["day"] & { sea?: boolean; city?: "day" | "night"; scene?: "jungle" | "tunnel" };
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
    const pix = cached(`fighterHD|${fd.style}|${st.pose}|${dir}|${Math.floor(local / 2) % 8}|${flashOn ? 1 : 0}`, () =>
      drawFighterHD({ style: STYLES[fd.style], pose: st.pose, frame: Math.floor(local / 2) % 8 * 2, dir, flash: flashOn }),
    );
    // dust kicked up when stepping into an attack or getting hit
    const kick = (st.pose === "attack" || st.pose === "hit") && st.since < 10 ? st.since : -1;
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
          <SpriteG pix={pix} x={-26} y={-22} scale={0.5} />
        </g>
        {kick >= 0
          ? [0, 1, 2, 3].map((k) => (
              <rect key={k} x={Math.round(st.x + 24 + (k - 1.5) * (4 + kick * 0.9))} y={Math.round(GROUND - 1 - kick * 0.35 - (k % 2))} width={2} height={2} fill={c.groundL} opacity={0.8 * (1 - kick / 10)} />
            ))
          : null}
      </g>
    );
  };
  const leftC = STYLES[spec.left.style]?.tunic ?? c.crowd;
  const rightC = STYLES[spec.right.style]?.tunic ?? c.crowd;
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
        <g transform={`translate(${Math.round(shx)} ${Math.round(shy)}) translate(67 ${GROUND - 20}) scale(${1 + punch}) translate(-67 ${-(GROUND - 20)})`}>
          {/* sky bands */}
          <rect x={-5} y={-5} width={SW + 10} height={GROUND} fill={c.sky[2]} />
          <rect x={-5} y={-5} width={SW + 10} height={70} fill={c.sky[0]} />
          <rect x={-5} y={65} width={SW + 10} height={22} fill={c.sky[1]} />
          {[70, 76, 80, 84].map((yy, i) => (
            <rect key={i} x={-5} y={yy} width={SW + 10} height={1} fill={c.sky[i % 2 ? 2 : 1]} />
          ))}
          {c.scene ? null : <circle cx={98} cy={92} r={13} fill={c.sun} />}
          {c.scene === "jungle" ? <JungleBackdrop frame={local} shift={mountX} /> : null}
          {c.scene === "tunnel" ? <TunnelBackdrop frame={local} /> : null}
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
          {/* mountains (parallax) */}
          {c.city ? <CityBackdrop night={c.city === "night"} frame={local} shift={mountX} /> : null}
          {!c.sea && !c.city && !c.scene && [0, SW].map((ox) => (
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
          {!c.sea && c.scene !== "tunnel" && [0, SW].map((ox) => (
            <g key={ox} transform={`translate(${hillX + ox} 0)`}>
              <polygon points={`0,136 22,126 44,134 66,124 90,132 112,124 135,132 135,150 0,150`} fill={c.hill} />
              {Array.from({ length: 22 }).map((_, i) => {
                // distant soldiers fighting in pairs: head, body, legs, a spear that jabs
                const bx = i * 6 + (i % 2) * 2;
                const by = 134 + Math.round(Math.sin(i * 1.7) * 1.5);
                const jig = Math.floor((local + i * 5) / 5) % 2;
                const face = i % 2 ? -1 : 1;
                const col = i % 2 ? leftC : rightC;
                return (
                  <g key={i} opacity={0.9}>
                    <rect x={bx} y={by - 5 - jig} width={2} height={2} fill="#e8c8a0" opacity={0.7} />
                    <rect x={bx} y={by - 3 - jig} width={2} height={3} fill={col} />
                    <rect x={bx} y={by} width={1} height={2} fill={c.crowd} />
                    <rect x={bx + 1} y={by} width={1} height={2} fill={c.crowd} />
                    <rect x={face > 0 ? bx + 2 : bx - 3 - jig} y={by - 3 - jig} width={3 + jig} height={1} fill="#d8c8a8" />
                  </g>
                );
              })}
              {[18, 74, 112].map((fx, i) => (
                <g key={`b${i}`}>
                  <rect x={fx} y={116} width={1} height={18} fill="#3a2414" />
                  {Array.from({ length: 6 }).map((_, k) => (
                    <rect key={k} x={fx + 1 + k} y={117 + Math.round(Math.sin(local * 0.3 - k * 0.8 + i) * 1)} width={1} height={4} fill={i === 1 ? rightC : leftC} />
                  ))}
                </g>
              ))}
            </g>
          ))}
          {/* ground */}
          <rect x={-5} y={148} width={SW + 10} height={SH} fill={c.ground} />
          <rect x={-5} y={148} width={SW + 10} height={2} fill={c.groundL} />
          {Array.from({ length: 60 }).map((_, i) => (
            <rect key={i} x={Math.floor(rand(i + 40) * SW)} y={152 + Math.floor(rand(i + 90) * 80)} width={2} height={1} fill={i % 3 ? c.groundD : c.groundL} />
          ))}
          {/* fighters, sparks and splinters: nudged right so the pair sits centred in the tighter frame */}
          <g transform="translate(8 0)">
          {fighter(spec.left, "L")}
          {fighter(spec.right, "R")}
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
          {/* splinters: hot sparks + chips fly out of every hit, with gravity */}
          {spec.hits.map((h, i) => {
            const a = raw - h.f;
            if (a < 0 || a > 18) return null;
            return Array.from({ length: h.big ? 14 : 8 }).map((_, k) => {
              const ang = rand(i * 31 + k) * Math.PI * 2;
              const v = 1.2 + rand(i * 17 + k * 3) * 1.6;
              const px = h.x + Math.cos(ang) * v * a;
              const py = h.y + Math.sin(ang) * v * a + 0.06 * a * a;
              return <rect key={`${i}_${k}`} x={Math.round(px)} y={Math.round(py)} width={k % 3 ? 1 : 2} height={1} fill={k % 4 === 0 ? P.white : k % 4 === 1 ? P.gold : "#ff9a3a"} opacity={1 - a / 18} />;
            });
          })}
          </g>
          {/* speed lines during attacks */}
          {[spec.left, spec.right].map((fd, i) => {
            const st = fighterState(fd, local);
            if (st.pose !== "attack" || st.since > 5) return null;
            return Array.from({ length: 7 }).map((_, k) => (
              <rect key={`sl${i}_${k}`} x={Math.round(VX + rand(k * 9 + i + st.since) * 40 + (i ? 50 : 0))} y={100 + Math.round(rand(k * 13 + i) * 60)} width={14 + Math.round(rand(k) * 12)} height={1} fill={P.white} opacity={0.55 * (1 - st.since / 6)} />
            ));
          })}
          {/* foreground grass blades (parallax, darker) */}
          {Array.from({ length: 26 }).map((_, i) => {
            const gx = Math.round(((i * 9 + rand(i + 3) * 6 - local * 0.5) % (SW + 20) + SW + 20) % (SW + 20)) - 10;
            const sway = Math.round(Math.sin(local * 0.15 + i) * 1);
            return (
              <g key={`g${i}`}>
                <rect x={gx} y={GROUND + 18} width={1} height={8} fill={c.groundD} />
                <rect x={gx + 1 + sway} y={GROUND + 15} width={1} height={5} fill={c.groundD} />
                <rect x={gx - 1} y={GROUND + 20} width={1} height={6} fill={c.groundD} />
              </g>
            );
          })}
          {(spec.pops ?? []).map((p, i) => (
            <PopBurst key={i} p={{ f: p.f, text: p.text, x: p.x + 8, y: p.y, faction: "red", dur: 30 }} frame={local} />
          ))}
        </g>
        <defs>
          <radialGradient id="vig" cx="50%" cy="50%" r="70%">
            <stop offset="60%" stopColor="#000" stopOpacity={0} />
            <stop offset="100%" stopColor="#000" stopOpacity={0.45} />
          </radialGradient>
        </defs>
        <rect x={VX} y={VY} width={VW} height={VH} fill="url(#vig)" />
        {/* letterbox */}
        <rect x={VX} y={VY} width={VW} height={VH * 0.088} fill={P.ink} />
        <rect x={VX} y={VY + VH * 0.912} width={VW} height={VH * 0.088} fill={P.ink} />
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

/** Troy's walls as a duel backdrop: towers, battlements, the gate; torches at night. */
const CityBackdrop: React.FC<{ night: boolean; frame: number; shift: number }> = ({ night, frame, shift }) => {
  const stone = night ? "#4a4660" : "#d8c8a0";
  const stoneS = night ? "#353248" : "#b3a07a";
  const stoneL = night ? "#5e5a78" : "#efe2bf";
  const out: React.ReactNode[] = [];
  const ox = Math.round(shift * 0.5);
  out.push(<rect key="w" x={-5} y={104} width={SW + 10} height={32} fill={stone} />);
  out.push(<rect key="wl" x={-5} y={104} width={SW + 10} height={2} fill={stoneL} />);
  for (let x = -5; x < SW + 5; x += 6) out.push(<rect key={`cr${x}`} x={x} y={100} width={3} height={4} fill={stone} />);
  for (let y = 110; y < 136; y += 5) for (let x = (y % 10 ? 0 : 4) - 5; x < SW + 5; x += 9) out.push(<rect key={`b${x}_${y}`} x={x} y={y} width={1} height={4} fill={stoneS} />);
  for (const tx of [8, 58, 108]) {
    const x = ((tx + ox) % (SW + 30) + SW + 30) % (SW + 30) - 15;
    out.push(<rect key={`t${tx}`} x={x} y={88} width={18} height={48} fill={stone} />);
    out.push(<rect key={`ts${tx}`} x={x + 14} y={88} width={4} height={48} fill={stoneS} />);
    for (let k = 0; k < 3; k++) out.push(<rect key={`tc${tx}${k}`} x={x + k * 7} y={84} width={4} height={4} fill={stone} />);
    out.push(<rect key={`tw${tx}`} x={x + 7} y={96} width={3} height={5} fill="#1b1b24" />);
    if (night) {
      const fl = Math.floor((frame + tx) / 3) % 3;
      out.push(<rect key={`fi${tx}`} x={x + 7} y={86 - fl} width={3} height={3 + fl} fill="#ffb03a" />);
      out.push(<rect key={`fo${tx}`} x={x + 8} y={87 - fl} width={1} height={2} fill="#fff3a0" />);
      out.push(<circle key={`gl${tx}`} cx={x + 8} cy={88} r={9} fill="#ffb03a" opacity={0.12} />);
    }
  }
  // the gate
  const gx = ((70 + ox) % (SW + 30) + SW + 30) % (SW + 30) - 15;
  out.push(<rect key="g" x={gx} y={114} width={18} height={22} fill="#5e3b20" />);
  out.push(<rect key="ga" x={gx - 2} y={110} width={22} height={4} fill={stoneS} />);
  for (let k = 1; k < 4; k++) out.push(<rect key={`gp${k}`} x={gx + k * 5 - 1} y={114} width={1} height={22} fill="#3a2414" />);
  return <g>{out}</g>;
};

/** Dense jungle wall behind the fighters: layered canopy, palm fronds, hanging vines, light shafts. */
const JungleBackdrop: React.FC<{ frame: number; shift: number }> = ({ frame, shift }) => {
  const out: React.ReactNode[] = [];
  const ox = Math.round(shift * 0.6);
  out.push(<rect key="bg" x={-5} y={60} width={SW + 10} height={90} fill="#3f7a3a" />);
  for (let layer = 0; layer < 3; layer++) {
    const col = ["#4f8a44", "#2d6a27", "#1f4a1c"][layer];
    for (let i = 0; i < 14; i++) {
      const x = ((i * 11 + layer * 5 + ox * (layer + 1) * 0.5) % (SW + 20) + SW + 20) % (SW + 20) - 10;
      const y = 70 + layer * 16 + Math.round(rand(i * 3 + layer) * 10);
      const r = 9 + Math.round(rand(i + layer * 7) * 6);
      out.push(<circle key={`c${layer}_${i}`} cx={x} cy={y} r={r} fill={col} />);
      if (layer === 2) out.push(<rect key={`t${i}`} x={x - 1} y={y} width={3} height={60} fill="#3a2a1a" />);
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = ((i * 21 + ox) % (SW + 10) + SW + 10) % (SW + 10) - 5;
    const sway = Math.round(Math.sin(frame * 0.08 + i) * 1);
    out.push(<rect key={`v${i}`} x={x + sway} y={60} width={1} height={30 + (i % 3) * 12} fill="#2f6a2a" />);
  }
  for (let i = 0; i < 3; i++) out.push(<polygon key={`l${i}`} points={`${30 + i * 40},60 ${38 + i * 40},60 ${24 + i * 40},150 ${14 + i * 40},150`} fill="#fff6c8" opacity={0.08} />);
  // foreground ferns
  for (let i = 0; i < 9; i++) {
    const x = i * 16 + 4;
    out.push(<polygon key={`f${i}`} points={`${x},150 ${x + 6},132 ${x + 9},150`} fill="#24521f" />);
    out.push(<polygon key={`g${i}`} points={`${x + 6},150 ${x + 14},138 ${x + 13},150`} fill="#2d6a27" />);
  }
  return <g>{out}</g>;
};

/** Inside a tunnel: earth walls, wooden props, a hanging oil lamp, a flashlight beam from the left. */
const TunnelBackdrop: React.FC<{ frame: number }> = ({ frame }) => {
  const out: React.ReactNode[] = [];
  out.push(<rect key="e" x={-5} y={-5} width={SW + 10} height={SH} fill="#2a1d12" />);
  // tunnel tube: lighter arch where the fighters stand
  out.push(<ellipse key="arch" cx={67} cy={150} rx={80} ry={52} fill="#4a3320" />);
  out.push(<ellipse key="arch2" cx={67} cy={152} rx={70} ry={42} fill="#5a3f28" />);
  for (let i = 0; i < 80; i++) out.push(<rect key={`d${i}`} x={Math.floor(rand(i + 300) * SW)} y={90 + Math.floor(rand(i + 400) * 70)} width={2} height={1} fill={i % 2 ? "#6b4a2c" : "#3a2818"} />);
  for (const px of [12, 112]) {
    out.push(<rect key={`p${px}`} x={px} y={104} width={4} height={54} fill="#7a4f2c" />);
    out.push(<rect key={`pl${px}`} x={px} y={104} width={1} height={54} fill="#a8683a" />);
  }
  out.push(<rect key="beam" x={8} y={102} width={112} height={4} fill="#7a4f2c" />);
  // oil lamp with flicker
  const fl = Math.floor(frame / 3) % 3;
  out.push(<circle key="glow" cx={64} cy={114} r={26 + fl} fill="#ffb03a" opacity={0.13} />);
  out.push(<rect key="cord" x={64} y={106} width={1} height={5} fill="#1b1b24" />);
  out.push(<rect key="lamp" x={62} y={111} width={5} height={4} fill="#c98a3a" />);
  out.push(<rect key="flame" x={63} y={109 - fl} width={3} height={2 + fl} fill="#ffe48a" />);
  // flashlight beam from the left
  out.push(<polygon key="fl" points={`0,128 ${60 + fl},112 ${60 + fl},150`} fill="#fff6c8" opacity={0.12} />);
  // dust falling from the ceiling
  for (let i = 0; i < 6; i++) {
    const y = 104 + ((frame * 0.8 + i * 13) % 50);
    out.push(<rect key={`df${i}`} x={20 + i * 17} y={Math.round(y)} width={1} height={1} fill="#8a6a44" />);
  }
  return <g>{out}</g>;
};
