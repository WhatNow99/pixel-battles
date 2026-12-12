// The fight stage: side view, split world — ice-age tundra on the left (URZEIT), savanna on the right (HEUTE).
import React from "react";
import { Easing, interpolate } from "remotion";
import { kf, rand } from "../../lib/anim";
import { SpriteG } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { BEAST_H, BEAST_W, drawBeast, drawFrog } from "../sprites/beasts";
import { ArenaEpisode, BEAST_SCALE, FighterSpec, FrogKey, GROUND_Y, SH, SW } from "../types";
import { INK } from "../ui/Fx";
import { Debris, MotionFx, Props, SkyLife, Spectators, Strata, Weather } from "./StageDetail";
import { Auras, GiantPaws, Shockwaves, WinConfetti } from "../ui/FightFx";

const BW = BEAST_W * BEAST_SCALE;
const PAW_Y = 49; // paws touch the ground at this sprite row

const ease = Easing.inOut(Easing.quad);

/** Interpolate x/y/r over fighter keys: eased by default, linear where the target key says `lin`. */
export const fighterState = (fd: FighterSpec, frame: number) => {
  const ks = fd.keys;
  let i = ks.findIndex((k) => k.f > frame);
  if (i === -1) i = ks.length;
  const prev = ks[Math.max(0, i - 1)];
  const next = ks[Math.min(ks.length - 1, i)];
  let x = prev.x;
  let y = prev.y ?? 0;
  let r = prev.r ?? 0;
  let ghost = false;
  if (i > 0 && i < ks.length && next.f > prev.f) {
    const t = (frame - prev.f) / (next.f - prev.f);
    const e = next.lin ? t : ease(t);
    x = prev.x + (next.x - prev.x) * e;
    y = (prev.y ?? 0) + ((next.y ?? 0) - (prev.y ?? 0)) * e;
    r = (prev.r ?? 0) + ((next.r ?? 0) - (prev.r ?? 0)) * e;
    ghost = !!next.ghost;
  }
  const pose = i > 0 ? prev.pose : ks[0].pose;
  const since = i > 0 ? frame - prev.f : frame;
  return { x, y, r, pose, since, ghost };
};

/** Where a hit on fighter `side` lands (stage px). */
export const hitPoint = (ep: ArenaEpisode, side: 0 | 1, frame: number) => {
  const st = fighterState(ep.fighters[side], frame);
  return { x: st.x + BW * (side === 0 ? 0.74 : 0.26), y: GROUND_Y - 24 - st.y };
};

const isDamage = (h: { miss?: boolean; block?: boolean; text?: string }) => !h.miss && !h.block && !h.text?.includes("VERFEHLT");

const Fighter: React.FC<{ fd: FighterSpec; side: 0 | 1; frame: number; ep: ArenaEpisode }> = ({ fd, side, frame, ep }) => {
  const st = fighterState(fd, frame);
  const flip = side === 1;
  const draw = (fr: number, opacity: number, key: string, tint?: string) => {
    const s2 = fighterState(fd, fr);
    let x = s2.x;
    let lift = s2.y;
    let spin = s2.r * (flip ? -1 : 1);
    let lying = false;
    let pose = s2.pose;
    // fighting-stance sway so nobody ever stands frozen
    if (pose === "idle") x += Math.sin(fr * 0.16 + side * 2) * 1.6;
    if (fd.ko && fr >= fd.ko.f) {
      const p = Math.min(1, (fr - fd.ko.f) / 26);
      x += (flip ? 1 : -1) * fd.ko.dx * Easing.out(Easing.quad)(p);
      lift = Math.sin(p * Math.PI) * 46;
      spin = p < 1 ? Math.floor((fr - fd.ko.f) / 3) * 90 * (flip ? 1 : -1) : 0;
      lying = p >= 1;
      pose = "ko";
    }
    const hitFlash = !tint && ep.hits.some((h) => h.target === side && isDamage(h) && fr - h.f >= 0 && fr - h.f < 8 && (fr - h.f) % 4 < 2);
    const anim = Math.floor(fr / 2) % 16;
    const pix = cached(`beast|${fd.species}|${pose}|${anim}|${hitFlash ? 1 : 0}`, () => drawBeast({ species: fd.species, pose, frame: anim, flash: hitFlash }));
    const top = GROUND_Y - PAW_Y * BEAST_SCALE - lift;
    const sy = lying ? -1 : 1;
    const yOff = lying ? 4 : 0;
    const cx = x + BW / 2;
    const cy = top + (BEAST_H * BEAST_SCALE) / 2;
    return (
      <g key={key} opacity={opacity}>
        {!tint ? <ellipse cx={cx} cy={GROUND_Y + 1} rx={BW * 0.42 * Math.max(0.3, 1 - lift / 90)} ry={3} fill="#000" opacity={0.28} /> : null}
        <g transform={`translate(0 ${yOff}) rotate(${spin} ${cx} ${cy}) translate(${cx} ${cy}) scale(${flip ? -1 : 1} ${sy}) translate(${-BW / 2} ${(-BEAST_H * BEAST_SCALE) / 2})`}>
          <g filter={tint ? `url(#tint${side})` : undefined}>
            <SpriteG pix={pix} scale={BEAST_SCALE} />
          </g>
        </g>
        {lying && !tint ? <DizzyStars x={cx + (flip ? 8 : -8)} y={GROUND_Y - 22} frame={fr} /> : null}
      </g>
    );
  };
  const col = fd.color;
  return (
    <g>
      <defs>
        <filter id={`tint${side}`}>
          <feFlood floodColor={col} result="c" />
          <feComposite in="c" in2="SourceAlpha" operator="in" />
        </filter>
      </defs>
      {/* afterimages on dashes / leaps */}
      {st.ghost ? [9, 6, 3].map((d, k) => draw(frame - d, 0.18 + k * 0.12, `g${d}`, col)) : null}
      {draw(frame, 1, "main")}
    </g>
  );
};

