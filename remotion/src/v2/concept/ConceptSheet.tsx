import React, { useMemo } from "react";
import { AbsoluteFill } from "remotion";
import { Sprite, SpriteG } from "../pixel/Sprite";
import { drawMouse, mousePortrait, MouseExpr, MouseHat } from "../sprites/mouse";
import { drawCavalry, drawFighter, drawInfantry, STYLES } from "../sprites/units";
import { loadFonts, FONT_CAPTION, FONT_SMALL, FONT_TITLE } from "../../fonts";
import { P } from "../../lib/palette";
import { rand } from "../../lib/anim";

loadFonts();

const label: React.CSSProperties = { fontFamily: FONT_SMALL, fontSize: 22, color: P.paper, textAlign: "center", marginTop: 6 };
const h2: React.CSSProperties = { fontFamily: FONT_TITLE, fontSize: 24, color: P.gold, margin: "0 0 14px", textShadow: `0 3px 0 ${P.ink}` };

const Grass: React.FC<{ w: number; h: number }> = ({ w, h }) => {
  const specks = useMemo(
    () =>
      Array.from({ length: Math.floor((w * h) / 30) }).map((_, i) => ({
        x: Math.floor(rand(i * 3 + 1) * w),
        y: Math.floor(rand(i * 3 + 2) * h),
        k: rand(i * 3 + 3),
      })),
    [w, h],
  );
  return (
    <g>
      <rect width={w} height={h} fill={P.grass} />
      {specks.map((s, i) =>
        s.k > 0.97 ? (
          <g key={i}>
            <rect x={s.x} y={s.y} width={1} height={1} fill={i % 2 ? "#ffe48a" : "#ffffff"} />
            <rect x={s.x} y={s.y + 1} width={1} height={1} fill={P.grassDark} />
          </g>
        ) : s.k > 0.9 ? (
          <g key={i}>
            <rect x={s.x} y={s.y} width={1} height={2} fill={P.grassLight} />
            <rect x={s.x + 1} y={s.y + 1} width={1} height={1} fill={P.grassLight} />
          </g>
        ) : (
          <rect key={i} x={s.x} y={s.y} width={1} height={1} fill={s.k > 0.45 ? P.grassDark : P.grassLight} />
        ),
      )}
    </g>
  );
};

