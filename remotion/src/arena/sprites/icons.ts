// Reel icons: one small pixel picture per animal (40 x 30, faces right). 100 % original, drawn in code.
import { Fill, Pix } from "../../v2/pixel/canvas";
import { INK } from "./beasts";

export const ICON_W = 40;
export const ICON_H = 30;

const F = (c: string, s?: string, l?: string): Fill => ({ c, s, l });
const WHITE = "#fff8e6";
const EYE = INK;

/** Rim light + sparse texture, same hand-pixeled feel as the fighters. */
const finish = (p: Pix, base: string[], light: string, dark: string, strokes = true) => {
  const src = p.d.slice();
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= p.w || y >= p.h ? null : src[y * p.w + x]);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++) {
      const c = at(x, y);
      if (!c || !base.includes(c)) continue;
      if (!at(x, y - 1)) p.set(x, y, light);
      else if (strokes && (x * 5 + y * 11) % 13 === 0) p.set(x, y, dark);
    }
  p.outline(INK);
  return p;
};

const legs = (p: Pix, xs: number[], top: number, bottom: number, w: number, c: string, foot?: string) => {
  for (const x of xs) {
    p.rect(x, top, w, bottom - top, c);
    if (foot) p.rect(x - 1, bottom - 1, w + 2, 1, foot);
  }
};

const mammoth = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#7a4a2a", s = "#55321c", l = "#9c6a40";
  legs(p, [9, 15, 22, 27], 18, 28, 4, s);
  p.ellipse(18, 14, 12, 8, F(c, s, l));
  p.ellipse(29, 10, 6, 7, F(c, s, l)); // domed head
  p.ellipse(28, 4, 3, 2, F(l)); // head dome hair
  p.line(33, 12, 35, 20, c, 3); // trunk
  p.line(35, 20, 33, 25, c, 2);
  p.set(32, 25, c);
  for (let i = 0; i <= 10; i++) p.rect(31 + Math.sin((i / 10) * 2.6) * 6, 16 + i * 0.8, 2, 1, WHITE); // tusk
  p.rect(30, 9, 2, 2, EYE);
  p.line(6, 10, 3, 16, s, 2); // tail
  for (let x = 8; x < 28; x += 3) p.rect(x, 20, 1, 3, s); // shaggy fringe
  return finish(p, [c], l, s);
};

const caveBear = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#5a3a26", s = "#3a2416", l = "#7a553a";
  legs(p, [8, 13, 23, 28], 18, 28, 5, s, "#2a1a10");
  p.ellipse(18, 15, 13, 8, F(c, s, l));
  p.ellipse(14, 9, 7, 4, F(c, s, l)); // shoulder hump
  p.ellipse(31, 14, 6, 5, F(c, s, l));
  p.ellipse(36, 16, 3, 2.4, F("#8a6a50"));
  p.ellipse(28, 9, 2, 2, F(c, s));
  p.rect(38, 15, 1, 1, INK);
  p.rect(32, 12, 1, 2, EYE);
  return finish(p, [c], l, s);
};

const woollyRhino = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#8a6a48", s = "#5f4a32", l = "#b08c64";
  legs(p, [9, 14, 23, 27], 19, 28, 4, s);
  p.ellipse(18, 15, 13, 8, F(c, s, l));
  p.ellipse(31, 17, 6, 5, F(c, s, l));
  p.poly([[33, 13], [38, 4], [37, 14]], "#e8dcc0"); // big front horn
  p.poly([[30, 13], [32, 8], [33, 13]], "#d8c8a4");
  p.rect(30, 15, 1, 2, EYE);
  p.ellipse(26, 11, 1.6, 2, F(c, s));
  for (let x = 7; x < 28; x += 2) p.rect(x, 21 + (x % 3), 1, 3, s); // wool
  return finish(p, [c], l, s);
};

const groundSloth = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#a07850", s = "#7a5636", l = "#c49c70";
  // rears up on hind legs + tail (tripod stance)
  p.line(10, 26, 4, 29, s, 3); // tail
  legs(p, [13, 19], 20, 29, 5, s, "#4a3020");
  p.ellipse(17, 16, 8, 10, F(c, s, l));
  p.ellipse(24, 6, 5, 4.5, F(c, s, l));
  p.ellipse(28, 7, 2.5, 2, F("#8a6a50"));
  p.rect(25, 4, 1, 2, EYE);
  // long arms with huge claws
  p.line(20, 11, 29, 14, c, 3);
  for (let k = 0; k < 3; k++) p.line(30, 13 + k, 34, 16 + k * 2, WHITE);
  return finish(p, [c], l, s);
};

