// Cross-section view ("ant farm"): the jungle surface on top, the earth cut open below with tunnels and rooms.
// Same 240 x 427 coordinate space as the board, so Fips keys, pops and blasts use board units.
import React from "react";
import { P } from "../../lib/palette";
import { kf, kfs, rand } from "../../lib/anim";
import { FONT_SMALL } from "../../fonts";
import { PopBurst } from "../../components/Fx";
import { SectionSpec, SecFigure, WH, WW } from "../types";

const EARTH = ["#6b4a2c", "#5e4026", "#523820", "#46301c"];
const TUBE = "#2a1c10";
const TUBE_FLOOR = "#3a2818";

const figPos = (fg: SecFigure, f: number) => ({
  x: kfs(f, fg.path.map((p) => ({ f: p.f, v: p.x }))),
  y: kfs(f, fg.path.map((p) => ({ f: p.f, v: p.y }))),
});

/** Little side-view people (feet at x,y). */
const Figure: React.FC<{ fg: SecFigure; frame: number }> = ({ fg, frame }) => {
  if (fg.from !== undefined && frame < fg.from) return null;
  if (fg.to !== undefined && frame > fg.to) return null;
  const { x, y } = figPos(fg, frame);
  const prev = figPos(fg, frame - 2);
  const moving = Math.abs(prev.x - x) + Math.abs(prev.y - y) > 0.05;
  const face = fg.face ?? (prev.x > x + 0.01 ? -1 : 1);
  const step = moving ? Math.floor(frame / 4) % 2 : 0;
  const X = Math.round(x);
  const Y = Math.round(y);
  const us = fg.side !== "vc";
  const cloth = us ? "#5f6e3a" : "#2e2e38";
  const clothS = us ? "#3f4a25" : "#1c1c24";
  const out: React.ReactNode[] = [];
  if (fg.crawl) {
    // crawling: body horizontal, head forward, flashlight cone ahead
    out.push(<rect key="b" x={X - 5} y={Y - 3} width={9} height={3} fill={cloth} />);
    out.push(<rect key="l" x={face > 0 ? X - 7 : X + 3} y={Y - 2 + step} width={3} height={2} fill={clothS} />);
    out.push(<rect key="h" x={face > 0 ? X + 4 : X - 7} y={Y - 4} width={3} height={3} fill={P.skin} />);
    out.push(<rect key="hh" x={face > 0 ? X + 4 : X - 7} y={Y - 5} width={3} height={1} fill={us ? "#5a4a32" : "#6b6a4a"} />);
    if (fg.light) out.push(<polygon key="beam" points={face > 0 ? `${X + 7},${Y - 3} ${X + 36},${Y - 10} ${X + 36},${Y + 4}` : `${X - 7},${Y - 3} ${X - 36},${Y - 10} ${X - 36},${Y + 4}`} fill="#fff3b0" opacity={0.35} />);
    return <g>{out}</g>;
  }
  // standing / walking: legs, body, head, hat/helmet, rifle
  out.push(<rect key="l1" x={X - 2 + (step ? 1 : 0)} y={Y - 3} width={1} height={3} fill={clothS} />);
  out.push(<rect key="l2" x={X + 1 - (step ? 1 : 0)} y={Y - 3} width={1} height={3} fill={clothS} />);
  out.push(<rect key="b" x={X - 2} y={Y - 7} width={4} height={4} fill={cloth} />);
  out.push(<rect key="h" x={X - 1} y={Y - 10} width={3} height={3} fill={P.skin} />);
  if (us) out.push(<rect key="hm" x={X - 2} y={Y - 11} width={5} height={2} fill="#55633a" />);
  else out.push(<rect key="hm" x={X - 3} y={Y - 10} width={7} height={1} fill="#6b6a4a" />);
  out.push(<rect key="g" x={face > 0 ? X + 1 : X - 4} y={Y - 6} width={4} height={1} fill="#5a3a22" />);
  if (fg.carry) out.push(<rect key="c" x={X - 3} y={Y - 9} width={2} height={3} fill="#c9a663" />);
  return <g>{out}</g>;
};