export const ConceptSheet: React.FC = () => {
  const exprs: { e: MouseExpr; n: string }[] = [
    { e: "normal", n: "normal" },
    { e: "talk", n: "erklärt" },
    { e: "happy", n: "freut sich" },
    { e: "shock", n: "geschockt" },
    { e: "angry", n: "grimmig" },
    { e: "smug", n: "listig" },
  ];
  const hats: { h: MouseHat; n: string }[] = [
    { h: "roman", n: "Antike" },
    { h: "viking", n: "Wikinger" },
    { h: "crown", n: "Mittelalter" },
    { h: "tricorne", n: "1700-1800" },
    { h: "brodie", n: "Weltkriege" },
  ];
  const rome = STYLES.rome;
  const carth = STYLES.carthage;
  return (
    <AbsoluteFill style={{ background: "#232332", padding: "40px 44px", fontFamily: FONT_SMALL }}>
      {/* header */}
      <div style={{ textAlign: "center" }}>
        <div style={{ fontFamily: FONT_TITLE, fontSize: 40, color: P.gold, textShadow: `0 5px 0 ${P.ink}` }}>FELDMARSCHALL FIPS</div>
        <div style={{ fontSize: 26, color: P.paper, marginTop: 10 }}>Konzept · Pixel Battles · Moderator jeder Folge</div>
      </div>

      {/* hero + expressions */}
      <div style={{ display: "flex", gap: 30, marginTop: 30, alignItems: "flex-start" }}>
        <div style={{ background: P.grass, border: `6px solid ${P.wood}`, padding: 10 }}>
          <Sprite pix={drawMouse({ pose: "point", expr: "talk", frame: 3 })} px={8} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={h2}>GESICHTER</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {exprs.map((x) => (
              <div key={x.e} style={{ background: "#33334a", padding: 6 }}>
                <Sprite pix={mousePortrait({ expr: x.e, frame: 4 })} px={4} />
                <div style={label}>{x.n}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* hats */}
      <div style={{ marginTop: 26 }}>
        <div style={h2}>HUT JE EPOCHE</div>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {hats.map((x) => (
            <div key={x.h}>
              <Sprite pix={drawMouse({ hat: x.h, pose: x.h === "brodie" ? "think" : "idle" })} px={4} />
              <div style={label}>{x.n}</div>
            </div>
          ))}
        </div>
      </div>

      {/* dialog box */}
      <div style={{ marginTop: 26 }}>
        <div style={h2}>DIALOGBOX STATT SPRECHER</div>
        <div style={{ display: "flex", gap: 18, background: P.ink, border: `6px solid ${P.paper}`, boxShadow: `0 0 0 6px ${P.ink}`, padding: 16 }}>
          <div style={{ background: "#3b4a8a", border: `4px solid ${P.gold}`, flexShrink: 0 }}>
            <Sprite pix={mousePortrait({ expr: "talk", frame: 3 })} px={4} />
          </div>
          <div>
            <div style={{ fontFamily: FONT_SMALL, fontSize: 24, color: P.gold }}>FIPS</div>
            <div style={{ fontFamily: FONT_CAPTION, fontWeight: 700, fontSize: 44, color: P.white, lineHeight: 1.2, marginTop: 6 }}>
              Wie besiegt man eine Armee, die doppelt so groß ist?▼
            </div>
          </div>
        </div>
      </div>

      {/* board + duel */}
      <div style={{ display: "flex", gap: 24, marginTop: 30 }}>
        <div>
          <div style={h2}>BRETT</div>
          <svg width={480} height={560} viewBox="0 0 120 140" shapeRendering="crispEdges" style={{ border: `6px solid ${P.wood}` }}>
            <Grass w={120} h={140} />
            {Array.from({ length: 4 }).map((_, r) =>
              Array.from({ length: 7 }).map((_, c) => (
                <SpriteG key={`r${r}${c}`} pix={drawInfantry({ style: rome, facing: "down", walking: true, frame: r * 3 + c })} x={10 + c * 10} y={12 + r * 11} />
              )),
            )}
            {Array.from({ length: 3 }).map((_, r) =>
              Array.from({ length: 7 }).map((_, c) => (
                <SpriteG key={`b${r}${c}`} pix={drawInfantry({ style: carth, facing: "up", frame: r + c })} x={10 + c * 10} y={80 + r * 11} />
              )),
            )}
            <SpriteG pix={drawCavalry({ style: carth, walking: true, frame: 2 })} x={2} y={64} />
            <SpriteG pix={drawCavalry({ style: carth, walking: true, frame: 5, white: true })} x={14} y={66} />
            <SpriteG pix={drawMouse({ pose: "point", expr: "talk", frame: 3 })} x={82} y={60} scale={0.9} />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={h2}>DUELL-SCHNITT</div>
          <svg width={430} height={560} viewBox="0 0 86 112" shapeRendering="crispEdges" style={{ border: `6px solid ${P.ink}` }}>
            <rect width={86} height={112} fill="#f2a65a" />
            <rect y={0} width={86} height={30} fill="#e8805a" />
            <rect y={30} width={86} height={14} fill="#f2c27a" />
            <circle cx={62} cy={40} r={9} fill="#ffe7a8" />
            <polygon points="0,62 14,50 26,58 40,46 56,60 70,48 86,58 86,70 0,70" fill="#7a5a8a" />
            <polygon points="0,70 18,60 34,68 52,58 70,66 86,60 86,76 0,76" fill="#4f6a4a" />
            <rect y={76} width={86} height={36} fill="#6aa04a" />
            <rect y={76} width={86} height={2} fill="#8bc35a" />
            {Array.from({ length: 30 }).map((_, i) => (
              <rect key={i} x={Math.floor(rand(i + 40) * 86)} y={80 + Math.floor(rand(i + 90) * 30)} width={2} height={1} fill="#4f8a3a" />
            ))}
            <SpriteG pix={drawFighter({ style: rome, pose: "attack", frame: 1 })} x={-6} y={40} />
            <SpriteG pix={drawFighter({ style: carth, pose: "hit", frame: 2, dir: -1 })} x={38} y={40} />
            {/* hit spark */}
            <polygon transform="translate(-4 -2)" points="46,60 49,55 50,60 55,58 51,62 54,66 49,64 47,69 46,64 41,65" fill="#ffffff" />
            <polygon transform="translate(-4 -2)" points="46.5,60.5 49,57.5 49.6,61 52.5,60 50.2,62.5 51.8,64.5 49,63.6 47.5,66 46.8,63.5 44,63.8" fill={P.gold} />
            {/* health bars */}
            <rect x={3} y={5} width={34} height={5} fill={P.ink} />
            <rect x={4} y={6} width={30} height={3} fill="#3aa35b" />
            <rect x={49} y={5} width={34} height={5} fill={P.ink} />
            <rect x={60} y={6} width={22} height={3} fill="#e0b62e" />
            <rect x={50} y={6} width={10} height={3} fill="#c8392b" />
            <text x={43} y={11} textAnchor="middle" fontFamily={FONT_TITLE} fontSize={6} fill={P.white} stroke={P.ink} strokeWidth={0.6} paintOrder="stroke">VS</text>
            <text x={4} y={16} fontFamily={FONT_SMALL} fontSize={4} fill={P.white}>LEGIONÄR</text>
            <text x={82} y={16} textAnchor="end" fontFamily={FONT_SMALL} fontSize={4} fill={P.white}>KARTHAGER</text>
          </svg>
        </div>
      </div>
    </AbsoluteFill>
  );
};
