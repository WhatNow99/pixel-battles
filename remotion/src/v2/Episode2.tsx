import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { kfs as kf } from "../lib/anim";
import { Birds, Blasts, CampSmoke, Flyovers, Sparks, Volleys } from "./board/Ambient";
import { P } from "../lib/palette";
import { loadFonts } from "../fonts";
import { Arrow, Dust } from "../components/Arrow";
import { Flash, PopBurst, shakeOffset } from "../components/Fx";
import { World, CloudShadows, TABLE_M } from "./board/World";
import { Army } from "./board/Armies";
import { FipsActor } from "./board/FipsActor";
import { DialogBox } from "./ui/DialogBox";
import { Hud } from "./ui/Hud";
import { Hook, TitleCard } from "./ui/Intro";
import { MapInset } from "./ui/MapInset";
import { PixelWipe } from "./ui/PixelWipe";
import { Duel } from "./scenes/Duel";
import { Section } from "./scenes/Section";
import { Episode2 as Ep, WH, WSCALE, WW } from "./types";

loadFonts();

export const Episode2: React.FC<{ ep: Ep; boardOnly?: boolean; frameOverride?: number }> = ({ ep, boardOnly, frameOverride }) => {
  const cur = useCurrentFrame();
  const frame = frameOverride ?? cur;
  const { fps } = useVideoConfig();
  const duel = boardOnly ? undefined : ep.duels.find((d) => frame >= d.from && frame < d.from + d.dur);
  const sec = (ep.sections ?? []).find((s) => frame >= s.from && frame < s.to);

  const cam = {
    zoom: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.zoom }))),
    x: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.x }))),
    y: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.y }))),
    tilt: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.tilt }))),
  };
  const sh = shakeOffset(ep.shakes, frame);
  const tx = (WW / 2 - cam.x) * WSCALE + sh.x / cam.zoom;
  const ty = (WH / 2 - cam.y) * WSCALE + sh.y / cam.zoom;
  const M = TABLE_M;
  const inHookOrTitle = frame < ep.titleCard.to;
  const wipes = [...ep.duels.flatMap((d) => [d.from, d.from + d.dur]), ...(ep.sections ?? []).flatMap((s) => [s.from, s.to]).filter((f) => f > 0)];

  return (
    <AbsoluteFill style={{ backgroundColor: "#2a1a10" }}>
      {!duel && sec ? (
        <>
          <AbsoluteFill>
            {(() => {
              const sc = sec.camera && sec.camera.length ? sec.camera : [{ f: sec.from, zoom: 1, x: WW / 2, y: WH / 2 }];
              const z = kf(frame, sc.map((c) => ({ f: c.f, v: c.zoom })));
              const cx = kf(frame, sc.map((c) => ({ f: c.f, v: c.x })));
              const cy = kf(frame, sc.map((c) => ({ f: c.f, v: c.y })));
              const vw = WW / z;
              const vh = (vw * 1920) / 1080;
              return (
                <svg width={1080} height={1920} viewBox={`${cx - vw / 2 + sh.x / WSCALE} ${cy - vh / 2 + sh.y / WSCALE} ${vw} ${vh}`} shapeRendering="crispEdges" style={{ position: "absolute", inset: 0 }}>
                  <Section spec={sec} frame={frame} view={boardOnly ? undefined : { x0: cx - vw / 2 + sh.x / WSCALE, y0: cy - vh / 2 + sh.y / WSCALE, vw, vh }}>
                    {boardOnly || z > 1.3 || (ep.hook.prop === "scene" && frame < ep.hook.to) ? null : <FipsActor keys={ep.fips} dialog={ep.dialog} hat={ep.hat} frame={frame} fps={fps} />}
                  </Section>
                </svg>
              );
            })()}
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
          {boardOnly ? null : <>
          <Flash shakes={ep.shakes} frame={frame} />
          {!inHookOrTitle ? <Hud ep={ep} frame={frame} /> : null}
          <TitleCard ep={ep} frame={frame} />
          <Hook ep={ep} frame={frame} fps={fps} />
          <DialogBox dialog={ep.dialog} frame={frame} fps={fps} hat={ep.hat} />
          </>}
        </>
      ) : !duel ? (
        <>
          <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: "50% 25%" }}>
            <AbsoluteFill style={{ transformOrigin: "50% 50%", transform: `rotateX(${cam.tilt}deg) scale(${cam.zoom}) translate(${tx}px, ${ty}px)` }}>
              <svg
                width={(WW + 2 * M) * WSCALE}
                height={(WH + 2 * M) * WSCALE}
                viewBox={`${-M} ${-M} ${WW + 2 * M} ${WH + 2 * M}`}
                shapeRendering="crispEdges"
                style={{ position: "absolute", left: -M * WSCALE, top: -M * WSCALE + (1920 - WH * WSCALE) / 2 }}
              >
                <World terrain={ep.terrain} frame={frame} />
                {ep.armies.map((a) => (
                  <Army key={a.id} a={a} frame={frame} />
                ))}
                {ep.clashes.map((c, i) => (
                  <Dust key={i} frame={frame} {...c} />
                ))}
                {ep.arrows.map((a, i) => (
                  <Arrow key={i} a={a} frame={frame} />
                ))}
                <CampSmoke terrain={ep.terrain} frame={frame} />
                {(ep.volleys ?? []).map((v, i) => (
                  <Volleys key={i} v={v} frame={frame} />
                ))}
                {ep.clashes.map((c, i) => (
                  <Sparks key={i} c={c} frame={frame} seed={i} />
                ))}
                {boardOnly ? null : <FipsActor keys={ep.fips} dialog={ep.dialog} hat={ep.hat} frame={frame} fps={fps} />}
                <Blasts blasts={ep.blasts ?? []} frame={frame} />
                {ep.night ? <rect x={-TABLE_M} y={-TABLE_M} width={WW + 2 * TABLE_M} height={WH + 2 * TABLE_M} fill="#0a1030" opacity={kf(frame, ep.night) * 0.55} /> : null}
                {ep.torches && ep.night
                  ? ep.torches.map((t, i) => {
                      const dark = Math.min(1, kf(frame, ep.night!));
                      if (dark < 0.05) return null;
                      const fl = Math.floor((frame + i * 7) / 3) % 3;
                      return (
                        <g key={`tor${i}`} opacity={dark}>
                          <circle cx={t.x} cy={t.y} r={14} fill="#ffb03a" opacity={0.16} />
                          <circle cx={t.x} cy={t.y} r={7} fill="#ffb03a" opacity={0.22} />
                          <rect x={t.x - 1} y={t.y - 2 - fl} width={3} height={3 + fl} fill="#ffb03a" />
                          <rect x={t.x} y={t.y - 1 - fl} width={1} height={2} fill="#fff3a0" />
                        </g>
                      );
                    })
                  : null}
                <Flyovers list={ep.flyovers ?? []} frame={frame} />
                <CloudShadows frame={frame} />
                <Birds frame={frame} />
                {ep.pops.map((p, i) => (
                  <PopBurst key={i} p={p} frame={frame} />
                ))}
              </svg>
            </AbsoluteFill>
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.5) 100%)" }} />
          {boardOnly ? null : <>
          <Flash shakes={ep.shakes} frame={frame} />
          {!inHookOrTitle ? <Hud ep={ep} frame={frame} /> : null}
          <MapInset ep={ep} frame={frame} />
          <TitleCard ep={ep} frame={frame} />
          <Hook ep={ep} frame={frame} fps={fps} />
          <DialogBox dialog={ep.dialog} frame={frame} fps={fps} hat={ep.hat} />
          </>}
        </>
      ) : (
        <Duel spec={duel} local={frame - duel.from} />
      )}
      {boardOnly ? null : <PixelWipe at={wipes} frame={frame} />}

      {!boardOnly && ep.audio?.music ? <Audio src={staticFile(ep.audio.music)} volume={ep.audio.musicVolume ?? 0.35} /> : null}
      {!boardOnly && ep.audio?.sfx ? <Audio src={staticFile(ep.audio.sfx)} volume={0.9} /> : null}
    </AbsoluteFill>
  );
};

export const BG_INK = P.ink;
