import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Board, BW, BH } from "./components/Board";
import { Army } from "./components/Army";
import { Arrow, Dust } from "./components/Arrow";
import { Captions, HookTitle, Hud, Outro, PhaseBanner, TitleBanner } from "./components/Overlay";
import { kf } from "./lib/anim";
import { Flash, PopBurst, shakeOffset } from "./components/Fx";
import { P } from "./lib/palette";
import { loadFonts } from "./fonts";
import { Episode } from "./episodes/types";

loadFonts();

const SCALE = 4; // board px -> video px

export const PixelBattle: React.FC<{ ep: Episode }> = ({ ep }) => {
  const realFrame = useCurrentFrame();
  const frame = realFrame / (ep.timeScale ?? 1); // choreography time

  const cam = {
    zoom: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.zoom }))),
    x: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.x }))),
    y: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.y }))),
    tilt: kf(frame, ep.camera.map((c) => ({ f: c.f, v: c.tilt }))),
  };
  // camera x/y = board point that should be at the screen center
  const sh = shakeOffset(ep.shakes, frame);
  const tx = (BW / 2 - cam.x) * SCALE + sh.x / cam.zoom;
  const ty = (BH / 2 - cam.y) * SCALE + sh.y / cam.zoom;

  return (
    <AbsoluteFill style={{ backgroundColor: P.ink }}>
      <AbsoluteFill style={{ perspective: 1600, perspectiveOrigin: "50% 30%" }}>
        <AbsoluteFill
          style={{
            transformOrigin: "50% 50%",
            transform: `rotateX(${cam.tilt}deg) scale(${cam.zoom}) translate(${tx}px, ${ty}px)`,
          }}
        >
          <svg
            width={BW * SCALE}
            height={BH * SCALE}
            viewBox={`0 0 ${BW} ${BH}`}
            shapeRendering="crispEdges"
            style={{ imageRendering: "pixelated" }}
          >
            <Board terrain={ep.terrain} frame={frame} />
            {ep.armies.map((a) => (
              <Army key={a.id} a={a} frame={frame} />
            ))}
            {ep.clashes.map((c, i) => (
              <Dust key={i} frame={frame} {...c} />
            ))}
            {ep.arrows.map((a, i) => (
              <Arrow key={i} a={a} frame={frame} />
            ))}
            {(ep.pops ?? []).map((p, i) => (
              <PopBurst key={"pop" + i} p={p} frame={frame} />
            ))}
          </svg>
        </AbsoluteFill>
      </AbsoluteFill>

      <Flash shakes={ep.shakes} frame={frame} />

      {/* CRT-ish vignette for retro mood */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 60%, rgba(0,0,0,0.45) 100%)" }} />

      <TitleBanner ep={ep} frame={frame} />
      <PhaseBanner ep={ep} frame={frame} />
      <Hud ep={ep} frame={frame} />
      <Captions segs={ep.captions} frame={realFrame} />
      <HookTitle ep={ep} frame={frame} />
      <Outro ep={ep} frame={frame} />

      {ep.audio?.voice ? <Audio src={staticFile(ep.audio.voice)} /> : null}
      {ep.audio?.music ? <Audio src={staticFile(ep.audio.music)} volume={ep.audio.musicVolume ?? 0.18} /> : null}
      {ep.audio?.sfx ? <Audio src={staticFile(ep.audio.sfx)} volume={0.8} /> : null}
    </AbsoluteFill>
  );
};
