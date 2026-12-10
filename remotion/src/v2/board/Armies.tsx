import React from "react";
import { P } from "../../lib/palette";
import { kf, kfs, rand } from "../../lib/anim";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { drawBoat, drawCavalry, drawInfantry, drawShip, drawTank, STYLES } from "../sprites/units";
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
  const SIZE: Record<string, [number, number]> = { infantry: [11, 14], cavalry: [16, 15], tank: [18, 13], boat: [12, 18], ship: [34, 10] };
  const SPACE: Record<string, [number, number]> = { infantry: [9, 9], cavalry: [15, 12], tank: [22, 16], boat: [16, 22], ship: [44, 14] };
  const [sxp, syp] = a.spacing ?? SPACE[kind];
  const { x, y } = pos(a, frame);
  const prev = pos(a, frame - 3);
  const moving = Math.abs(prev.x - x) + Math.abs(prev.y - y) > 0.08;
  const attacking = a.attackFrom !== undefined && frame >= a.attackFrom && frame <= (a.attackTo ?? 1e9);
  const bend = a.bend ? kfs(frame, a.bend) : 0;
  const [sw, sh] = SIZE[kind];
  const chuting = a.chute !== undefined && frame < a.chute;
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
      const anim = Math.floor(fr / 3) % 2;
      const variant = style.era === "modern" ? (idx % 7 === 3 ? 1 : idx % 9 === 5 ? 2 : 0) : 0;
      const key = kind === "tank"
        ? `tank|${a.style}|${a.dir ?? 1}|${moving ? anim : 0}|${attacking ? Math.floor(fr / 2) % 3 : 9}`
        : kind === "boat"
          ? `boat|${a.style}|${moving ? anim : 0}|${a.openAt !== undefined && frame >= a.openAt ? 1 : 0}`
          : kind === "ship"
            ? `ship|${a.style}|${a.dir ?? 1}|${attacking ? fr % 14 : 99}`
            : cav
        ? `cav|${a.style}|${a.dir ?? 1}|${moving ? Math.floor(fr / 3) % 2 : 0}|${attacking ? (fr % 10 < 5 ? 1 : 0) : 0}|${idx % 3 === 0 ? "w" : ""}`
        : `inf|${a.style}|${a.facing}|${moving ? Math.floor(fr / 4) % 2 : 0}|${attacking ? (Math.floor(fr / 5) % 3 === 0 ? 1 : 0) : 0}|${variant}`;
      const pix = cached(key, () =>
        kind === "tank"
          ? drawTank({ style, frame: moving ? anim * 2 : 0, moving, firing: attacking, dir: a.dir ?? 1, dummy: a.style === "dummy" })
          : kind === "boat"
            ? drawBoat({ style, frame: moving ? anim * 6 : 0, moving, open: a.openAt !== undefined && frame >= a.openAt })
            : kind === "ship"
              ? drawShip({ style, frame: fr % 14, firing: attacking, dir: a.dir ?? 1 })
              : cav
          ? drawCavalry({ style, walking: moving, frame: moving ? (Math.floor(fr / 3) % 2) * 3 : 0, attacking, dir: a.dir ?? 1, white: idx % 3 === 0 })
          : drawInfantry({ style, variant, facing: a.facing, walking: moving, frame: moving ? (Math.floor(fr / 4) % 2) * 4 : 0, attacking: attacking && Math.floor(fr / 5) % 3 === 0 }),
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
      if (chuting) {
        // parachute descent: shadow on the ground, unit + canopy higher up, swaying
        const left = (a.chute as number) - frame;
        const hgt = Math.min(60, left * 0.9) + (rand(idx * 17) * 6);
        const sway = Math.round(Math.sin((frame + idx * 9) / 8) * 2);
        const cx = ux + sw / 2 + sway;
        const top = Math.round(uy - hgt);
        flyers.push(
          <g key={`c${idx}`}>
            <ellipse cx={ux + sw / 2} cy={uy + sh} rx={3 + hgt / 30} ry={1.2} fill="#000" opacity={0.25} />
            <line x1={cx - 6} y1={top - 6} x2={cx - 1} y2={top + 4} stroke="#c9ced6" strokeWidth={0.5} />
            <line x1={cx + 6} y1={top - 6} x2={cx + 1} y2={top + 4} stroke="#c9ced6" strokeWidth={0.5} />
            <ellipse cx={cx} cy={top - 7} rx={8} ry={4} fill={P.ink} />
            <ellipse cx={cx} cy={top - 7.5} rx={7} ry={3.2} fill="#f4ecd8" />
            <rect x={cx - 7} y={top - 6} width={14} height={1} fill="#c9bfa8" />
            <SpriteG pix={pix} x={ux + sway} y={top} />
          </g>,
        );
        continue;
      }
      let popScale = 1;
      if (a.pop !== undefined) {
        const pa = frame - a.pop - idx * 4;
        if (pa < 0) continue;
        popScale = pa >= 14 ? 1 + Math.sin(frame * 0.35 + idx) * 0.04 : pa < 8 ? 0.2 + (pa / 8) * 1.05 : 1.25 - ((pa - 8) / 6) * 0.25;
      }
      if (kind === "boat" || kind === "ship") {
        // wake / foam
        const bw = kind === "ship" ? 2 : 1;
        for (let q = 0; q < 4; q++) {
          const life = (frame + q * 4 + idx * 3) % 16;
          const wy = kind === "boat" ? uy - life * (moving ? 0.9 : 0.3) : uy + sh / 2;
          const wx = kind === "boat" ? ux + 2 + (q % 2) * (sw - 5) : ux - life * 0.8 + (a.dir === -1 ? sw + life * 1.6 : 0);
          nodes.push(<rect key={`w${idx}_${q}`} x={Math.round(wx)} y={Math.round(wy)} width={2 * bw} height={1} fill="#e6f2ff" opacity={0.7 * (1 - life / 16)} />);
        }
      }
      nodes.push(
        <g key={idx}>
          {kind === "boat" || kind === "ship" ? null : <rect x={ux + 2} y={uy + sh - 1} width={sw - 4} height={2} fill="#000" opacity={0.28} />}
          {popScale === 1 ? (
            <SpriteG pix={pix} x={ux} y={uy} />
          ) : (
            <g transform={`translate(${ux + sw / 2} ${uy + sh}) scale(${popScale.toFixed(3)}) translate(${-sw / 2} ${-sh})`}>
              <SpriteG pix={pix} x={0} y={0} />
            </g>
          )}
        </g>,
      );
      // dust behind marching rear row
      const rear = a.facing === "down" ? 0 : a.rows - 1;
      if (moving && r === rear && c % 2 === 0 && kind !== "boat" && kind !== "ship") {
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