const DizzyStars: React.FC<{ x: number; y: number; frame: number }> = ({ x, y, frame }) => (
  <g>
    {[0, 1, 2].map((i) => {
      const a = frame * 0.15 + (i * Math.PI * 2) / 3;
      const sx = Math.round(x + Math.cos(a) * 12);
      const sy = Math.round(y + Math.sin(a) * 4);
      return (
        <g key={i} transform={`translate(${sx} ${sy})`}>
          <rect x={-1} y={-3} width={2} height={6} fill="#f2e24e" />
          <rect x={-3} y={-1} width={6} height={2} fill="#f2e24e" />
          <rect x={0} y={0} width={1} height={1} fill="#fff" />
        </g>
      );
    })}
  </g>
);

const frogAt = (keys: FrogKey[], frame: number) => {
  const x = kf(frame, keys.map((k) => ({ f: k.f, v: k.x })));
  const y0 = kf(frame, keys.map((k) => ({ f: k.f, v: k.y })));
  let cur = keys[0];
  let next: FrogKey | undefined;
  for (let i = 0; i < keys.length; i++) {
    if (frame >= keys[i].f) {
      cur = keys[i];
      next = keys[i + 1];
    }
  }
  // jump arc on the segment leading INTO a key with `jump`
  let hop = 0;
  const seg = keys.findIndex((k, i) => i > 0 && frame >= keys[i - 1].f && frame < k.f);
  if (seg > 0 && keys[seg].jump) {
    const p = (frame - keys[seg - 1].f) / (keys[seg].f - keys[seg - 1].f);
    hop = Math.sin(p * Math.PI) * keys[seg].jump!;
  }
  void next;
  return { x, y: y0 - hop, pose: cur.pose ?? "idle", expr: cur.expr ?? "normal", scale: cur.scale ?? 1 };
};

export const StageFrog: React.FC<{ keys: FrogKey[]; frame: number; from: number; to: number }> = ({ keys, frame, from, to }) => {
  if (frame < from || frame > to) return null;
  const fr = frogAt(keys, frame);
  if (fr.x > SW + 10) return null;
  const pix = cached(`frog|${fr.pose}|${fr.expr}|${Math.floor(frame / 3) % 2}`, () => drawFrog({ pose: fr.pose, expr: fr.expr, frame: (Math.floor(frame / 3) % 2) * 3 }));
  return (
    <g>
      <ellipse cx={fr.x + 20 * fr.scale} cy={GROUND_Y + 1} rx={12 * fr.scale} ry={2} fill="#000" opacity={0.25} />
      <SpriteG pix={pix} x={Math.round(fr.x)} y={Math.round(fr.y)} scale={fr.scale} />
    </g>
  );
};

