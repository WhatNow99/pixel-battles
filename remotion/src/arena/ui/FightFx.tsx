// Fighting-game polish: super-move cut-in, combo counter, charge aura, camera.
import React from "react";
import { Easing, interpolate } from "remotion";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { beastPortrait } from "../sprites/beasts";
import { BEAR_LOOKS } from "../sprites/bears";
import { Pix } from "../../v2/pixel/canvas";
import { SpriteG } from "../../v2/pixel/Sprite";
import { ArenaEpisode, BEAST_SCALE, GROUND_Y, SW } from "../types";
import { BEAST_W } from "../sprites/beasts";
import { fighterState } from "../scenes/Stage";
import { GOLD, INK, outline } from "./Fx";

/** Stage camera as an SVG transform (zoom around a focus point, clamped to the stage). */
export const cameraTransform = (ep: ArenaEpisode, frame: number) => {
  const cam = ep.camera;
  if (!cam || cam.length === 0) return "";
  const z = kf(frame, cam.map((c) => ({ f: c.f, v: c.zoom })));
  const x = kf(frame, cam.map((c) => ({ f: c.f, v: c.x })));
  const y = kf(frame, cam.map((c) => ({ f: c.f, v: c.y })));
  return `translate(${x} ${y}) scale(${z}) translate(${-x} ${-y})`;
};

/** Dims the screen and slides a big attacker portrait + move name across (classic super flash). */
export const SuperCutIn: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const s = (ep.supers ?? []).find((s) => frame >= s.f && frame < s.f + s.dur);
  if (!s) return null;
  const a = frame - s.f;
  const fd = ep.fighters[s.side];
  const dim = interpolate(a, [0, 3, s.dur - 4, s.dur], [0, 0.72, 0.72, 0], { extrapolateRight: "clamp" });
  const left = s.side === 0;
  const slide = interpolate(a, [0, 6, s.dur - 5, s.dur], [left ? -1100 : 1100, 0, 0, left ? 1100 : -1100], { easing: Easing.out(Easing.cubic) });
  const por = cached(`super|${fd.species}`, () => beastPortrait(fd.species, "roar", 0, false));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, background: "#000", opacity: dim }} />
      {/* speed-line band */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 540, height: 380, transform: `translateX(${slide}px)`, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: fd.color, borderTop: `10px solid ${GOLD}`, borderBottom: `10px solid ${GOLD}` }} />
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: ((i * 173 + a * 60) % 1300) - 200, top: 20 + i * 25, width: 220, height: 6, background: "#fff", opacity: 0.35 }} />
        ))}
        <div style={{ position: "absolute", [left ? "left" : "right"]: 70, top: 30, transform: left ? undefined : "scaleX(-1)", border: `8px solid ${INK}`, background: "#ffffff22" }}>
          <Sprite pix={por} px={9.4} />
        </div>
        <div style={{ position: "absolute", [left ? "right" : "left"]: 90, top: 70, width: 520, textAlign: left ? "right" : "left" }}>
          <div style={{ fontFamily: FONT_SMALL, fontSize: 34, color: GOLD, textShadow: outline(3, 3) }}>SPEZIAL-ATTACKE</div>
          <div style={{ fontFamily: FONT_TITLE, fontSize: 54, lineHeight: 1.25, color: "#fff", textShadow: outline(6, 7), marginTop: 18 }}>{s.name}</div>
        </div>
      </div>
    </div>
  );
};

/** "N HITS" counter on the attacker's side while a combo is running. */
export const ComboCounter: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const last = [...ep.hits].reverse().find((h) => h.combo && h.combo >= 2 && frame >= h.f && frame - h.f < 40);
  if (!last) return null;
  const a = frame - last.f;
  const attacker = last.target === 0 ? 1 : 0;
  const pop = interpolate(a, [0, 3, 6], [1.6, 0.9, 1], { extrapolateRight: "clamp" });
  const out = interpolate(a, [30, 40], [1, 0], { extrapolateLeft: "clamp" });
  return (
    <div style={{ position: "absolute", top: 440, [attacker === 0 ? "left" : "right"]: 90, textAlign: attacker === 0 ? "left" : "right", opacity: out, transform: `scale(${pop})`, transformOrigin: attacker === 0 ? "0 50%" : "100% 50%" }}>
      <div style={{ fontFamily: FONT_TITLE, fontSize: 110, color: GOLD, textShadow: outline(8, 10), lineHeight: 1 }}>{last.combo}</div>
      <div style={{ fontFamily: FONT_TITLE, fontSize: 40, color: "#fff", textShadow: outline(5, 5), marginTop: 8 }}>HITS!</div>
    </div>
  );
};

