import React from "react";
import { P } from "../../lib/palette";
import { kf, kfs, rand } from "../../lib/anim";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawBoat, drawCavalry, drawGalley, drawInfantry, drawShip, drawTank, drawWoodHorse, STYLES } from "../sprites/units";
import { Army2, K } from "../types";

const pos = (a: Army2, f: number) => ({
  x: kfs(f, a.path.map((p) => ({ f: p.f, v: p.x }))),
  y: kfs(f, a.path.map((p) => ({ f: p.f, v: p.y }))),
});

const deathFrame = (losses: K[], seed: number): number => {
  const last = losses[losses.length - 1];
  if (seed >= last.v) return Infinity;
  let lo = losses[0].f;
  let hi = last.f;
  if (kf(lo, losses) > seed) return lo;
  while (hi - lo > 0.5) {
    const mid = (lo + hi) / 2;
    if (kf(mid, losses) > seed) hi = mid;
    else lo = mid;
  }
  return hi;
};

const FLY = 18;

export const Army: React.FC<{ a: Army2; frame: number }> = ({ a, frame }) => {
  if (a.from !== undefined && frame < a.from) return null;
  if (a.to !== undefined && frame > a.to) return null;
  const style = STYLES[a.style];
  const cav = a.kind === "cavalry";
  const kind = a.kind ?? "infantry";
  const veh = kind === "tank" || kind === "rubber" || kind === "boat" || kind === "ship" || kind === "galley" || kind === "woodhorse";
  const [sxp, syp] = a.spacing ?? (cav ? [15, 12] : kind === "ship" ? [80, 20] : kind === "galley" ? [28, 40] : kind === "woodhorse" ? [40, 40] : kind === "boat" ? [36, 26] : veh ? [20, 22] : [9, 9]);
  const { x, y } = pos(a, frame);
  const prev = pos(a, frame - 3);
  const moving = Math.abs(prev.x - x) + Math.abs(prev.y - y) > 0.08;
  const attacking = a.attackFrom !== undefined && frame >= a.attackFrom && frame <= (a.attackTo ?? 1e9);
  const bend = a.bend ? kfs(frame, a.bend) : 0;
  const sw = cav ? 16 : kind === "galley" ? 22 : kind === "woodhorse" ? 34 : kind === "ship" ? 58 : kind === "boat" ? 13 : veh ? 14 : 11;
  const sh = cav ? 15 : kind === "galley" ? 36 : kind === "woodhorse" ? 34 : kind === "ship" ? 15 : kind === "boat" ? 22 : veh ? 20 : 14;
  // rubber tanks inflate with an overshoot + wobble
  let inflateS = 1;
  if (a.inflate) {
    const t = (frame - a.inflate.from) / a.inflate.dur;
    if (t < 0) return null;
    inflateS = t >= 1 ? 1 + Math.sin(frame * 0.25) * 0.03 : Math.min(1.15, 0.15 + t * 1.0) - (t > 0.85 ? (t - 0.85) * 1 : 0);
  }
  const firing = attacking && a.fireEvery !== undefined && Math.floor(frame / 2) % Math.max(2, Math.round(a.fireEvery / 2)) === 0;
  const W = (a.cols - 1) * sxp;
  const H = (a.rows - 1) * syp;
  const mid = (a.cols - 1) / 2;
  const nodes: React.ReactNode[] = [];
  const flyers: React.ReactNode[] = [];
  const dust: React.ReactNode[] = [];

  for (let r = 0; r < a.rows; r++) {
    for (let c = 0; c < a.cols; c++) {
      const idx = r * a.cols + c;
      const seed = rand(idx * 7 + a.id.length * 13 + a.id.charCodeAt(0));
      const tD = a.losses ? deathFrame(a.losses, seed) : Infinity;
      const age = frame - tD;
      const flyer = rand(idx * 11 + 5) < (a.flyChance ?? 0.5);
      if (age >= (flyer ? FLY + 6 : 8)) continue;
      const t = mid === 0 ? 0 : (c - mid) / mid;
      const by = -bend * (1 - t * t);
      const jx = (rand(idx + 3) - 0.5) * 2;
      const jy = (rand(idx + 9) - 0.5) * 2;
      const ux = Math.round(x - W / 2 + c * sxp + jx - sw / 2);
      const uy = Math.round(y - H / 2 + r * syp + by + jy - sh / 2);
      const fr = Math.floor(frame + idx * 3) % 24;
      const key = cav
        ? `cav|${a.style}|${a.dir ?? 1}|${moving ? Math.floor(fr / 3) % 2 : 0}|${attacking ? (fr % 10 < 5 ? 1 : 0) : 0}|${idx % 3 === 0 ? "w" : ""}`
        : `inf|${a.style}|${a.facing}|${moving ? Math.floor(fr / 4) % 2 : 0}|${attacking ? (Math.floor(fr / 5) % 3 === 0 ? 1 : 0) : 0}`;
      const vkey = `${kind}|${a.style}|${a.banner ?? ""}|${moving ? (kind === "galley" || kind === "woodhorse" ? Math.floor(fr / 3) % 2 : Math.floor(fr / 2) % 3) : 0}|${firing ? 1 : 0}|${a.ramp !== undefined && frame >= a.ramp ? 1 : 0}`;
      const pix = veh
        ? cached(vkey, () =>
            kind === "galley"
              ? drawGalley({ frame: fr, moving, sail: a.banner ? P[a.banner][1] : undefined })
              : kind === "woodhorse"
              ? drawWoodHorse({ frame: moving ? fr : 0, moving, hatch: a.ramp !== undefined && frame >= a.ramp })
              : kind === "boat"
              ? drawBoat({ troops: style, moving, ramp: a.ramp !== undefined && frame >= a.ramp })
              : kind === "ship"
                ? drawShip({ firing })
                : drawTank({ style, frame: moving ? Math.floor(fr / 2) % 3 * 2 : 0, moving, firing, rubber: kind === "rubber" }),
          )
        : cached(key, () =>
        cav
          ? drawCavalry({ style, walking: moving, frame: moving ? (Math.floor(fr / 3) % 2) * 3 : 0, attacking, dir: a.dir ?? 1, white: idx % 3 === 0 })
          : drawInfantry({ style, facing: a.facing, walking: moving, frame: moving ? (Math.floor(fr / 4) % 2) * 4 : 0, attacking: attacking && Math.floor(fr / 5) % 3 === 0 }),
      );

      if (age >= 0) {
        if (flyer) {
          const p = Math.min(1, age / FLY);
          const ang = Math.atan2(uy - y + 0.01, ux - x + 0.01) + (rand(idx * 3 + 1) - 0.5) * 1.4;
          const dist = 18 + rand(idx * 5 + 2) * 22;
          const gx = ux + Math.cos(ang) * dist * p;
          const gy = uy + Math.sin(ang) * dist * p;
          const hgt = Math.sin(Math.PI * p) * (16 + rand(idx) * 10);
          const sc = 1 + Math.sin(Math.PI * p) * 0.7;
          const rot = (Math.floor(age / 3) % 4) * 90;
          if (age < FLY) {
            flyers.push(
              <g key={`f${idx}`}>
                <ellipse cx={gx + sw / 2} cy={gy + sh} rx={4} ry={1.5} fill="#000" opacity={0.3} />
                <g transform={`translate(${Math.round(gx + sw / 2)} ${Math.round(gy - hgt + sh / 2)}) scale(${sc}) rotate(${rot})`}>
                  <SpriteG pix={pix} x={-sw / 2} y={-sh / 2} />
                </g>
                {age < 4 ? <rect x={ux + 1} y={uy + 2} width={sw - 2} height={sh - 4} fill={P.white} opacity={0.8} /> : null}
              </g>,
            );
          } else if (Math.floor(age / 2) % 2 === 0) {
            flyers.push(<rect key={`f${idx}`} x={Math.round(gx + 2)} y={Math.round(gy + sh - 3)} width={sw - 4} height={3} fill={style.tunicS} opacity={0.8} />);
          }
        } else if (Math.floor(age / 2) % 2 === 0) {
          nodes.push(<rect key={idx} x={ux + 2} y={uy + 2} width={sw - 4} height={sh - 3} fill={P.white} />);
        }
        continue;
      }
      if (veh) {
        const rot = kind === "woodhorse" ? 0 : a.heading ? kfs(frame, a.heading) : kind !== "ship" && a.facing === "down" ? 180 : 0;
        const cx = ux + sw / 2;
        const cy = uy + sh / 2;
        if ((kind === "boat" || kind === "galley") && moving) {
          // V-shaped wake behind the boat
          for (let k = 1; k < 7; k++) {
            const wy = a.facing === "down" ? uy - k * 2 : uy + sh + k * 2;
            nodes.push(<rect key={`w${idx}_${k}`} x={Math.round(cx - 2 - k)} y={wy} width={1} height={1} fill="#e8f4ff" opacity={1 - k / 7} />);
            nodes.push(<rect key={`v${idx}_${k}`} x={Math.round(cx + 1 + k)} y={wy} width={1} height={1} fill="#e8f4ff" opacity={1 - k / 7} />);
          }
        }
        nodes.push(
          <g key={idx} transform={`translate(${Math.round(cx)} ${Math.round(cy)}) rotate(${rot}) scale(${inflateS * (kind === "woodhorse" ? 1.4 : 1)})`}>
            <rect x={-sw / 2 + 2} y={-sh / 2 + 2} width={sw} height={sh} fill="#000" opacity={kind === "boat" || kind === "ship" || kind === "galley" ? 0.18 : kind === "woodhorse" ? 0 : 0.28} />
            <SpriteG pix={pix} x={-sw / 2} y={-sh / 2} />
          </g>,
        );
        continue;
      }
      nodes.push(
        <g key={idx}>
          <rect x={ux + 2} y={uy + sh - 1} width={sw - 4} height={2} fill="#000" opacity={0.28} />
          <SpriteG pix={pix} x={ux} y={uy} />
        </g>,
      );
      // dust behind marching rear row
      const rear = a.facing === "down" ? 0 : a.rows - 1;
      if (moving && r === rear && c % 2 === 0) {
        const life = (frame + idx * 5) % 14;
        const dy = a.facing === "down" ? -life * 0.6 : life * 0.6;
        dust.push(
          <rect key={`d${idx}`} x={ux + 3 + (idx % 3)} y={Math.round(uy + (a.facing === "down" ? 0 : sh) + dy)} width={3} height={2} fill={P.dust} opacity={0.5 * (1 - life / 14)} />,
        );
      }
    }
  }

  // standard bearer with waving flag at block centre-back
  let banner: React.ReactNode = null;
  if (a.banner && (!a.losses || kf(frame, a.losses) < 0.9)) {
    const c = P[a.banner];
    const bx = Math.round(x);
    const byy = Math.round(y - H / 2 - bend - (a.facing === "down" ? 10 : 8));
    const cols: React.ReactNode[] = [];
    for (let k = 0; k < 10; k++) {
      const off = Math.round(Math.sin(frame * 0.3 - k * 0.7) * 1.2);
      cols.push(<rect key={k} x={bx + 1 + k} y={byy - 16 + off} width={1} height={7} fill={k > 7 ? c[2] : c[0]} />);
      if (k === 0 || k === 9) cols.push(<rect key={`e${k}`} x={bx + 1 + k} y={byy - 16 + off} width={1} height={7} fill={P.gold} opacity={0.0} />);
    }
    banner = (
      <g>
        <rect x={bx} y={byy - 18} width={1} height={20} fill="#3a2414" />
        <rect x={bx - 1} y={byy - 20} width={3} height={2} fill={P.gold} />
        {cols}
        <rect x={bx + 4} y={byy - 13 + Math.round(Math.sin(frame * 0.3 - 3) * 1.2)} width={3} height={1} fill={P.gold} />
      </g>
    );
  }

  return (
    <g>
      {dust}
      {nodes}
      {banner}
      {flyers}
    </g>
  );
};