/** Split world backdrop. `t` scrolls clouds/spectators. */

/** Right half variant: rocky mountains, pine forest, a river with jumping salmon. */
const BergwaldBack: React.FC<{ frame: number }> = ({ frame }) => {
  const pine = (x: number, y: number, h: number, k: number, dark = false) => {
    const c1 = dark ? "#244a30" : "#2f5e3a";
    const c2 = dark ? "#2f5e3a" : "#3f7a46";
    const tiers = Math.max(3, Math.round(h / 5));
    return (
      <g key={k} transform={`translate(${x} ${y})`}>
        <rect x={-1} y={-3} width={2} height={4} fill="#4a3222" />
        {Array.from({ length: tiers }).map((_, t) => {
          const w = Math.round(((tiers - t) / tiers) * h * 0.55) + 2;
          const ty = -3 - t * (h / tiers);
          return (
            <g key={t}>
              <rect x={-w / 2} y={ty - 3} width={w} height={3} fill={c1} />
              <rect x={-w / 2 + 1} y={ty - 3} width={Math.max(1, w / 2 - 1)} height={1} fill={c2} />
            </g>
          );
        })}
        <rect x={-0.5} y={-3 - h - 2} width={1} height={3} fill={c1} />
      </g>
    );
  };
  return (
    <g mask="url(#rightMask)">
      {/* far rocky range with snow caps */}
      <polygon points="70,170 96,120 112,138 132,98 152,130 170,112 200,150 200,176 70,176" fill="#6f7f8c" />
      <polygon points="132,98 140,110 136,113 144,118 128,116 124,108" fill="#f2f6fa" />
      <polygon points="170,112 176,120 166,121" fill="#f2f6fa" />
      <polygon points="96,120 101,128 92,129" fill="#f2f6fa" />
      <polygon points="132,98 152,130 146,130 134,104" fill="#56656f" />
      {/* forested slopes */}
      <polygon points="70,178 100,150 128,160 160,144 200,156 200,180 70,180" fill="#3b6a3e" />
      {[[96, 160, 14], [106, 156, 16], [118, 162, 12], [150, 152, 18], [164, 150, 16], [178, 156, 14], [190, 154, 16]].map(
        ([x, y, h], k) => pine(x, y, h, k, true),
      )}
      {[[102, 178, 20], [124, 176, 16], [140, 180, 24], [172, 178, 20], [186, 180, 18]].map(([x, y, h], k) =>
        pine(x, y, h, 10 + k),
      )}
      {/* waterfall + river */}
      <rect x={158} y={128} width={3} height={22} fill="#cfe6f4" />
      {Array.from({ length: 4 }).map((_, k) => (
        <rect key={k} x={158 + (k % 2)} y={128 + ((frame * 1.2 + k * 6) % 22)} width={1} height={3} fill="#ffffff" />
      ))}
    </g>
  );
};

/** River with jumping salmon across the right ground strip (drawn over the ground). */
const BergwaldRiver: React.FC<{ frame: number }> = ({ frame }) => (
  <g mask="url(#rightMask)">
      <polygon points="96,184 150,176 200,178 200,186 92,188" fill="#5a9ac8" />
      <polygon points="104,185 150,178 200,180 200,181 150,179 108,186" fill="#9fd0ee" />
      {Array.from({ length: 6 }).map((_, k) => {
        const x = 100 + ((k * 19 + frame * 0.5) % 96);
        return <rect key={`w${k}`} x={Math.round(x)} y={182 + (k % 2) * 3} width={3} height={1} fill="#e6f4ff" opacity={0.8} />;
      })}
      {/* jumping salmon */}
      {[0, 1].map((k) => {
        const per = 46;
        const t = (frame + k * 23) % per;
        if (t > 18) return null;
        const p = t / 18;
        const x = 118 + k * 40 + p * 10;
        const y = 182 - Math.sin(p * Math.PI) * 12;
        const rot = -40 + p * 80;
        return (
          <g key={`s${k}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`}>
            <rect x={-3} y={-1} width={6} height={2} fill="#d8665a" />
            <rect x={-2} y={-1} width={4} height={1} fill="#f0a08a" />
            <rect x={3} y={-1} width={1} height={1} fill="#1b1b24" />
            <rect x={-5} y={-2} width={2} height={1} fill="#b04a42" />
            <rect x={-5} y={1} width={2} height={1} fill="#b04a42" />
          </g>
        );
      })}
  </g>
);

