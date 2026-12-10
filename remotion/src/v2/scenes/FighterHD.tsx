// Skeleton-animated, high-detail duel fighter (modern era) + its effects:
// smooth pose blending, anticipation before attacks, running legs, breathing, knockback dust,
// speed lines, sweat drops, flying helmet on K.O.
import React from "react";
import { P } from "../../lib/palette";
import { kf, rand } from "../../lib/anim";
import { SpriteG } from "../pixel/Sprite";
import { cached } from "../sprites/cache";
import { blendJoints, drawLooseHelmet, drawSoldierHD, Face, Joints, POSES, withRun } from "../sprites/soldierHD";
import { STYLES } from "../sprites/units";
import { DuelFighter } from "../types";

const ease = (t: number) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 2;
const poseJ = (p: string): Joints => POSES[(p === "ko" ? "hit" : p) as keyof typeof POSES] ?? POSES.idle;

export const hdState = (fd: DuelFighter, l: number) => {
  let i = 0;
  fd.keys.forEach((k, idx) => {
    if (l >= k.f) i = idx;
  });
  const cur = fd.keys[i];
  const prev = fd.keys[Math.max(0, i - 1)];
  const gap = Math.max(1, cur.f - prev.f);
  const tIn = i === 0 ? 1 : ease((l - cur.f) / Math.min(cur.pose === "attack" ? 2 : 4, gap));
  let j = blendJoints(poseJ(prev.pose), poseJ(cur.pose), tIn);
  let face: Face = cur.pose === "attack" ? "shout" : cur.pose === "hit" ? "ouch" : cur.pose === "block" ? "grit" : "calm";
  // anticipation: lean back and pull the rifle in during the 6 frames before an attack
  const next = fd.keys[i + 1];
  if (next && next.pose === "attack" && next.f - l <= 6 && cur.pose !== "attack") {
    j = blendJoints(j, POSES.windup, ease((6 - (next.f - l)) / 6));
    face = "grit";
  }
  const xs = fd.keys.map((k) => ({ f: k.f, v: k.x }));
  const x = kf(l, xs);
  const vel = (kf(l + 1, xs) - kf(l - 1, xs)) / 2;
  const running = Math.abs(vel) > 0.12 && cur.pose === "idle";
  if (running) j = withRun(j, l * 0.7, Math.min(1, Math.abs(vel) / 0.6));
  else if (cur.pose === "idle") {
    // breathing / ready stance bob
    const b = Math.sin(l * 0.22) * 0.8;
    j = { ...j, neck: [j.neck[0], j.neck[1] + b], head: [j.head[0], j.head[1] + b], hB: [j.hB[0], j.hB[1] + b * 0.6], eF: [j.eF[0], j.eF[1] + b * 0.6] };
  }
  return { x, j, face, pose: cur.pose, since: l - cur.f, running };
};

const q = (v: number) => Math.round(v * 2) / 2;
const jKey = (j: Joints) =>
  [j.hip, j.neck, j.head, j.kB, j.fB, j.kF, j.fF, j.eB, j.hB, j.eF].map((v) => `${q(v[0])},${q(v[1])}`).join(";") + `;${j.gunA.toFixed(2)}`;

