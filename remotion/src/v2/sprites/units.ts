// Detailed unit sprites. Top-down units for the board, big side-view fighters for duel cutscenes.
import { Pix } from "../pixel/canvas";

export const UC = {
  ink: "#1b1b24",
  skin: "#f0c8a0",
  skinS: "#c99a72",
  steel: "#c3c8d2",
  steelS: "#8a909c",
  steelL: "#eef1f6",
  bronze: "#d8a24a",
  bronzeS: "#9c6b25",
  bronzeL: "#f5d48a",
  wood: "#a8683a",
  woodL: "#d29a5e",
  leather: "#6b4428",
  white: "#ffffff",
  horse: "#8a5a34",
  horseS: "#5e3b20",
  horseL: "#b07a4c",
  horseWhite: "#e6e0d6",
  horseWhiteS: "#b9b1a4",
};

export type UnitStyle = {
  tunic: string;
  tunicS: string;
  tunicL: string;
  shield: string;
  shieldS: string;
  emblem: string;
  helmet: "roman" | "round" | "cap" | "none";
  metal: "steel" | "bronze";
  shieldShape: "rect" | "round" | "none";
  crest?: string;
  /** WWII: helmet colour/shape and a rifle instead of spear/sword */
  helm?: { c: string; s: string; l?: string };
  helmShape?: "m1" | "brodie" | "stahl";
  weapon?: "spear" | "rifle" | "sword" | "fists";
  hair?: string;
  fur?: string; // fur collar/cloak colour
};