export const Backdrop: React.FC<{ frame: number; v?: "savanne" | "bergwald" }> = ({ frame, v = "savanne" }) => {
  const wald = v === "bergwald";
  const mid = SW / 2;
  const cloud = (x0: number, y: number, w: number, speed: number, i: number) => {
    const x = ((x0 + frame * speed) % (SW + 60)) - 30;
    return (
      <g key={i} transform={`translate(${Math.round(x)} ${y})`}>
        <rect x={0} y={2} width={w} height={4} fill="#ffffff" />
        <rect x={3} y={0} width={w - 8} height={3} fill="#ffffff" />
        <rect x={2} y={5} width={w - 3} height={2} fill="#dfe8f2" />
      </g>
    );
  };
  return (
    <g>
      {/* sky: cold blue-white left, warm right, blended in the middle */}
      <defs>
        <linearGradient id="skyL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f8fc4" />
          <stop offset="1" stopColor="#d8e6f4" />
        </linearGradient>
        <linearGradient id="skyR" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={wald ? "#5f9ad0" : "#e8885a"} />
          <stop offset="1" stopColor={wald ? "#dcefd8" : "#f8d48a"} />
        </linearGradient>
        <linearGradient id="blend" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="rightMask">
          <rect x={mid - 20} y={0} width={40} height={SH} fill="url(#blend)" />
          <rect x={mid + 20} y={0} width={SW} height={SH} fill="#fff" />
        </mask>
      </defs>
      {/* sky banding gives the 8-bit look over the gradient */}
      <rect x={-20} y={-20} width={SW + 40} height={GROUND_Y + 20} fill="url(#skyL)" />
      <g mask="url(#rightMask)">
        <rect x={-20} y={-20} width={SW + 40} height={GROUND_Y + 20} fill="url(#skyR)" />
        <circle cx={150} cy={wald ? 66 : 96} r={wald ? 10 : 14} fill="#fff1b8" />
        <circle cx={150} cy={wald ? 66 : 96} r={wald ? 14 : 18} fill="#fff1b8" opacity={0.3} />
      </g>
      {Array.from({ length: 6 }).map((_, i) => (
        <rect key={i} x={-20} y={60 + i * 14} width={SW + 40} height={1} fill="#ffffff" opacity={0.12} />
      ))}
      {[cloud(10, 62, 22, 0.08, 1), cloud(90, 78, 16, 0.12, 2), cloud(150, 54, 26, 0.06, 3)]}

      {/* LEFT: snowy mountains + glacier */}
      <polygon points={`-20,170 8,118 22,132 40,104 62,140 84,124 100,170`} fill="#7f8fae" />
      <polygon points={`40,104 48,114 44,118 52,122 40,122 34,116`} fill="#ffffff" />
      <polygon points={`8,118 14,126 4,128`} fill="#ffffff" />
      <polygon points={`84,124 90,132 80,132`} fill="#ffffff" />
      <polygon points={`-20,176 30,160 70,168 96,176`} fill="#c8daf0" />
      {wald ? <BergwaldBack frame={frame} /> : (
        <>
      {/* RIGHT: savanna hills + acacia */}
      <g mask="url(#rightMask)">
        <polygon points={`70,176 110,160 140,166 200,152 200,180 70,180`} fill="#c9a24e" />
        <g transform="translate(150 132)">
          <rect x={-1} y={8} width={3} height={32} fill="#5a3a1e" />
          <line x1={0} y1={14} x2={-8} y2={6} stroke="#5a3a1e" strokeWidth={2} />
          <line x1={1} y1={12} x2={9} y2={5} stroke="#5a3a1e" strokeWidth={2} />
          <rect x={-22} y={0} width={46} height={5} fill="#4f7a2e" />
          <rect x={-18} y={-3} width={38} height={4} fill="#5f8f3a" />
          <rect x={-20} y={5} width={42} height={2} fill="#3a5a22" />
        </g>
      </g>
        </>
      )}
      {/* time rift in the middle — subtle glow column */}
      {Array.from({ length: 10 }).map((_, i) => {
        const yy = 100 + i * 9 + ((frame * 0.6 + i * 7) % 9);
        return <rect key={i} x={mid - 1 + Math.round(Math.sin(frame * 0.2 + i) * 2)} y={Math.round(yy)} width={2} height={3} fill="#c4a3ff" opacity={0.5} />;
      })}

      {/* ground: frozen steppe left, dry grass right */}
      <rect x={-20} y={178} width={SW + 40} height={SH} fill="#8a9a8a" />
      <g mask="url(#rightMask)">
        <rect x={-20} y={178} width={SW + 40} height={SH} fill={wald ? "#5f7a3e" : "#b8924a"} />
      </g>
      <rect x={-20} y={178} width={SW + 40} height={2} fill="#ffffff" opacity={0.35} />
      {wald && <BergwaldRiver frame={frame} />}
      {/* arena floor (where the fight happens) */}
      <rect x={-20} y={GROUND_Y - 6} width={SW + 40} height={SH} fill="#7a6a52" />
      <rect x={-20} y={GROUND_Y - 6} width={SW + 40} height={2} fill="#9c8a6a" />
      {Array.from({ length: 70 }).map((_, i) => {
        const x = Math.floor(rand(i + 3) * SW);
        const y = GROUND_Y - 3 + Math.floor(rand(i + 77) * 30);
        const left = x < mid;
        return <rect key={i} x={x} y={y} width={2} height={1} fill={left ? (i % 3 ? "#e8eef6" : "#5f5446") : i % 3 ? (wald ? "#7c9a4a" : "#c9a24e") : "#5f5446"} />;
      })}
    </g>
  );
};