const terrorBird = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#6a7a8a", s = "#4a5866", l = "#9aaaba";
  p.line(15, 18, 13, 28, "#c8a050", 2); // legs
  p.line(19, 18, 21, 28, "#c8a050", 2);
  p.rect(11, 28, 4, 1, "#c8a050");
  p.rect(20, 28, 4, 1, "#c8a050");
  p.ellipse(16, 14, 9, 6, F(c, s, l)); // body
  p.poly([[6, 12], [1, 8], [3, 15]], s); // tail plumes
  p.line(21, 11, 25, 4, c, 4); // neck
  p.ellipse(27, 4, 5, 3.5, F(c, s, l)); // head
  p.poly([[30, 2], [39, 4], [38, 8], [34, 9], [30, 7]], "#e8b840"); // huge hooked beak
  p.set(38, 8, "#a87a20");
  p.rect(37, 9, 1, 1, "#a87a20");
  p.rect(27, 3, 1, 1, EYE);
  p.rect(26, 3, 1, 1, "#f2e24e");
  return finish(p, [c], l, s);
};

const gorilla = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#3a3a42", s = "#26262c", l = "#5a5a66";
  legs(p, [10, 15], 20, 28, 5, s);
  p.ellipse(17, 15, 10, 8, F(c, s, l));
  p.ellipse(16, 12, 7, 3, F("#9a9aa6")); // silver back
  p.line(24, 12, 30, 27, c, 5); // knuckle arm
  p.ellipse(31, 27, 3, 1.6, F(s));
  p.ellipse(28, 7, 6, 5.5, F(c, s, l));
  p.ellipse(31, 9, 3.4, 2.6, F("#6a5a5a")); // face
  p.rect(29, 6, 4, 1, s); // brow ridge
  p.rect(30, 7, 1, 1, EYE);
  p.rect(32, 7, 1, 1, EYE);
  p.ellipse(26, 2, 3, 2, F(c)); // crest
  return finish(p, [c], l, s);
};

const grizzly = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#8a5a32", s = "#5f3c20", l = "#b07a48";
  legs(p, [8, 13, 23, 28], 18, 28, 5, s, "#3a2414");
  p.ellipse(18, 15, 12, 7.5, F(c, s, l));
  p.ellipse(14, 9, 6, 4, F(l, c)); // grizzled hump
  p.ellipse(31, 14, 5.5, 5, F(c, s, l));
  p.ellipse(36, 16, 3, 2.2, F("#c49a6a"));
  p.ellipse(28, 9, 2, 2, F(c, s));
  p.rect(38, 15, 1, 1, INK);
  p.rect(32, 12, 1, 2, EYE);
  return finish(p, [c], "#d8a868", s);
};

const rhino = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#8a8a92", s = "#64646c", l = "#b0b0b8";
  legs(p, [9, 14, 23, 27], 19, 28, 4, s);
  p.ellipse(18, 15, 13, 7.5, F(c, s, l));
  p.ellipse(31, 17, 6, 4.6, F(c, s, l));
  p.poly([[34, 14], [37, 6], [37, 15]], "#e0dcd0");
  p.poly([[31, 14], [32, 10], [33, 14]], "#d0ccc0");
  p.rect(30, 15, 1, 2, EYE);
  p.ellipse(26, 11, 1.6, 2.4, F(c, s));
  for (const x of [12, 20]) p.line(x, 9, x + 1, 20, s); // skin folds
  return finish(p, [c], l, s, false);
};

const croc = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#4f7a3a", s = "#355428", l = "#78a85a";
  p.poly([[1, 20], [12, 15], [12, 22]], c); // tail
  p.ellipse(18, 19, 9, 4, F(c, s, l));
  legs(p, [11, 22], 21, 26, 3, s);
  p.poly([[25, 15], [39, 17], [39, 20], [25, 22]], c); // long snout (open)
  p.poly([[27, 20], [39, 21], [38, 24], [27, 23]], c);
  for (let x = 28; x < 39; x += 2) {
    p.set(x, 20, WHITE);
    p.set(x + 1, 21, WHITE);
  }
  p.rect(26, 14, 2, 2, "#f2e24e");
  p.rect(27, 15, 1, 1, EYE);
  for (let x = 8; x < 26; x += 3) p.rect(x, 15, 2, 1, s); // scutes
  return finish(p, [c], l, s, false);
};

const elephant = () => {
  const p = new Pix(ICON_W, ICON_H);
  const c = "#8a8c96", s = "#62646e", l = "#b2b4be";
  legs(p, [9, 15, 22, 27], 18, 28, 4, s, "#4a4c54");
  p.ellipse(18, 14, 12, 8, F(c, s, l));
  p.ellipse(30, 11, 5.5, 6, F(c, s, l));
  p.ellipse(26, 11, 4.6, 6.4, F(s, "#4a4c54", c)); // big ear
  p.line(34, 13, 36, 21, c, 3); // trunk
  p.line(36, 21, 38, 25, c, 2);
  p.line(32, 16, 35, 19, WHITE, 1); // tusk
  p.rect(31, 9, 1, 2, EYE);
  p.line(6, 10, 4, 16, s);
  return finish(p, [c], l, s, false);
};

export const ICONS: Record<string, () => Pix> = {
  MAMMUT: mammoth,
  "HÖHLEN-BÄR": caveBear,
  "WOLL-NASHORN": woollyRhino,
  "RIESEN-FAULTIER": groundSloth,
  "TERROR-VOGEL": terrorBird,
  GORILLA: gorilla,
  GRIZZLY: grizzly,
  NASHORN: rhino,
  KROKODIL: croc,
  ELEFANT: elephant,
};
