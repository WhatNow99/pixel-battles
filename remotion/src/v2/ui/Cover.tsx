// Thumbnail / cover image for a v2 episode (1080x1920). Key content stays inside the
// 4:5 grid crop (y 285-1635) so it also works on the Instagram profile grid.
import React from "react";
import { P } from "../../lib/palette";
import { FONT_SMALL, FONT_TITLE } from "../../fonts";
import { Episode2 } from "../Episode2";
import { Sprite } from "../pixel/Sprite";
import { fipsSprite } from "../board/FipsActor";
import { Episode2 as Ep } from "../types";

const ol = (w: number, c = P.ink) =>
  [`${w}px 0 0 ${c}`, `-${w}px 0 0 ${c}`, `0 ${w}px 0 ${c}`, `0 -${w}px 0 ${c}`, `${w}px ${w}px 0 ${c}`, `-${w}px ${w}px 0 ${c}`, `${w}px -${w}px 0 ${c}`, `-${w}px -${w}px 0 ${c}`].join(", ");

export const Cover: React.FC<{ ep: Ep }> = ({ ep }) => {
  const fr = ep.cover?.frame ?? Math.round(ep.durationInFrames * 0.6);
  const fips = fipsSprite({ pose: ep.cover?.pose ?? "point", expr: "smug", hat: ep.hat, frame: 4 });
  const fmt = (n: number) => n.toLocaleString("de-DE");
  const [a, b] = ep.sides;
  const words = ep.hook.text.split(" ");
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: P.ink }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${ep.cover?.shift ?? 330}px) scale(1.12)` }}>
        <Episode2 ep={ep} boardOnly frameOverride={fr} />
      </div>
      {/* darken top and bottom for text, keep the battle visible in the middle */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(14,14,28,0.92) 0%, rgba(14,14,28,0.8) 38%, rgba(14,14,28,0.0) 46%, rgba(14,14,28,0.0) 64%, rgba(14,14,28,0.85) 78%, rgba(14,14,28,0.95) 100%)" }} />

      <div style={{ position: "absolute", top: ep.title.length > 9 ? 230 : 300, left: 70, right: 70, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <span style={{ fontFamily: FONT_SMALL, fontSize: 34, color: P.ink, background: P.gold, padding: "8px 22px", border: `5px solid ${P.ink}`, boxShadow: `6px 6px 0 ${P.ink}`, letterSpacing: 2 }}>
          PIXEL BATTLES #{ep.number}
        </span>
        <div style={{ marginTop: 40, textAlign: "center", fontFamily: FONT_TITLE, fontSize: ep.title.length > 9 ? 80 : 148, lineHeight: 1.2, color: P.gold, textShadow: `${ol(ep.title.length > 9 ? 7 : 9)}, 0 ${ep.title.length > 9 ? 12 : 18}px 0 ${P.ink}` }}>{ep.title}</div>
        <div style={{ marginTop: 34, textAlign: "center", fontFamily: FONT_TITLE, fontSize: 40, color: P.paper, textShadow: ol(5) }}>{ep.subtitle}</div>
        <div style={{ marginTop: ep.title.length > 9 ? 48 : 30, display: "flex", flexWrap: "wrap", justifyContent: "center", fontFamily: FONT_TITLE, fontSize: 44, lineHeight: 1.5, color: P.white, textShadow: ol(5) }}>
          {words.map((w, i) => (
            <span key={i} style={{ margin: "0 9px", color: (ep.hook.highlight ? ep.hook.highlight.some((h) => w.toLowerCase().includes(h.toLowerCase())) : /doppelt|groß|größer|nur|halb/i.test(w)) ? P.gold : P.white }}>{w}</span>
          ))}
        </div>
      </div>

      {/* Fips + score */}
      <div style={{ position: "absolute", top: 1235, left: 40, display: "flex", alignItems: "flex-end" }}>
        <Sprite pix={fips} px={9} />
      </div>
      <div style={{ position: "absolute", top: 1300, right: 60, width: 540, display: "flex", flexDirection: "column", gap: 22 }}>
        {[a, b].map((s, i) => (
          <div key={i} style={{ background: P[s.faction][2], border: `6px solid ${P.paper}`, boxShadow: `0 0 0 6px ${P.ink}, 8px 10px 0 6px rgba(0,0,0,0.45)`, padding: "14px 22px" }}>
            <div style={{ fontFamily: FONT_SMALL, fontSize: 30, color: P[s.faction][1] }}>{s.name}</div>
            <div style={{ fontFamily: FONT_TITLE, fontSize: s.approx ? 50 : 56, color: P.white, textShadow: ol(4), whiteSpace: "nowrap" }}>{s.approx ? <span style={{ fontSize: 26 }}>ca.</span> : null}{fmt(s.count)}</div>
          </div>
        ))}
        <div style={{ position: "absolute", top: 112, left: -20, fontFamily: FONT_TITLE, fontSize: 52, color: P.gold, textShadow: ol(6), transform: "rotate(-8deg)" }}>VS</div>
      </div>
    </div>
  );
};