export const StageScene: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    <Backdrop frame={frame} v={ep.stage} />
    <Strata />
    <SkyLife frame={frame} v={ep.stage} />
    <Spectators frame={frame} v={ep.stage} />
    <Weather frame={frame} v={ep.stage} />
    <MotionFx ep={ep} frame={frame} />
    <Auras ep={ep} frame={frame} />
    <StageFrog keys={ep.frog} frame={frame} from={ep.fight.from} to={ep.fight.to} />
    <Fighter fd={ep.fighters[1]} side={1} frame={frame} ep={ep} />
    <Fighter fd={ep.fighters[0]} side={0} frame={frame} ep={ep} />
    <Props frame={frame} v={ep.stage} />
    <Shockwaves ep={ep} frame={frame} />
    <GiantPaws ep={ep} frame={frame} />
    <Debris ep={ep} frame={frame} />
    <WinConfetti ep={ep} frame={frame} />
    {/* hit sparks */}
    {ep.hits.map((h, i) => {
      const a = frame - h.f;
      if (a < 0 || a > 7 || h.miss || h.text?.includes("VERFEHLT")) return null;
      const blue = h.block;
      const pt = hitPoint(ep, h.target, h.f);
      const r = (h.big ? 15 : 9) * (a < 2 ? 0.6 + a * 0.3 : 1.2 - a * 0.05);
      const pts = (rr: number) =>
        Array.from({ length: 16 })
          .map((_, k) => {
            const ang = (k / 16) * Math.PI * 2 + a * 0.2;
            const q = k % 2 ? rr * 0.42 : rr;
            return `${(pt.x + Math.cos(ang) * q).toFixed(1)},${(pt.y + Math.sin(ang) * q).toFixed(1)}`;
          })
          .join(" ");
      return (
        <g key={i} opacity={a > 5 ? 0.5 : 1}>
          <polygon points={pts(r + 1.5)} fill={INK} />
          <polygon points={pts(r)} fill="#ffffff" />
          <polygon points={pts(r * 0.6)} fill={blue ? "#5ab8ff" : "#f2c14e"} />
        </g>
      );
    })}
    {/* dust puffs on misses */}
    {ep.hits
      .filter((h) => h.miss || h.text?.includes("VERFEHLT"))
      .map((h, i) => {
        const a = frame - h.f;
        if (a < 0 || a > 14) return null;
        const pt = hitPoint(ep, h.target, h.f);
        return [0, 1, 2, 3].map((k) => (
          <rect key={`${i}_${k}`} x={Math.round(pt.x - 8 + k * 5 + a * (k - 1.5))} y={Math.round(GROUND_Y - 3 - a * 0.6)} width={3} height={3} fill="#e8dcc0" opacity={interpolate(a, [0, 14], [0.9, 0])} />
        ));
      })}
  </g>
);
