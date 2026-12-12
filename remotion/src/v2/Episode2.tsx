import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { kfs as kf } from "../lib/anim";
import { Birds, Blasts, CampSmoke, Flyovers, Snowfall, Sparks, Volleys } from "./board/Ambient";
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
import { PixelWipe } from "./ui/PixelWipe";
import { Duel } from "./scenes/Duel";
import { Episode2 as Ep, WH, WSCALE, WW } from "./types";

loadFonts();

export const Episode2: React.FC<{ ep: Ep; boardOnly?: boolean; frameOverride?: number }> = ({ ep, boardOnly, frameOverride }) => {
  const cur = useCurrentFrame();
  const frame = frameOverride ?? cur;
  const { fps } = useVideoConfig();
  const duel = boardOnly ? undefined : ep.duels.find((d) => frame >= d.from && frame < d.from + d.dur);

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
  const wipes = ep.duels.flatMap((d) => [d.from, d.from + d.dur]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#2a1a10" }}>
      {!duel ? (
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
                <Flyovers list={ep.flyovers ?? []} frame={frame} />
                {ep.snowfall ? <Snowfall frame={frame} intensity={kf(frame, ep.snowfall)} /> : null}
                <CloudShadows frame={frame} />
                {ep.snowfall ? null : <Birds frame={frame} />}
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