const Tree: React.FC<{ x: number; g: number; i: number; frame: number }> = ({ x, g, i, frame }) => {
  const h = 26 + Math.round(rand(i * 5) * 16);
  const sway = Math.round(Math.sin(frame * 0.05 + i) * 1);
  const palm = i % 3 === 0;
  return (
    <g>
      <rect x={x - 1} y={g - h} width={3} height={h} fill="#5e3b20" />
      <rect x={x - 1} y={g - h} width={1} height={h} fill="#8a5a34" />
      {palm ? (
        <g>
          {[-1, 1].map((d) => (
            <g key={d}>
              <polygon points={`${x + 1},${g - h} ${x + 1 + d * 14 + sway},${g - h + 4} ${x + 1 + d * 10 + sway},${g - h + 7}`} fill="#2d6a27" />
              <polygon points={`${x + 1},${g - h - 1} ${x + 1 + d * 9 + sway},${g - h - 6} ${x + 1 + d * 12 + sway},${g - h - 2}`} fill="#4f9a3a" />
            </g>
          ))}
        </g>
      ) : (
        <g>
          <circle cx={x + 1 + sway} cy={g - h} r={9} fill="#2d6a27" />
          <circle cx={x - 4 + sway} cy={g - h + 3} r={6} fill="#1f4a1c" />
          <circle cx={x + 4 + sway} cy={g - h - 3} r={5} fill="#4f9a3a" />
        </g>
      )}
    </g>
  );
};