/** Pixel flames rising around a charging fighter (stage px, inside the stage SVG). */
export const Auras: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    {(ep.auras ?? []).map((au, i) => {
      if (frame < au.from || frame > au.to) return null;
      const st = fighterState(ep.fighters[au.side], frame);
      const BW = BEAST_W * BEAST_SCALE;
      const cx = st.x + BW / 2;
      const base = GROUND_Y - st.y;
      const fade = interpolate(frame, [au.from, au.from + 6, au.to - 6, au.to], [0, 1, 1, 0]);
      return (
        <g key={i} opacity={fade}>
          <ellipse cx={cx} cy={base - 20} rx={BW * 0.62} ry={28} fill={au.color} opacity={0.18 + 0.08 * Math.sin(frame * 0.8)} />
          {Array.from({ length: 22 }).map((_, k) => {
            const ph = (frame * 1.6 + k * 9) % 34;
            const x = cx + (rand(k + i * 40) - 0.5) * BW * 1.05;
            const y = base - ph * 1.4;
            return <rect key={k} x={Math.round(x)} y={Math.round(y)} width={k % 3 ? 2 : 3} height={k % 3 ? 3 : 4} fill={k % 2 ? au.color : "#ffffff"} opacity={1 - ph / 34} />;
          })}
        </g>
      );
    })}
  </g>
);

const FUR: Record<string, [string, string, string]> = {
  smilodon: ["#c79a63", "#8c6a40", "#e6c48e"],
  lion: ["#dca64c", "#a8742c", "#f2cc7c"],
  cavebear: [BEAR_LOOKS.cavebear.fur, BEAR_LOOKS.cavebear.furS, BEAR_LOOKS.cavebear.furL],
  grizzly: [BEAR_LOOKS.grizzly.fur, BEAR_LOOKS.grizzly.furS, BEAR_LOOKS.grizzly.furL],
};

/** Huge paw seen from below: furry back, dark pad, four toe beans, long claws (40 x 44). */
const drawGiantPaw = (species: string): Pix => {
  const [c, s, l] = FUR[species] ?? FUR.grizzly;
  const p = new Pix(40, 44);
  p.rect(13, 0, 14, 16, c); // wrist
  p.rect(13, 0, 3, 16, l);
  p.rect(24, 0, 3, 16, s);
  p.ellipse(20, 24, 15, 12, { c, s, l });
  p.ellipse(20, 27, 8, 6, { c: "#3a2a2a", s: "#26181a", l: "#5a4444" }); // pad
  const toes: [number, number][] = [[7, 18], [14, 13], [26, 13], [33, 18]];
  for (const [tx, ty] of toes) {
    p.ellipse(tx, ty + 14, 3.6, 3.2, { c: "#3a2a2a", l: "#5a4444" });
    // claws
    for (let k = 0; k < 6; k++) {
      p.set(tx + (tx < 20 ? -k * 0.3 : k * 0.3), ty + 18 + k, "#f4ecd8");
      if (k < 3) p.set(tx + 1 + (tx < 20 ? -k * 0.3 : k * 0.3), ty + 18 + k, "#fff8e6");
    }
  }
  for (let k = 0; k < 18; k++) p.set(8 + ((k * 7) % 25), 16 + ((k * 5) % 10), s); // fur strokes
  p.outline("#1b1b24");
  return p;
};

