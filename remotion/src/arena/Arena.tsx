// PIXEL ARENA — main composition: slot hook → VS screen → fight → winner → outro teaser.
import React from "react";
import { AbsoluteFill, Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFonts, FONT_SMALL, FONT_TITLE } from "../fonts";
import { PixelWipe } from "../v2/ui/PixelWipe";
import { Sprite } from "../v2/pixel/Sprite";
import { cached } from "../v2/sprites/cache";
import { drawFrog } from "./sprites/beasts";
import { StageScene, hitPoint } from "./scenes/Stage";
import { ArcadeBackdrop, HookScreen, SlotMachine } from "./ui/Reels";
import { VsScreen } from "./ui/VsScreen";
import { ArenaHud } from "./ui/Hud";
import { FrogDialog } from "./ui/Dialog";
import { BannerText, GOLD, HitWord, INK, WhiteFlash, outline, shake } from "./ui/Fx";
import { ArenaEpisode, SH, SPX, SW } from "./types";

loadFonts();

const STAGE_TOP = 1176 - 196 * SPX; // align stage ground (196) with video y 1176

const Winner: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  const w = ep.winner;
  const a = frame - w.f;
  if (a < 0 || frame >= ep.fight.to) return null;
  const s = interpolate(a, [0, 6, 9], [0, 1.15, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", top: 400, left: 90, right: 90, textAlign: "center", transform: `scale(${s})` }}>
      <div style={{ display: "inline-block", fontFamily: FONT_SMALL, fontSize: 34, color: INK, background: GOLD, padding: "8px 18px", border: `5px solid ${INK}` }}>
        SIEGER · {ep.fighters[w.side].era}
      </div>
      <div style={{ fontFamily: FONT_TITLE, fontSize: 62, lineHeight: 1.3, color: "#fff", textShadow: outline(6, 8), marginTop: 22 }}>{w.text}</div>
      {w.note ? <div style={{ fontFamily: FONT_SMALL, fontSize: 32, color: GOLD, textShadow: outline(3, 4), marginTop: 16 }}>{w.note}</div> : null}
    </div>
  );
};

const Outro: React.FC<{ ep: ArenaEpisode; frame: number }> = ({ ep, frame }) => {
  if (frame < ep.outro.from - 10) return null;
  const l = frame - ep.outro.from;
  const frog = cached(`outrofrog|${Math.floor(frame / 6) % 2}`, () => drawFrog({ pose: Math.floor(frame / 6) % 2 ? "cheer" : "point", expr: "happy" }));
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <ArcadeBackdrop frame={frame} />
      <div style={{ position: "absolute", top: 150, left: 90, right: 90, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 64, color: GOLD, textShadow: outline(6, 8) }}>{ep.outro.teaser}</div>
      <div style={{ position: "absolute", left: 0, top: -40, width: 1080, height: 1300, transform: "scale(0.82)", transformOrigin: "50% 30%" }}>
        <SlotMachine reels={ep.reels} frame={l} tease title="PIXEL ARENA" />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", justifyContent: "center", transform: `translateY(${Math.round(Math.abs(Math.sin(l * 0.25)) * -24)}px)` }}>
        <Sprite pix={frog} px={6.5} />
      </div>
    </div>
  );
};

export const Arena: React.FC<{ ep: ArenaEpisode; frameOverride?: number }> = ({ ep, frameOverride }) => {
  const cur = useCurrentFrame();
  const frame = frameOverride ?? cur;
  const { fps } = useVideoConfig();
  const inFight = frame >= ep.fight.from - 9 && frame < ep.fight.to + 9;
  const sh = shake(ep.shakes, frame);
  const wipes = [ep.hook.to, ep.vs.to, ep.outro.from];

  return (
    <AbsoluteFill style={{ background: INK }}>
      {inFight ? (
        <>
          <svg
            width={SW * SPX}
            height={SH * SPX}
            viewBox={`0 0 ${SW} ${SH}`}
            shapeRendering="crispEdges"
            style={{ position: "absolute", left: sh.x, top: STAGE_TOP + sh.y }}
          >
            <StageScene ep={ep} frame={frame} />
          </svg>
          {/* sky above the stage area */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: Math.max(0, STAGE_TOP + sh.y), background: "#6f8fc4" }} />
          <ArenaHud ep={ep} frame={frame} />
          {ep.hits
            .filter((h) => h.text)
            .map((h, i) => {
              const pt = hitPoint(ep, h.target, h.f);
              return <HitWord key={i} text={h.text!} x={pt.x * SPX} y={STAGE_TOP + (pt.y - 40) * SPX} age={frame - h.f} big={h.big} />;
            })}
          {ep.banners.map((b, i) => (
            <BannerText key={i} b={b} frame={frame} />
          ))}
          <Winner ep={ep} frame={frame} />
          <WhiteFlash shakes={ep.shakes} frame={frame} />
        </>
      ) : null}
      {frame < ep.vs.to + 10 ? <VsScreen ep={ep} frame={frame} /> : null}
      <HookScreen reels={ep.reels} question={ep.hook.question} frame={frame} to={ep.hook.to} />
      <Outro ep={ep} frame={frame} />
      <FrogDialog dialog={ep.dialog} frame={frame} fps={fps} />
      <PixelWipe at={wipes} frame={frame} />
      {ep.audio?.music ? <Audio src={staticFile(ep.audio.music)} volume={ep.audio.musicVolume ?? 0.3} /> : null}
      {ep.audio?.sfx ? <Audio src={staticFile(ep.audio.sfx)} volume={0.9} /> : null}
    </AbsoluteFill>
  );
};

/** Thumbnail: the hook with both reels locked in. */
export const ArenaCover: React.FC<{ ep: ArenaEpisode }> = ({ ep }) => (
  <AbsoluteFill style={{ background: INK }}>
    <HookScreen reels={ep.reels} question={ep.hook.question} frame={ep.reels[1].stopAt + 16} to={ep.hook.to + 100} />
  </AbsoluteFill>
);