export const FighterHD: React.FC<{ fd: DuelFighter; side: "L" | "R"; local: number; ground: number }> = ({ fd, side, local, ground }) => {
  const style = STYLES[fd.style];
  const st = hdState(fd, local);
  const dir = side === "L" ? 1 : -1;
  const flashOn = st.pose === "hit" && st.since < 6 && local % 4 < 2;
  const flying = fd.flyAt !== undefined && local >= fd.flyAt;
  const para = fd.name.toUpperCase().includes("FALLSCHIRM");
  const pix = cached(`hd|${fd.style}|${dir}|${st.face}|${flashOn ? 1 : 0}|${flying ? 1 : 0}|${para ? 1 : 0}|${jKey(st.j)}`, () =>
    drawSoldierHD({ style, j: st.j, face: st.face, flash: flashOn, dir, noHelmet: flying, para }),
  );
  let x = st.x;
  let y = ground - 43;
  let rot = 0;
  const out: React.ReactNode[] = [];
  // ground shadow
  out.push(<ellipse key="sh" cx={st.x + 26} cy={ground + 1} rx={flying ? 8 : 15} ry={2} fill="#000" opacity={0.32} />);
  // footstep dust while running, knockback dust when hit
  for (let k = 0; k < 4; k++) {
    const born = local - ((local + k * 5) % 20);
    const age = local - born;
    const ex = kf(born, fd.keys.map((kk) => ({ f: kk.f, v: kk.x })));
    const ran = hdState(fd, born).running;
    if (!ran) continue;
    out.push(<rect key={`fd${k}`} x={Math.round(ex + 26 - dir * 8 - dir * age * 0.4)} y={Math.round(ground - 2 - age * 0.25)} width={3 + age / 6} height={2} fill="#e8dcc0" opacity={0.6 * (1 - age / 20)} />);
  }
  if (st.pose === "hit" && st.since < 10) {
    for (let k = 0; k < 5; k++) {
      const a = st.since;
      out.push(
        <rect key={`kd${k}`} x={Math.round(st.x + 26 - dir * 4 - dir * (a * (0.8 + k * 0.3)))} y={Math.round(ground - 1 - a * 0.4 * (k % 3))} width={2 + (k % 2)} height={2} fill="#e8dcc0" opacity={0.75 * (1 - a / 10)} />,
      );
    }
    // sweat drops flying off the head
    const hx = st.x + (dir === 1 ? st.j.head[0] : 104 - st.j.head[0]) / 2;
    const hy = y + st.j.head[1] / 2;
    for (let k = 0; k < 3; k++) {
      const a = st.since;
      const vx = (-dir) * (1 + k * 0.6);
      const dx = vx * a;
      const dy = -3 + a * a * 0.12 - k;
      out.push(<rect key={`sw${k}`} x={Math.round(hx + dx)} y={Math.round(hy + dy - 4)} width={1} height={2} fill="#bfe6ff" opacity={1 - a / 10} />);
    }
  }
  // speed lines behind a thrust
  if (st.pose === "attack" && st.since < 6) {
    for (let k = 0; k < 4; k++) {
      const ly = y + 18 + k * 5 + (k % 2);
      const len = 10 + (k % 2) * 6 - st.since;
      const lx = dir === 1 ? st.x + 6 - len - k * 2 : st.x + 46 + k * 2;
      out.push(<rect key={`sl${k}`} x={Math.round(lx)} y={Math.round(ly)} width={Math.max(1, len)} height={1} fill="#ffffff" opacity={0.7 * (1 - st.since / 6)} />);
    }
  }
  if (flying) {
    const a = local - (fd.flyAt as number);
    const p = a / 22;
    x += -dir * p * 110;
    y -= Math.sin(Math.min(p, 1) * Math.PI) * 55 - Math.max(0, p - 1) * 40;
    rot = -dir * a * 24;
    // helmet pops off and spins away on its own arc
    const hp = a / 26;
    const hxs = st.x + 26 - dir * hp * 55;
    const hys = ground - 40 - Math.sin(Math.min(hp, 1) * Math.PI) * 75 + Math.max(0, hp - 1) * 60;
    const helm = cached(`loose|${fd.style}`, () => drawLooseHelmet(style));
    out.push(
      <g key="helm" transform={`translate(${Math.round(hxs)} ${Math.round(hys)}) rotate(${Math.round(a * 30)})`}>
        <SpriteG pix={helm} x={-7} y={-5} scale={0.5} />
      </g>,
    );
    // burst of dust at take-off
    if (a < 10)
      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI + Math.PI;
        out.push(<rect key={`tb${k}`} x={Math.round(st.x + 26 + Math.cos(ang) * a * 2)} y={Math.round(ground + Math.sin(ang) * a * 1.2)} width={3} height={2} fill="#e8dcc0" opacity={1 - a / 10} />);
      }
  }
  out.push(
    <g key="body" transform={`translate(${Math.round(x + 26)} ${Math.round(y + 22)}) rotate(${rot})`}>
      <SpriteG pix={pix} x={-26} y={-22} scale={0.5} />
    </g>,
  );
  return <g>{out}</g>;
};

/** Hit stars made of many small parts: white core, gold ring, flying shards. */
export const ImpactFX: React.FC<{ x: number; y: number; a: number; big?: boolean; seed: number }> = ({ x, y, a, big, seed }) => {
  if (a < 0 || a > 9) return null;
  const out: React.ReactNode[] = [];
  for (let k = 0; k < (big ? 10 : 6); k++) {
    const ang = rand(seed + k) * Math.PI * 2;
    const sp = (big ? 2.6 : 1.8) * (0.6 + rand(seed + k * 3));
    out.push(<rect key={k} x={Math.round(x + Math.cos(ang) * sp * a)} y={Math.round(y + Math.sin(ang) * sp * a + a * a * 0.05)} width={a < 4 ? 2 : 1} height={a < 4 ? 2 : 1} fill={k % 2 ? P.gold : P.white} opacity={1 - a / 9} />);
  }
  // ring
  if (a < 6) out.push(<circle key="ring" cx={x} cy={y} r={3 + a * (big ? 3 : 2)} fill="none" stroke={P.white} strokeWidth={1} opacity={0.8 - a / 7} />);
  return <g>{out}</g>;
};
