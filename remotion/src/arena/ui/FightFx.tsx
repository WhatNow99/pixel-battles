// Fighting-game polish: super-move cut-in, combo counter, charge aura, camera.
import React from "react";
import { Easing, interpolate } from "remotion";
import { kf, rand } from "../../lib/anim";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Sprite } from "../../v2/pixel/Sprite";
import { cached } from "../../v2/sprites/cache";
import { beastPortrait } from "../sprites/beasts";
import { ArenaEpisode, BEAST_SCALE, GROUND_Y } from "../types";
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