/** Giant paw crashing down on the opponent, with speed lines and claw slashes at impact. */
export const GiantPaws: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    {(ep.paws ?? []).map((gp, i) => {
      const a = frame - gp.f;
      if (a < 0 || a > gp.dur) return null;
      const target = gp.side === 0 ? 1 : 0;
      const st = fighterState(ep.fighters[target], gp.f + gp.dur * 0.55);
      const BW = BEAST_W * BEAST_SCALE;
      const tx = st.x + BW / 2;
      const impact = gp.dur * 0.55;
      const S = 1.7;
      const pw = 40 * S;
      const ph = 44 * S;
      const yDown = a < impact ? interpolate(a, [0, impact], [-ph - 40, GROUND_Y - ph + 6], { easing: Easing.in(Easing.cubic) }) : GROUND_Y - ph + 6 + Math.min(4, (a - impact) * 1.5);
      const fade = interpolate(a, [gp.dur - 6, gp.dur], [1, 0], { extrapolateLeft: "clamp" });
      const pix = cached(`giantpaw|${ep.fighters[gp.side].species}`, () => drawGiantPaw(ep.fighters[gp.side].species));
      return (
        <g key={i} opacity={fade}>
          {/* warning shadow grows on the ground */}
          <ellipse cx={tx} cy={GROUND_Y + 1} rx={Math.min(1, a / impact) * pw * 0.5} ry={4} fill="#000" opacity={0.35} />
          {a < impact
            ? Array.from({ length: 6 }).map((_, k) => (
                <rect key={k} x={Math.round(tx - pw / 2 + 6 + k * (pw / 6))} y={Math.round(yDown - 40 - (k % 2) * 12)} width={1} height={30} fill="#ffffff" opacity={0.7} />
              ))
            : null}
          <SpriteG pix={pix} x={Math.round(tx - pw / 2)} y={Math.round(yDown)} scale={S} />
          {/* claw slashes on impact */}
          {a >= impact && a < impact + 8
            ? [0, 1, 2].map((k) => (
                <line key={k} x1={tx - 30 + k * 12} y1={GROUND_Y - 60} x2={tx - 12 + k * 12} y2={GROUND_Y - 6} stroke="#ffffff" strokeWidth={3 - (a - impact) * 0.3} opacity={1 - (a - impact) / 8} />
              ))
            : null}
        </g>
      );
    })}
  </g>
);

/** Expanding ground ring + flying rocks (stomps). */
export const Shockwaves: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => (
  <g>
    {(ep.shockwaves ?? []).map((sw, i) => {
      const a = frame - sw.f;
      if (a < 0 || a > 20) return null;
      const r = 8 + a * 6;
      return (
        <g key={i} opacity={1 - a / 20}>
          <ellipse cx={sw.x} cy={GROUND_Y} rx={r} ry={r * 0.18} fill="none" stroke="#fff6d0" strokeWidth={2} />
          <ellipse cx={sw.x} cy={GROUND_Y} rx={r * 0.7} ry={r * 0.12} fill="none" stroke="#e8dcc0" strokeWidth={1} />
          {Array.from({ length: 10 }).map((_, k) => {
            const dir = k % 2 ? 1 : -1;
            const sp = 0.8 + rand(i * 9 + k) * 1.4;
            return <rect key={k} x={Math.round(sw.x + dir * (6 + a * sp * 2))} y={Math.round(GROUND_Y - 4 - a * sp * 2.2 + 0.18 * a * a)} width={2} height={2} fill={k % 3 ? "#8a7a64" : "#c9b48a"} />;
          })}
        </g>
      );
    })}
  </g>
);

/** Victory confetti over the fight stage (pixel flakes, side colors + gold), from winner.f on. */
export const WinConfetti: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const a = frame - ep.winner.f;
  if (a < 0 || frame >= ep.fight.to) return null;
  const cols = [ep.fighters[ep.winner.side].color, "#f2c14e", "#ffffff", "#7ad86a"];
  return (
    <g>
      {Array.from({ length: 46 }).map((_, k) => {
        const t0 = Math.floor(rand(k + 900) * 40);
        const t = a - t0;
        if (t < 0) return null;
        const sp = 0.9 + rand(k + 950) * 0.8;
        const y = -6 + ((t * sp + rand(k + 990) * 30) % 230);
        const x = rand(k + 1030) * SW + Math.sin(t * 0.12 + k) * 5;
        const flip = Math.floor((t + k) / 4) % 2;
        return <rect key={k} x={Math.round(x)} y={Math.round(y)} width={flip ? 2 : 1} height={flip ? 1 : 2} fill={cols[k % 4]} />;
      })}
    </g>
  );
};