export const STYLES: Record<string, UnitStyle> = {
  rome: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#9e2a1f", shieldS: "#6a1a12", emblem: "#f2c14e", helmet: "roman", metal: "steel", shieldShape: "rect", crest: "#c8392b" },
  carthage: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#e8dcc0", shieldS: "#b8a888", emblem: "#3d6fd9", helmet: "round", metal: "bronze", shieldShape: "round" },
  celt: { tunic: "#3aa35b", tunicS: "#1f6635", tunicL: "#8be0a4", shield: "#3aa35b", shieldS: "#1f6635", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  persia: { tunic: "#7d4bc4", tunicS: "#4a2a7a", tunicL: "#c4a3ff", shield: "#e0b62e", shieldS: "#8a6d12", emblem: "#7d4bc4", helmet: "cap", metal: "bronze", shieldShape: "round" },
  greek: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#d8a24a", shieldS: "#9c6b25", emblem: "#1b1b24", helmet: "round", metal: "bronze", shieldShape: "round", crest: "#1b1b24" },
  gaul: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#3d6fd9", shieldS: "#22408a", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  stark: { tunic: "#5a5f6a", tunicS: "#3a3e46", tunicL: "#848a96", shield: "#d9d4c8", shieldS: "#a8a294", emblem: "#5a5f6a", helmet: "round", metal: "steel", shieldShape: "round", fur: "#6b4a30" },
  wild: { tunic: "#8a6a48", tunicS: "#5e4630", tunicL: "#b08a62", shield: "#a8683a", shieldS: "#6b4428", emblem: "#d29a5e", helmet: "none", metal: "bronze", shieldShape: "round", hair: "#c9b48a", fur: "#d8ccb4" },
  bolton: { tunic: "#b8485a", tunicS: "#6e2232", tunicL: "#e07a8a", shield: "#7a2232", shieldS: "#4e1420", emblem: "#e8c0c8", helmet: "round", metal: "steel", shieldShape: "rect" },
  vale: { tunic: "#5a8ed0", tunicS: "#2f5a96", tunicL: "#9cc4f0", shield: "#e8eef6", shieldS: "#a8b4c4", emblem: "#5a8ed0", helmet: "roman", metal: "steel", shieldShape: "round", crest: "#e8eef6" },
  jon: { tunic: "#3a3e46", tunicS: "#24262c", tunicL: "#5a5f6a", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "none", metal: "steel", shieldShape: "none", weapon: "sword", hair: "#2a1e16", fur: "#2a2a30" },
  jonfist: { tunic: "#3a3e46", tunicS: "#24262c", tunicL: "#5a5f6a", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "none", metal: "steel", shieldShape: "none", weapon: "fists", hair: "#2a1e16", fur: "#2a2a30" },
  ramsay: { tunic: "#6e2232", tunicS: "#4a1420", tunicL: "#b8485a", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "none", metal: "steel", shieldShape: "none", weapon: "fists", hair: "#3a2a1e" },
  us: { tunic: "#6f7a3c", tunicS: "#4a5228", tunicL: "#97a35a", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#5d6b35", s: "#3e4724", l: "#7f8d4e" }, helmShape: "m1", weapon: "rifle" },
  brit: { tunic: "#9a8550", tunicS: "#6a5a32", tunicL: "#c0ab72", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#6b6a3e", s: "#4a4928", l: "#8c8b58" }, helmShape: "brodie", weapon: "rifle" },
  wehr: { tunic: "#7c8576", tunicS: "#525a4e", tunicL: "#a3ab9c", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#5f665c", s: "#40463e", l: "#848b80" }, helmShape: "stahl", weapon: "rifle" },
  grey: { tunic: "#8a8f99", tunicS: "#4f535b", tunicL: "#c9ced6", shield: "#8a8f99", shieldS: "#4f535b", emblem: "#4f535b", helmet: "round", metal: "steel", shieldShape: "round" },
};

const metal = (s: UnitStyle) =>
  s.metal === "steel" ? { c: UC.steel, s: UC.steelS, l: UC.steelL } : { c: UC.bronze, s: UC.bronzeS, l: UC.bronzeL };

// ---------------------------------------------------------------- top-down infantry (11 x 14)
export type UnitOpts = { style: UnitStyle; frame?: number; walking?: boolean; attacking?: boolean; facing?: "up" | "down" };

export const drawInfantry = (o: UnitOpts): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(11, 14);
  const step = o.walking ? Math.floor(f / 4) % 2 : 0;
  const thrust = o.attacking ? (Math.floor(f / 5) % 3 === 0 ? (o.facing === "down" ? 2 : -2) : 0) : 0;
  const m = metal(s);
  if (s.weapon === "rifle") {
    // rifle held forward: wooden stock + dark barrel
    const d = o.facing === "down" ? 1 : -1;
    const y0 = 8;
    p.line(8, y0, 8, y0 + d * 3, UC.wood);
    p.line(8, y0 + d * 4, 8, y0 + d * 6 + (thrust ? d : 0), "#3a3a44");
    if (o.attacking && Math.floor(f / 5) % 3 === 0) p.set(8, y0 + d * 8, "#ffe48a"); // muzzle flash
  } else {
    // spear
    p.line(9, 0 + thrust, 9, 12 + thrust, UC.wood);
    p.set(9, (o.facing === "down" ? 12 : 0) + thrust, UC.steelL);
    p.set(9, (o.facing === "down" ? 13 : 1) + thrust, UC.steel);
  }
  // legs
  p.rect(4, 11, 1, step ? 1 : 2, UC.leather);
  p.rect(6, 11, 1, step ? 2 : 1, UC.leather);
  // body
  p.rect(3, 7, 5, 4, s.tunic);
  p.rect(7, 7, 1, 4, s.tunicS);
  p.rect(3, 7, 1, 2, s.tunicL);
  p.rect(3, 9, 5, 1, UC.leather);
  p.set(8, 8, UC.skin); // spear hand
  // head + helmet
  p.ellipse(5.5, 4.8, 2.6, 2.6, { c: UC.skin, s: UC.skinS });
  if (s.helmet === "none" && s.hair) p.ellipse(5.5, o.facing === "down" ? 3.6 : 4.4, 2.8, 2.2, { c: s.hair }, -1e9, o.facing === "down" ? 4 : 7);
  if (s.fur) p.rect(3, 7, 5, 1, s.fur);
  if (s.helm) {
    const hw = s.helmShape === "brodie" ? 3.6 : s.helmShape === "stahl" ? 3.2 : 3.0;
    p.ellipse(5.5, 4.2, hw, s.helmShape === "brodie" ? 2.2 : 2.7, s.helm, -1e9, o.facing === "down" ? 4 : 7);
    if (s.helmShape === "stahl") p.rect(3, o.facing === "down" ? 2 : 6, 5, 1, s.helm.s); // flared neck guard
    if (s.helmShape === "brodie") p.rect(2, 4, 7, 1, s.helm.s); // flat brim
  } else if (s.helmet !== "none") p.ellipse(5.5, 4.2, 2.9, 2.6, m, -1e9, o.facing === "down" ? 4 : 6);
  if (s.helmet === "cap") p.rect(3, 2, 5, 2, s.tunicS);
  if (s.crest) p.rect(4, 1, 3, 1, s.crest);
  if (o.facing === "down") {
    p.set(4, 5, UC.ink);
    p.set(6, 5, UC.ink);
  }
  // shield
  if (s.shieldShape === "none") {
    p.rect(2, 8, 1, 2, UC.skin); // free hand
    p.rect(3, 9, 5, 1, "#3a2a1a"); // belt
  } else if (s.shieldShape === "rect") {
    p.rect(0, 6, 3, 6, s.shield);
    p.rect(2, 6, 1, 6, s.shieldS);
    p.set(1, 8, s.emblem);
    p.set(1, 9, s.emblem);
  } else {
    p.ellipse(1.8, 8.5, 2.2, 2.8, { c: s.shield, s: s.shieldS });
    p.set(1, 8, s.emblem);
  }
  p.outline(UC.ink);
  return p;
};

// ---------------------------------------------------------------- top-down cavalry (16 x 15), side-on horse
export const drawCavalry = (o: UnitOpts & { dir?: 1 | -1; white?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(16, 15);
  const gallop = o.walking ? Math.floor(f / 3) % 2 : 0;
  const hc = o.white ? { c: UC.horseWhite, s: UC.horseWhiteS } : { c: UC.horse, s: UC.horseS, l: UC.horseL };
  // legs
  const ly = 11;
  const legs = gallop ? [[3, 1], [5, 3], [10, 3], [12, 1]] : [[4, 2], [5, 2], [11, 2], [12, 2]];
  for (const [x, l] of legs) p.rect(x, ly, 1, l + 1, hc.s ?? hc.c);
  // tail
  p.line(1, 8, 0, 11, UC.horseS);
  // body
  p.ellipse(7.5, 9, 6, 3, hc);
  // neck + head
  p.poly([[11, 9], [13, 4], [15, 5], [14, 10]], hc.c);
  p.ellipse(14, 5, 1.8, 1.4, hc);
  p.set(13, 3, hc.s ?? hc.c); // ear
  p.line(12, 4, 11, 7, UC.horseS); // mane
  // saddle cloth
  p.rect(5, 7, 4, 3, s.tunic);
  p.rect(5, 9, 4, 1, s.tunicS);
  // rider
  p.rect(6, 3, 3, 4, s.tunic);
  p.rect(8, 3, 1, 4, s.tunicS);
  p.ellipse(7.5, 2, 1.8, 1.8, { c: UC.skin });
  if (s.helmet !== "none") p.ellipse(7.5, 1.5, 2, 1.6, metal(s), -1e9, 1.5);
  p.line(9, 5, 15, 1 + (o.attacking && f % 10 < 5 ? 2 : 0), UC.wood); // lance
  p.outline(UC.ink);
  return o.dir === -1 ? p.flipX() : p;
};

// ---------------------------------------------------------------- side-view duel fighter (52 x 44)
export type FighterPose = "idle" | "attack" | "hit" | "block" | "ko";
export const drawFighter = (o: { style: UnitStyle; pose: FighterPose; frame?: number; dir?: 1 | -1; flash?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(52, 44);
  const m = metal(s);
  const bob = o.pose === "idle" ? (Math.floor(f / 8) % 2) : 0;
  const lean = o.pose === "attack" ? 3 : o.pose === "hit" ? -3 : 0;
  const hx = 18 + lean; // hip x
  const hy = 28;

  if (o.pose === "ko") {
    // lying on the ground
    p.ellipse(20, 38, 12, 3, { c: s.tunic, s: s.tunicS });
    p.ellipse(33, 37, 3.5, 3.5, { c: UC.skin, s: UC.skinS });
    p.ellipse(34, 36, 3.8, 3, m, -1e9, 36);
    p.set(33, 37, UC.ink);
    p.set(35, 37, UC.ink);
    p.ellipse(8, 40, 5, 2, { c: s.shield, s: s.shieldS });
    p.outline(UC.ink);
    // stars
    for (const [sx, sy] of [[30, 30], [36, 29], [33, 27]]) p.set(sx + (Math.floor(f / 4) % 2), sy, "#f2c14e");
    return o.dir === -1 ? p.flipX() : p;
  }

  if (s.weapon === "rifle" || s.weapon === "fists") return drawBrawler(o);
  // back leg / front leg
  p.line(hx - 1, hy, hx - 6, 42, UC.leather, 3);
  p.line(hx + 1, hy, hx + 5 + (o.pose === "attack" ? 3 : 0), 42, UC.leather, 3);
  p.rect(hx - 8, 41, 4, 2, UC.ink);
  p.rect(hx + 4 + (o.pose === "attack" ? 3 : 0), 41, 4, 2, UC.ink);
  // sword arm (behind for idle, forward on attack)
  const shX = hx + 1;
  const shY = 17 + bob;
  const handX = o.pose === "attack" ? shX + 15 : o.pose === "block" ? shX + 4 : shX + 8;
  const handY = o.pose === "attack" ? shY + 2 : o.pose === "hit" ? shY - 4 : shY + 6;
  p.line(shX, shY, handX, handY, UC.skin, 3);
  // sword
  const bladeLen = 11;
  const ang = o.pose === "attack" ? 0 : o.pose === "hit" ? -1.9 : -0.9;
  const bx = handX + Math.cos(ang) * bladeLen;
  const by = handY + Math.sin(ang) * bladeLen;
  p.line(handX, handY, bx, by, UC.steelL, 2);
  p.line(handX - 1, handY + 1, handX + 1, handY - 1, UC.bronzeS, 1);
  // torso
  p.ellipse(hx, 21 + bob, 5.5, 8, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  if (s.metal === "steel") for (const y of [16, 19, 22]) p.rect(hx - 4, y + bob, 8, 1, UC.steelS);
  p.rect(hx - 5, 26 + bob, 10, 2, UC.leather);
  // head
  const hdx = hx + 1;
  const hdy = 10 + bob;
  p.ellipse(hdx, hdy, 4.5, 4.8, { c: UC.skin, s: UC.skinS });
  p.set(hdx + 2, hdy - 1, UC.ink); // eye
  p.set(hdx + 4, hdy + 1, UC.skinS); // nose
  p.rect(hdx + 1, hdy + 3, 2, 1, UC.skinS); // mouth
  if (s.helmet !== "none") {
    p.ellipse(hdx, hdy - 1.5, 5.2, 4.6, m, -1e9, hdy - 1);
    p.rect(hdx - 5, hdy - 1, 10, 1, m.s);
    if (s.helmet === "roman") p.rect(hdx - 2, hdy, 2, 5, m.s); // cheek guard
  } else {
    p.ellipse(hdx - 1, hdy - 3, 4.8, 2.6, { c: s.hair ?? "#c26a2a" }, -1e9, hdy - 2); // hair
    p.line(hdx - 5, hdy - 2, hdx - 6, hdy + 4, s.hair ?? "#c26a2a", 2);
  }
  if (s.crest) {
    p.ellipse(hdx - 1, hdy - 7, 5, 2.2, { c: s.crest });
    p.rect(hdx - 6, hdy - 7, 3, 3, s.crest);
  }
  if (s.fur) p.ellipse(hx - 1, 15 + bob, 6, 2.2, { c: s.fur }); // fur collar / cloak
  // shield (front)
  if (s.shieldShape === "none") {
    p.outline(UC.ink);
    if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
    return o.dir === -1 ? p.flipX() : p;
  }
  const sx = hx + 4 + (o.pose === "block" ? 5 : 0) + (o.pose === "attack" ? -2 : 0);
  if (s.shieldShape === "rect") {
    p.rect(sx, 15 + bob, 7, 18, s.emblem); // gold rim
    p.rect(sx + 1, 16 + bob, 5, 16, s.shield);
    p.rect(sx + 4, 16 + bob, 2, 16, s.shieldS);
    p.rect(sx + 1, 23 + bob, 5, 1, s.emblem); // cross band
    p.ellipse(sx + 3.5, 24 + bob, 2, 2, { c: UC.bronzeL, s: UC.bronzeS });
  } else {
    p.ellipse(sx + 3, 23 + bob, 4, 8, { c: s.shield, s: s.shieldS });
    p.ellipse(sx + 3, 23 + bob, 1.6, 2.4, { c: s.emblem });
  }
  p.outline(UC.ink);
  // hit flash
  if (o.flash) {
    for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
  }
  return o.dir === -1 ? p.flipX() : p;
};

// ---------------------------------------------------------------- WWII duel fighter: cartoon brawl (fists), rifle slung on back
const drawBrawler = (o: { style: UnitStyle; pose: FighterPose; frame?: number; dir?: 1 | -1; flash?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(52, 44);
  const helm = s.helm ?? { c: UC.steel, s: UC.steelS };
  const boots = "#3a2a1a";
  const bob = o.pose === "idle" ? Math.floor(f / 8) % 2 : 0;
  const lean = o.pose === "attack" ? 3 : o.pose === "hit" ? -3 : 0;
  const hx = 18 + lean;
  const hy = 28;
  if (o.pose === "ko") {
    p.ellipse(20, 38, 12, 3, { c: s.tunic, s: s.tunicS });
    p.ellipse(33, 37, 3.5, 3.5, { c: UC.skin, s: UC.skinS });
    p.ellipse(37, 40, 4, 2.2, helm); // helmet rolled off
    p.set(33, 37, UC.ink);
    p.set(35, 37, UC.ink);
    p.line(6, 41, 14, 39, UC.wood, 2);
    p.outline(UC.ink);
    for (const [sx, sy] of [[30, 30], [36, 29], [33, 27]]) p.set(sx + (Math.floor(f / 4) % 2), sy, "#f2c14e");
    return o.dir === -1 ? p.flipX() : p;
  }
  // rifle slung across the back
  if (s.weapon === "rifle") {
    p.line(hx - 7, 30 + bob, hx + 3, 12 + bob, UC.wood, 2);
    p.line(hx + 3, 12 + bob, hx + 6, 6 + bob, "#3a3a44", 1);
  }
  // legs + boots
  p.line(hx - 1, hy, hx - 6, 41, s.tunicS, 3);
  p.line(hx + 1, hy, hx + 5 + (o.pose === "attack" ? 3 : 0), 41, s.tunicS, 3);
  p.rect(hx - 8, 40, 5, 3, boots);
  p.rect(hx + 3 + (o.pose === "attack" ? 3 : 0), 40, 5, 3, boots);
  // torso (jacket with belt and pockets)
  p.ellipse(hx, 21 + bob, 5.8, 8, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  p.rect(hx - 5, 25 + bob, 10, 2, boots);
  p.rect(hx - 3, 17 + bob, 2, 2, s.tunicS);
  p.rect(hx + 2, 17 + bob, 2, 2, s.tunicS);
  // arms: guard (idle/block), punch (attack), flail (hit)
  const shX = hx + 2;
  const shY = 16 + bob;
  const fist = (x: number, y: number) => p.ellipse(x, y, 2, 2, { c: UC.skin, s: UC.skinS });
  if (o.pose === "attack") {
    p.line(shX, shY, shX + 17, shY + 1, s.tunic, 3);
    fist(shX + 19, shY + 1);
    p.line(shX - 3, shY + 1, shX + 3, shY + 6, s.tunicS, 3);
    fist(shX + 4, shY + 6);
  } else if (o.pose === "hit") {
    p.line(shX, shY, shX - 3, shY - 8, s.tunic, 3);
    fist(shX - 3, shY - 10);
    p.line(shX - 3, shY + 1, shX - 7, shY - 5, s.tunicS, 3);
    fist(shX - 8, shY - 7);
  } else {
    p.line(shX, shY, shX + 7, shY + 3, s.tunic, 3);
    fist(shX + 8, shY - 1);
    p.line(shX - 3, shY + 1, shX + 3, shY + 5, s.tunicS, 3);
    fist(shX + 5, shY + 2);
  }
  // head + helmet
  const hdx = hx + 1;
  const hdy = 10 + bob;
  p.ellipse(hdx, hdy, 4.5, 4.8, { c: UC.skin, s: UC.skinS });
  p.set(hdx + 2, hdy, UC.ink);
  p.set(hdx + 4, hdy + 1, UC.skinS);
  p.rect(hdx + 1, hdy + 3, 2, 1, UC.skinS);
  if (!s.helm) {
    const hc = s.hair ?? "#3a2a1e";
    p.ellipse(hdx - 1, hdy - 3, 5, 2.8, { c: hc }, -1e9, hdy - 2);
    p.line(hdx - 5, hdy - 2, hdx - 5, hdy + 3, hc, 2);
    if (s.fur) p.ellipse(hx - 1, 15 + bob, 6, 2.2, { c: s.fur });
  } else if (s.helmShape === "brodie") {
    p.ellipse(hdx, hdy - 2.5, 5, 3.5, helm, -1e9, hdy - 2);
    p.rect(hdx - 8, hdy - 2, 16, 2, helm.s);
  } else if (s.helmShape === "stahl") {
    p.ellipse(hdx - 0.5, hdy - 1.5, 5.6, 4.8, helm, -1e9, hdy - 1);
    p.rect(hdx - 7, hdy - 1, 4, 3, helm.s); // flared back
    p.rect(hdx + 3, hdy - 1, 3, 1, helm.s);
  } else {
    p.ellipse(hdx, hdy - 1.5, 5.4, 4.8, helm, -1e9, hdy - 1);
    p.rect(hdx - 5, hdy - 1, 11, 1, helm.s);
    p.line(hdx - 2, hdy, hdx + 2, hdy + 4, "#3a3a44"); // chin strap
  }
  if (helm.l) p.rect(hdx - 2, hdy - 5, 3, 1, helm.l);
  p.outline(UC.ink);
  if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
  return o.dir === -1 ? p.flipX() : p;
};

// ---------------------------------------------------------------- vehicles (top-down, facing up)
export const drawTank = (o: { style: UnitStyle; frame?: number; moving?: boolean; firing?: boolean; rubber?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(14, 20);
  const body = o.rubber ? { c: s.tunicL, s: s.tunic, l: "#e6edc8" } : { c: s.tunic, s: s.tunicS, l: s.tunicL };
  const track = o.rubber ? s.tunic : "#2e2e36";
  // tracks with moving treads
  p.rect(0, 3, 3, 16, track);
  p.rect(11, 3, 3, 16, track);
  const ph = o.moving ? Math.floor(f / 2) % 3 : 0;
  if (!o.rubber) for (let y = 3 + ph; y < 19; y += 3) {
    p.rect(0, y, 3, 1, "#55555f");
    p.rect(11, y, 3, 1, "#55555f");
  }
  // hull
  p.rect(3, 4, 8, 15, body.c);
  p.rect(9, 4, 2, 15, body.s);
  p.rect(3, 4, 8, 1, body.l);
  // turret + barrel
  p.ellipse(7, 12, 3.6, 3.6, body);
  p.rect(6, 0, 2, 9, o.rubber ? body.s : "#3a3a44");
  if (o.firing) p.rect(5, 0, 4, 1, "#ffe48a");
  p.set(6, 11, body.l);
  if (o.rubber) {
    p.set(4, 6, "#ffffff"); // shiny rubber highlights
    p.set(5, 15, "#ffffff");
  }
  p.outline(UC.ink);
  return p;
};

export const drawBoat = (o: { troops: UnitStyle; frame?: number; moving?: boolean; ramp?: boolean }): Pix => {
  const p = new Pix(13, 22);
  const hull = { c: "#7a828c", s: "#555c66", l: "#a2aab4" };
  p.rect(0, 2, 13, 19, hull.c);
  p.rect(11, 2, 2, 19, hull.s);
  p.rect(0, 2, 13, 1, hull.l);
  // open deck with troops (helmets)
  p.rect(2, 5, 9, 12, "#3b3f46");
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    const hx = 3 + c * 3;
    const hy = 6 + r * 3;
    p.rect(hx, hy, 2, 2, o.troops.helm?.c ?? o.troops.tunic);
    p.set(hx, hy, o.troops.helm?.l ?? o.troops.tunicL);
  }
  // ramp at the bow (top), stern with coxswain
  if (o.ramp) p.rect(1, 0, 11, 3, hull.s);
  else p.rect(1, 1, 11, 2, "#8a929c");
  p.rect(5, 18, 3, 2, "#2e2e36");
  p.outline(UC.ink);
  return p;
};

export const drawShip = (o: { frame?: number; firing?: boolean }): Pix => {
  const p = new Pix(58, 15);
  const hull = { c: "#8a919b", s: "#5f6670", l: "#b4bbc4" };
  p.poly([[0, 7], [6, 2], [50, 2], [57, 7], [50, 12], [6, 12]], hull.c);
  p.rect(6, 10, 44, 2, hull.s);
  p.rect(6, 2, 44, 1, hull.l);
  // superstructure + funnels
  p.rect(22, 4, 14, 6, "#a3aab3");
  p.rect(36, 5, 4, 4, "#4a4f57");
  p.rect(26, 3, 4, 2, "#c9ced6");
  // gun turrets with barrels pointing up (towards the coast)
  for (const tx of [10, 16, 44]) {
    p.ellipse(tx, 7, 2.4, 2.4, { c: "#6b727c", s: "#4a4f57" });
    p.rect(tx, 0, 1, 6, "#2e2e36");
  }
  if (o.firing) for (const tx of [10, 16, 44]) p.rect(tx - 1, 0, 3, 1, "#ffe48a");
  p.outline(UC.ink);
  return p;
};

export const drawPlane = (o: { frame?: number; color?: string }): Pix => {
  const p = new Pix(24, 18);
  const c = o.color ?? "#6f7a3c";
  const f = o.frame ?? 0;
  // fuselage (nose up), wings, tail
  p.rect(11, 1, 3, 16, c);
  p.rect(1, 6, 22, 3, c);
  p.rect(7, 15, 10, 2, c);
  p.rect(1, 8, 22, 1, "#3e4724");
  p.rect(12, 2, 1, 4, "#9ec6e8"); // cockpit
  // white invasion stripes on the wings
  p.rect(4, 6, 1, 3, "#ffffff");
  p.rect(6, 6, 1, 3, "#ffffff");
  p.rect(17, 6, 1, 3, "#ffffff");
  p.rect(19, 6, 1, 3, "#ffffff");
  // spinning propellers
  const spin = Math.floor(f / 2) % 2;
  for (const ex of [6, 18]) {
    p.rect(ex - 1, 5, 3, 1, "#4a4f57");
    p.rect(ex - 2 + spin, 4, 2 + spin * 2 - spin, 1, "#c9ced6");
  }
  p.outline(UC.ink);
  return p;
};

// ---------------------------------------------------------------- giant (20 x 26), top-down-ish front view with a log club
export const drawGiant = (o: { frame?: number; walking?: boolean; attacking?: boolean }): Pix => {
  const f = o.frame ?? 0;
  const p = new Pix(22, 26);
  const fur = { c: "#7a5a3a", s: "#5a4028", l: "#9c7a52" };
  const skin = { c: "#d8a888", s: "#b08068" };
  const step = o.walking ? Math.floor(f / 6) % 2 : 0;
  const swing = o.attacking && Math.floor(f / 8) % 2 === 0;
  p.rect(6, 20, 3, step ? 5 : 6, skin.s);
  p.rect(13, 20, 3, step ? 6 : 5, skin.s);
  p.ellipse(11, 14, 7, 8, fur);
  p.ellipse(11, 5, 4.2, 4, skin);
  p.ellipse(11, 3, 4.5, 2.4, { c: "#6b4a30" }, -1e9, 4); // shaggy hair
  p.set(9, 6, UC.ink);
  p.set(13, 6, UC.ink);
  p.rect(3, 10, 3, 8, skin.c); // arms
  p.rect(16, 10, 3, 8, skin.c);
  // log club
  if (swing) p.line(18, 12, 21, 1, UC.wood, 3);
  else p.line(18, 17, 21, 25, UC.wood, 3);
  p.outline(UC.ink);
  return p;
};
