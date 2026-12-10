import React from "react";
import { P } from "../lib/palette";
import { kf, rand } from "../lib/anim";
import { Army as ArmyT } from "../episodes/types";

const SP = 4; // spacing between soldiers in board px

export const armyPos = (a: ArmyT, frame: number) => ({
  x: kf(frame, a.path.map((p) => ({ f: p.f, v: p.x }))),
  y: kf(frame, a.path.map((p) => ({ f: p.f, v: p.y }))),
});

/** First choreography frame at which `seed` (0..1) is below the loss curve = the soldier's death frame. */
const deathFrame = (losses: { f: number; v: number }[], seed: number): number => {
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

const FLY = 16; // frames a launched soldier is airborne

export const armyAlive = (a: ArmyT, frame: number) => 1 - (a.losses ? kf(frame, a.losses) : 0);

/** A block of tiny pixel soldiers that marches along a keyframed path, can bend, and loses men. */
export const Army: React.FC<{ a: ArmyT; frame: number }> = ({ a, frame }) => {
  if (a.from !== undefined && frame < a.from) return null;
  if (a.to !== undefined && frame > a.to) return null;

  const { x, y } = armyPos(a, frame);
  const prev = armyPos(a, frame - 2);
  const moving = Math.abs(prev.x - x) + Math.abs(prev.y - y) > 0.05;
  const bend = a.bend ? kf(frame, a.bend) : 0;
  const [main, light, dark] = P[a.faction];
  const cav = a.kind === "cavalry";
  const ship = a.kind === "ship";
  const facing = a.facing ?? -1;

  const w = (a.cols - 1) * SP;
  const h = (a.rows - 1) * SP;
  const mid = (a.cols - 1) / 2;
  const soldiers: React.ReactNode[] = [];

  for (let r = 0; r < a.rows; r++) {
    for (let c = 0; c < a.cols; c++) {
      const idx = r * a.cols + c;
      const seed = rand(idx * 7 + a.id.length * 13 + a.id.charCodeAt(0));
      const tDeath = a.losses ? deathFrame(a.losses, seed) : Infinity;
      const age = frame - tDeath;
      const flyer = rand(idx * 11 + 5) < (a.flyChance ?? 0.45);
      if (age >= (flyer ? FLY + 4 : 6)) continue;

      const t = mid === 0 ? 0 : (c - mid) / mid;
      const by = -bend * (1 - t * t);
      const jitterX = Math.round((rand(idx + 3) - 0.5) * 1.5);
      const step = moving && age < 0 ? (Math.floor(frame / 4 + idx) % 2) : 0;
      let sx = Math.round(x - w / 2 + c * SP + jitterX);
      let sy = Math.round(y - h / 2 + r * SP + by - step);

      if (age >= 0 && flyer) {
        // launched away from the block center, arcs "up" toward the camera, tumbles, lands, blinks out
        const p = Math.min(1, age / FLY);
        const ang = Math.atan2(sy - y + 0.01, sx - x + 0.01) + (rand(idx * 3 + 1) - 0.5) * 1.6;
        const dist = 14 + rand(idx * 5 + 2) * 18;
        const gx = Math.round(sx + Math.cos(ang) * dist * p);
        const gy = Math.round(sy + Math.sin(ang) * dist * p);
        const hgt = Math.sin(Math.PI * p) * (10 + rand(idx) * 8);
        const sz = Math.max(3, Math.round(3 + Math.sin(Math.PI * p) * 3));
        const spin = Math.floor(age / 2) % 4;
        const fy = Math.round(gy - hgt);
        if (age < FLY) {
          soldiers.push(
            <g key={idx}>
              <rect x={gx} y={gy + 2} width={3} height={1} fill={P.ink} opacity={0.45} />
              {age < 3 ? <rect x={sx - 2} y={sy - 2} width={7} height={7} fill={P.white} opacity={0.9} /> : null}
              <rect x={gx - (sz - 3) / 2} y={fy} width={sz} height={sz} fill={main} />
              <rect
                x={gx - (sz - 3) / 2 + (spin === 1 || spin === 2 ? sz - 1 : 0)}
                y={fy + (spin >= 2 ? sz - 1 : 0)}
                width={1}
                height={1}
                fill={P.skin}
              />
            </g>,
          );
        } else if (Math.floor(age / 2) % 2 === 0) {
          soldiers.push(<rect key={idx} x={gx} y={gy} width={3} height={2} fill={dark} />);
        }
        continue;
      }
      if (age >= 0) {
        // blink out, retro style
        if (Math.floor(age / 2) % 2 === 0) soldiers.push(<rect key={idx} x={sx} y={sy} width={3} height={3} fill={P.white} />);
        continue;
      }

      if (ship) {
        soldiers.push(
          <g key={idx}>
            <rect x={sx - 1} y={sy} width={5} height={3} fill={P.woodDark} />
            <rect x={sx} y={sy - 2} width={3} height={2} fill={light} />
          </g>,
        );
      } else if (cav) {
        soldiers.push(
          <g key={idx}>
            <rect x={sx - 1} y={sy + 1} width={5} height={2} fill={P.woodLight} />
            <rect x={sx} y={sy} width={3} height={2} fill={main} />
            <rect x={sx + 1} y={facing < 0 ? sy - 1 : sy + 2} width={1} height={1} fill={P.skin} />
          </g>,
        );
      } else {
        soldiers.push(
          <g key={idx}>
            <rect x={sx} y={sy} width={3} height={3} fill={main} />
            <rect x={sx} y={sy} width={1} height={1} fill={light} />
            <rect x={sx + 1} y={facing < 0 ? sy : sy + 2} width={1} height={1} fill={P.skin} />
            <rect x={sx} y={sy + 3} width={3} height={1} fill={dark} opacity={0.6} />
          </g>,
        );
      }
    }
  }

  return (
    <g>
      {soldiers}
      {a.label ? (
        <g>
          <rect x={Math.round(x - a.label.length * 2.4 - 2)} y={Math.round(y - h / 2 - bend - 13)} width={Math.round(a.label.length * 4.8 + 4)} height={8} fill={P.ink} opacity={0.8} />
          <text x={Math.round(x)} y={Math.round(y - h / 2 - bend - 7)} textAnchor="middle" fontFamily="Silkscreen" fontSize={6} fill={light}>
            {a.label}
          </text>
        </g>
      ) : null}
    </g>
  );
};