export const Section: React.FC<{ spec: SectionSpec; frame: number; children?: React.ReactNode }> = ({ spec, frame, children }) => {
  const g = spec.ground;
  const dark = spec.dark ? kf(frame, spec.dark) : 0.35;
  const out: React.ReactNode[] = [];
  // --- sky + distant jungle
  out.push(<rect key="sky" x={0} y={0} width={WW} height={g} fill="#9fd0e8" />);
  out.push(<rect key="sky2" x={0} y={g - 40} width={WW} height={40} fill="#c4e2c8" />);
  for (let i = 0; i < 16; i++) out.push(<circle key={`dj${i}`} cx={i * 16 + 4} cy={g - 10 - (i % 3) * 3} r={12} fill="#5e9a54" />);
  // --- earth strata
  const bands = [g, g + 60, g + 140, g + 230, WH];
  for (let b = 0; b < 4; b++) out.push(<rect key={`e${b}`} x={0} y={bands[b]} width={WW} height={bands[b + 1] - bands[b]} fill={EARTH[b]} />);
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(rand(i * 3 + 11) * WW);
    const y = g + 3 + Math.floor(rand(i * 3 + 12) * (WH - g - 3));
    out.push(<rect key={`pb${i}`} x={x} y={y} width={i % 5 ? 1 : 2} height={1} fill={i % 3 ? "#7d5a38" : "#3a2616"} />);
  }
  // roots
  for (let i = 0; i < 10; i++) {
    const x = 10 + i * 24;
    out.push(<rect key={`rt${i}`} x={x} y={g + 1} width={1} height={8 + (i % 3) * 5} fill="#3a2616" />);
    out.push(<rect key={`rt2${i}`} x={x + 1} y={g + 6} width={3} height={1} fill="#3a2616" />);
  }
  // --- grass line
  out.push(<rect key="gr" x={0} y={g - 3} width={WW} height={4} fill="#3f8a34" />);
  out.push(<rect key="gr2" x={0} y={g - 3} width={WW} height={1} fill="#6ab84a" />);
  // --- tunnels (passages)
  for (const [i, t] of spec.tunnels.entries()) {
    const w = t.w ?? 7;
    const steps = Math.max(1, Math.ceil(Math.hypot(t.x2 - t.x1, t.y2 - t.y1)));
    for (let k = 0; k <= steps; k++) {
      const x = t.x1 + ((t.x2 - t.x1) * k) / steps;
      const y = t.y1 + ((t.y2 - t.y1) * k) / steps;
      out.push(<rect key={`to${i}_${k}`} x={Math.round(x - w / 2 - 1)} y={Math.round(y - w / 2 - 1)} width={w + 2} height={w + 2} fill="#1a1008" />);
    }
    for (let k = 0; k <= steps; k++) {
      const x = t.x1 + ((t.x2 - t.x1) * k) / steps;
      const y = t.y1 + ((t.y2 - t.y1) * k) / steps;
      out.push(<rect key={`ti${i}_${k}`} x={Math.round(x - w / 2)} y={Math.round(y - w / 2)} width={w} height={w} fill={TUBE} />);
      out.push(<rect key={`tf${i}_${k}`} x={Math.round(x - w / 2)} y={Math.round(y + w / 2 - 2)} width={w} height={2} fill={TUBE_FLOOR} />);
    }
  }
  // --- rooms with furniture
  for (const [i, r] of spec.rooms.entries()) {
    out.push(<rect key={`ro${i}`} x={r.x - 1} y={r.y - 1} width={r.w + 2} height={r.h + 2} fill="#1a1008" />);
    out.push(<rect key={`ri${i}`} x={r.x} y={r.y} width={r.w} height={r.h} fill="#3e2a18" />);
    out.push(<rect key={`rf${i}`} x={r.x} y={r.y + r.h - 3} width={r.w} height={3} fill="#5a3f28" />);
    for (const px of [r.x + 2, r.x + r.w - 4]) out.push(<rect key={`rp${i}_${px}`} x={px} y={r.y} width={2} height={r.h - 3} fill="#7a4f2c" />);
    out.push(<rect key={`rb${i}`} x={r.x} y={r.y} width={r.w} height={2} fill="#7a4f2c" />);
    const fy = r.y + r.h - 3;
    if (r.kind === "sleep") {
      for (let k = 0; k < 2; k++) {
        const hx = r.x + 6 + k * Math.floor((r.w - 12) / 2);
        for (let q = 0; q < 10; q++) out.push(<rect key={`hm${i}_${k}_${q}`} x={hx + q} y={r.y + 5 + Math.round(Math.sin((q / 9) * Math.PI) * 3)} width={1} height={1} fill="#c9b78f" />);
      }
      out.push(<rect key={`mat${i}`} x={r.x + 6} y={fy - 1} width={r.w - 12} height={1} fill="#8a7a4a" />);
    } else if (r.kind === "kitchen") {
      const sx = r.x + Math.floor(r.w / 2) - 5;
      out.push(<rect key={`st${i}`} x={sx} y={fy - 5} width={10} height={5} fill="#8a5a34" />);
      out.push(<rect key={`st2${i}`} x={sx + 2} y={fy - 8} width={6} height={3} fill="#3a3a44" />);
      const fl = Math.floor(frame / 3) % 3;
      out.push(<rect key={`fi${i}`} x={sx + 3} y={fy - 4 - fl} width={4} height={2 + fl} fill="#ffb03a" />);
      out.push(<rect key={`ri2${i}`} x={r.x + 5} y={fy - 4} width={4} height={4} fill="#d8c8a0" />);
    } else if (r.kind === "aid") {
      out.push(<rect key={`bd${i}`} x={r.x + 6} y={fy - 4} width={14} height={2} fill="#efe6cf" />);
      out.push(<rect key={`bl${i}`} x={r.x + 6} y={fy - 2} width={1} height={2} fill="#7a4f2c" />);
      out.push(<rect key={`bl2${i}`} x={r.x + 19} y={fy - 2} width={1} height={2} fill="#7a4f2c" />);
      out.push(<rect key={`bx${i}`} x={r.x + r.w - 12} y={fy - 4} width={5} height={4} fill="#c9b78f" />);
      out.push(<rect key={`bx2${i}`} x={r.x + r.w - 12} y={fy - 4} width={5} height={1} fill="#efe6cf" />);
    } else if (r.kind === "store") {
      for (let k = 0; k < 4; k++) out.push(<rect key={`cr${i}_${k}`} x={r.x + 5 + k * 6} y={fy - 4 - (k % 2) * 4} width={5} height={4} fill={k % 2 ? "#a8743e" : "#c9a663"} />);
    } else if (r.kind === "meet") {
      out.push(<rect key={`tb${i}`} x={r.x + 8} y={fy - 4} width={r.w - 16} height={1} fill="#a8743e" />);
      out.push(<rect key={`tl${i}`} x={r.x + 9} y={fy - 3} width={1} height={3} fill="#7a4f2c" />);
      out.push(<rect key={`tl2${i}`} x={r.x + r.w - 10} y={fy - 3} width={1} height={3} fill="#7a4f2c" />);
    }
  }
  // --- water trap (U-bend that blocks gas and water)
  if (spec.water) {
    const w = spec.water;
    out.push(<rect key="wt" x={w.x} y={w.y} width={w.w} height={w.h} fill="#2f63a3" />);
    out.push(<rect key="wt2" x={w.x} y={w.y} width={w.w} height={1} fill={Math.floor(frame / 8) % 2 ? "#8fc0f0" : "#4f86c6"} />);
  }
  // --- smoke duct + smoke traveling through it and puffing out far away
  if (spec.duct && spec.duct.length > 1) {
    const d = spec.duct;
    for (let i = 0; i < d.length - 1; i++) {
      const a = d[i];
      const b = d[i + 1];
      const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y));
      for (let k = 0; k <= steps; k += 1) out.push(<rect key={`du${i}_${k}`} x={Math.round(a.x + ((b.x - a.x) * k) / steps)} y={Math.round(a.y + ((b.y - a.y) * k) / steps)} width={2} height={2} fill="#22160c" />);
    }
    if (spec.smoke && frame >= spec.smoke) {
      // dots moving along the duct
      const total = d.slice(1).reduce((acc, p, i) => acc + Math.hypot(p.x - d[i].x, p.y - d[i].y), 0);
      for (let k = 0; k < 10; k++) {
        let dist = ((frame - spec.smoke) * 1.6 + k * (total / 10)) % total;
        for (let i = 0; i < d.length - 1; i++) {
          const L = Math.hypot(d[i + 1].x - d[i].x, d[i + 1].y - d[i].y);
          if (dist <= L) {
            const t = dist / L;
            out.push(<rect key={`sm${k}`} x={Math.round(d[i].x + (d[i + 1].x - d[i].x) * t)} y={Math.round(d[i].y + (d[i + 1].y - d[i].y) * t)} width={2} height={2} fill="#9a9aa0" opacity={0.8} />);
            break;
          }
          dist -= L;
        }
      }
      const ex = d[d.length - 1];
      for (let k = 0; k < 6; k++) {
        const life = (frame - spec.smoke + k * 9) % 54;
        out.push(<circle key={`pf${k}`} cx={ex.x + Math.sin(life / 7 + k) * 3 + life * 0.15} cy={ex.y - life * 0.7} r={2 + life * 0.08} fill="#c9ced6" opacity={0.55 * (1 - life / 54)} />);
      }
    }
  }
  // --- surface: trees
  const trees = spec.trees ?? [];
  // --- entrances: hidden trapdoor, termite-mound air vent
  for (const [i, e] of (spec.entrances ?? []).entries()) {
    if (e.kind === "trapdoor") {
      const open = e.openAt !== undefined && frame >= e.openAt;
      if (open) {
        out.push(<rect key={`tdh${i}`} x={e.x - 4} y={g - 3} width={8} height={4} fill="#1a1008" />);
        out.push(<rect key={`tdl${i}`} x={e.x + 4} y={g - 11} width={2} height={9} fill="#7a4f2c" />);
        out.push(<rect key={`tdg${i}`} x={e.x + 3} y={g - 12} width={4} height={2} fill="#3f8a34" />);
      } else {
        out.push(<rect key={`td${i}`} x={e.x - 4} y={g - 3} width={8} height={3} fill="#7a4f2c" />);
        out.push(<rect key={`tdg${i}`} x={e.x - 5} y={g - 4} width={10} height={2} fill="#4f9a3a" />);
      }
    } else if (e.kind === "mound") {
      out.push(<polygon key={`mo${i}`} points={`${e.x - 7},${g} ${e.x - 2},${g - 13} ${e.x + 2},${g - 13} ${e.x + 7},${g}`} fill="#a8743e" />);
      out.push(<rect key={`moh${i}`} x={e.x - 1} y={g - 9} width={2} height={2} fill="#2a1c10" />);
      out.push(<rect key={`mos${i}`} x={e.x} y={g} width={1} height={36} fill="#22160c" />);
    }
  }
  // --- surface blasts (bombs): flash, fireball, debris; dust trickles down underground
  for (const [i, b] of (spec.blasts ?? []).entries()) {
    const age = frame - b.f;
    if (age < 0 || age > 40) continue;
    const s = b.size ?? 1;
    if (age < 14) {
      const r = (4 + age * 1.6) * s;
      out.push(<circle key={`bo${i}`} cx={b.x} cy={g - r * 0.5} r={r} fill={age < 4 ? "#ffffff" : "#ffb03a"} opacity={1 - age / 14} />);
      out.push(<circle key={`bi${i}`} cx={b.x} cy={g - r * 0.5} r={r * 0.55} fill="#fff3a0" opacity={1 - age / 10} />);
    }
    for (let k = 0; k < 8; k++) {
      const a = -Math.PI * (0.15 + 0.7 * rand(i * 9 + k));
      const v = 1.4 + rand(k + i) * 1.4;
      out.push(<rect key={`de${i}_${k}`} x={Math.round(b.x + Math.cos(a) * v * age)} y={Math.round(g + Math.sin(a) * v * age + 0.05 * age * age)} width={2} height={2} fill="#5e4026" opacity={1 - age / 40} />);
    }
    for (let k = 0; k < 6; k++) out.push(<rect key={`dd${i}_${k}`} x={Math.round(b.x - 20 + k * 8 + rand(k) * 4)} y={Math.round(g + 20 + age * 2.2 + k * 3)} width={1} height={1} fill="#c9a663" opacity={0.7 * (1 - age / 40)} />);
  }
  // --- helicopters crossing the sky (side view)
  const helis: React.ReactNode[] = [];
  for (const [i, h] of (spec.helis ?? []).entries()) {
    const t = (frame - h.from) / h.dur;
    if (t < 0 || t > 1) continue;
    const dir = h.dir ?? 1;
    const x = Math.round(dir > 0 ? -30 + t * (WW + 60) : WW + 30 - t * (WW + 60));
    const y = h.y;
    const rot = frame % 2;
    helis.push(
      <g key={`he${i}`} transform={`translate(${x} ${y}) scale(${dir} 1)`}>
        <rect x={-6} y={-3} width={12} height={6} fill="#5f6e3a" />
        <rect x={2} y={-2} width={4} height={3} fill="#9ec6e8" />
        <rect x={-16} y={-2} width={11} height={2} fill="#5f6e3a" />
        <rect x={-18} y={-5} width={2} height={6} fill="#3f4a25" />
        <rect x={-6} y={4} width={12} height={1} fill="#3f4a25" />
        <rect x={-1} y={-5} width={2} height={2} fill="#3f4a25" />
        <rect x={rot ? -14 : -10} y={-6} width={rot ? 28 : 20} height={1} fill="#c9ced6" />
      </g>,
    );
  }
  // --- darkness underground with light pools (lamps in rooms, flashlights)
  const lights: React.ReactNode[] = [];
  for (const [i, r] of spec.rooms.entries()) {
    const fl = Math.floor((frame + i * 5) / 3) % 3;
    lights.push(<circle key={`lg${i}`} cx={r.x + r.w / 2} cy={r.y + r.h / 2} r={Math.max(r.w, r.h) * 0.75 + fl} fill="#000" />);
  }
  for (const fg of spec.figures) {
    if (!fg.light) continue;
    if ((fg.from !== undefined && frame < fg.from) || (fg.to !== undefined && frame > fg.to)) continue;
    const { x, y } = figPos(fg, frame);
    lights.push(<circle key={`fl${fg.id}`} cx={x} cy={y - 3} r={22} fill="#000" />);
  }
  const labels = (spec.rooms ?? []).map((r, i) => {
    if (!r.label || spec.labelsFrom === undefined) return null;
    const age = frame - (spec.labelsFrom + i * 6);
    if (age < 0) return null;
    const sc = age < 4 ? 0.5 + age * 0.15 : 1;
    const w = r.label.length * 4.2 + 6;
    return (
      <g key={`lb${i}`} transform={`translate(${r.x + r.w / 2} ${r.y - 4}) scale(${sc})`}>
        <rect x={-w / 2 + 1} y={-6} width={w} height={8} fill="#000" opacity={0.35} />
        <rect x={-w / 2} y={-7} width={w} height={8} fill="#f2e6c4" />
        <rect x={-w / 2} y={0} width={w} height={1} fill="#9c7a4b" />
        <text x={0} y={-1} textAnchor="middle" fontFamily={FONT_SMALL} fontSize={6} fill="#1b1b24">
          {r.label}
        </text>
      </g>
    );
  });

  return (
    <g>
      {out}
      {trees.map((x, i) => (
        <Tree key={`tr${i}`} x={x} g={g - 2} i={i} frame={frame} />
      ))}
      {spec.figures.map((fg) => (
        <Figure key={fg.id} fg={fg} frame={frame} />
      ))}
      <defs>
        <mask id="secLight">
          <rect x={0} y={0} width={WW} height={WH} fill="#fff" />
          {lights}
        </mask>
      </defs>
      <rect x={0} y={g + 2} width={WW} height={WH - g} fill="#0a0604" opacity={dark} mask="url(#secLight)" />
      {labels}
      {helis}
      {children}
      {(spec.pops ?? []).map((p, i) => (
        <PopBurst key={i} p={p} frame={frame} />
      ))}
    </g>
  );
};
