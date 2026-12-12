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
  helmShape?: "m1" | "brodie" | "stahl" | "boonie";
  weapon?: "spear" | "rifle";
  // optional HD duel details (see drawFighterHD)
  cape?: string;
  beard?: string;
  hair?: string;
  greaves?: boolean;
  trousers?: boolean;
  duelWeapon?: "sword" | "spear";
  armor?: "muscle" | "bands" | "scale" | "linen";
};

export const STYLES: Record<string, UnitStyle> = {
  rome: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#9e2a1f", shieldS: "#6a1a12", emblem: "#f2c14e", helmet: "roman", metal: "steel", shieldShape: "rect", crest: "#c8392b", cape: "#7a1f17", greaves: true, duelWeapon: "sword", armor: "bands" },
  carthage: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#e8dcc0", shieldS: "#b8a888", emblem: "#3d6fd9", helmet: "round", metal: "bronze", shieldShape: "round" },
  celt: { tunic: "#3aa35b", tunicS: "#1f6635", tunicL: "#8be0a4", shield: "#3aa35b", shieldS: "#1f6635", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  persia: { tunic: "#7d4bc4", tunicS: "#4a2a7a", tunicL: "#c4a3ff", shield: "#e0b62e", shieldS: "#8a6d12", emblem: "#7d4bc4", helmet: "cap", metal: "bronze", shieldShape: "round", beard: "#1b1b24", trousers: true, duelWeapon: "spear", armor: "scale" },
  greek: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#d8a24a", shieldS: "#9c6b25", emblem: "#1b1b24", helmet: "round", metal: "bronze", shieldShape: "round", crest: "#1b1b24", cape: "#7a1f17", beard: "#5a3a22", greaves: true, duelWeapon: "spear", armor: "muscle" },
  gaul: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#3d6fd9", shieldS: "#22408a", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  us: { tunic: "#6f7a3c", tunicS: "#4a5228", tunicL: "#97a35a", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#5d6b35", s: "#3e4724", l: "#7f8d4e" }, helmShape: "m1", weapon: "rifle" },
  brit: { tunic: "#9a8550", tunicS: "#6a5a32", tunicL: "#c0ab72", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#6b6a3e", s: "#4a4928", l: "#8c8b58" }, helmShape: "brodie", weapon: "rifle" },
  wehr: { tunic: "#7c8576", tunicS: "#525a4e", tunicL: "#a3ab9c", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#5f665c", s: "#40463e", l: "#848b80" }, helmShape: "stahl", weapon: "rifle" },
  // Vietnam (Cu Chi): US infantry (olive, M1 helmet) and Viet Cong (dark clothes, soft bush hat)
  usv: { tunic: "#5f6e3a", tunicS: "#3f4a25", tunicL: "#7d8d50", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#55633a", s: "#3a4426", l: "#76854f" }, helmShape: "m1", weapon: "rifle", trousers: true },
  vc: { tunic: "#2e2e38", tunicS: "#1c1c24", tunicL: "#4a4a58", shield: "#000", shieldS: "#000", emblem: "#000", helmet: "round", metal: "steel", shieldShape: "none", helm: { c: "#6b6a4a", s: "#4a4930", l: "#8c8b62" }, helmShape: "boonie", weapon: "rifle", trousers: true },
  // Troy episode: Achaeans (blue) vs Trojans (red), detailed duel looks
  achaean: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#22408a", shieldS: "#16295a", emblem: "#f2c14e", helmet: "round", metal: "bronze", shieldShape: "round", crest: "#1b1b24", cape: "#2f4385", beard: "#5a3a22", greaves: true, duelWeapon: "spear", armor: "muscle" },
  trojan: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#9e2a1f", shieldS: "#6a1a12", emblem: "#f2c14e", helmet: "round", metal: "bronze", shieldShape: "round", crest: "#f2c14e", cape: "#7a1f17", beard: "#2a1a10", hair: "#2a1a10", greaves: true, duelWeapon: "sword", armor: "scale" },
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
  if (s.helm) {
    const hw = s.helmShape === "brodie" ? 3.6 : s.helmShape === "stahl" ? 3.2 : 3.0;
    p.ellipse(5.5, 4.2, hw, s.helmShape === "brodie" ? 2.2 : 2.7, s.helm, -1e9, o.facing === "down" ? 4 : 7);
    if (s.helmShape === "stahl") p.rect(3, o.facing === "down" ? 2 : 6, 5, 1, s.helm.s); // flared neck guard
    if (s.helmShape === "brodie") p.rect(2, 4, 7, 1, s.helm.s); // flat brim
    if (s.helmShape === "boonie") p.rect(2, o.facing === "down" ? 5 : 3, 7, 1, s.helm.s); // soft brim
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

  if (s.weapon === "rifle") return drawBrawler(o);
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
    p.ellipse(hdx - 1, hdy - 3, 4.8, 2.6, { c: "#c26a2a" }, -1e9, hdy - 2); // hair
    p.line(hdx - 5, hdy - 2, hdx - 6, hdy + 4, "#c26a2a", 2);
  }
  if (s.crest) {
    p.ellipse(hdx - 1, hdy - 7, 5, 2.2, { c: s.crest });
    p.rect(hdx - 6, hdy - 7, 3, 3, s.crest);
  }
  // shield (front)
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
  p.line(hx - 7, 30 + bob, hx + 3, 12 + bob, UC.wood, 2);
  p.line(hx + 3, 12 + bob, hx + 6, 6 + bob, "#3a3a44", 1);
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
  if (s.helmShape === "brodie") {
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

// ================================================================ HD duel fighter (104 x 88, drawn at 0.5 scale)
// Twice the pixel density of the board sprites: faces with eyes/brows/beards, real armour, capes, greaves,
// sandals, crested helmets, spear or sword, shield with rim and emblem, an attack smear.
export type HDLook = {
  cape?: string;
  beard?: string;
  hair?: string;
  greaves?: boolean;
  trousers?: boolean;
  duelWeapon?: "sword" | "spear";
  armor?: "muscle" | "bands" | "scale" | "linen";
};

const scale2 = (src: Pix): Pix => {
  const out = new Pix(src.w * 2, src.h * 2);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) out.d[y * out.w + x] = src.d[(y >> 1) * src.w + (x >> 1)];
  return out;
};

export const drawFighterHD = (o: { style: UnitStyle & HDLook; pose: FighterPose; frame?: number; dir?: 1 | -1; flash?: boolean }): Pix => {
  const s = o.style;
  if (s.weapon === "rifle") return drawBrawlerHD(o);
  const f = o.frame ?? 0;
  const pose = o.pose;
  const p = new Pix(104, 88);
  const m = metal(s);
  const skin = { c: UC.skin, s: UC.skinS, l: "#fbe0c2" };
  const hair = s.hair ?? "#5a3a22";
  const finish = () => {
    p.outline(UC.ink);
    if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
    return o.dir === -1 ? p.flipX() : p;
  };

  if (pose === "ko") {
    if (s.cape) p.ellipse(40, 82, 24, 4, { c: s.cape });
    p.ellipse(44, 79, 22, 6, { c: s.tunic, s: s.tunicS, l: s.tunicL });
    if (s.metal === "bronze") p.ellipse(46, 77, 14, 4, m);
    p.line(22, 80, 8, 84, s.trousers ? s.tunicS : UC.skin, 5);
    p.line(30, 82, 14, 86, s.trousers ? s.tunicS : UC.skin, 5);
    p.ellipse(72, 78, 7, 7, skin);
    if (s.beard) p.ellipse(75, 82, 5, 3, { c: s.beard });
    p.line(70, 76, 73, 79, UC.ink); // x-eyes
    p.line(73, 76, 70, 79, UC.ink);
    p.ellipse(88, 82, 6, 4, m); // helmet rolled away
    if (s.crest) p.ellipse(88, 77, 6, 2, { c: s.crest });
    p.ellipse(16, 78, 9, 6, { c: s.shield, s: s.shieldS });
    p.ellipse(16, 78, 3, 2, { c: s.emblem });
    p.line(36, 72, 60, 64, UC.wood, 2); // dropped weapon
    p.outline(UC.ink);
    for (let k = 0; k < 3; k++) {
      const a = f * 0.4 + (k * Math.PI * 2) / 3;
      p.rect(72 + Math.cos(a) * 9, 64 + Math.sin(a) * 3, 2, 2, "#f2c14e");
    }
    return o.dir === -1 ? p.flipX() : p;
  }

  const breathe = pose === "idle" ? Math.floor(f / 8) % 2 : 0;
  const lean = pose === "attack" ? 7 : pose === "hit" ? -7 : pose === "block" ? 2 : 0;
  const hx = 38 + lean;
  const hy = 56;
  const ty = 39 + breathe;
  const legC = s.trousers ? s.tunicS : UC.skin;
  const legS = s.trousers ? UC.ink : UC.skinS;

  // cape behind the body, flutters
  if (s.cape) {
    const fl = Math.round(Math.sin(f * 0.45) * 2);
    p.poly([[hx - 2, ty - 13], [hx + 3, ty - 12], [hx - 6, ty + 22], [hx - 18 + fl, ty + 24 + fl], [hx - 14 + fl, ty + 4]], s.cape);
    p.line(hx - 4, ty - 10, hx - 15 + fl, ty + 22, UC.ink);
  }

  // legs: thigh + shin, greaves, sandals/boots
  const leg = (kx: number, ky: number, fx: number, back: boolean) => {
    p.line(hx + (back ? -3 : 3), hy, kx, ky, back ? legS : legC, 6);
    p.line(kx, ky, fx, 83, back ? legS : legC, 5);
    if (s.greaves) p.line(kx + (fx - kx) * 0.15, ky + 2, fx - (fx - kx) * 0.1, 80, back ? m.s : m.c, 4);
    if (s.greaves && !back) p.line(kx + 1, ky + 3, fx, 79, m.l);
    p.rect(fx - 4, 83, 10, 3, s.trousers ? "#3a2a1a" : UC.leather);
    if (!s.trousers) p.line(fx - 2, 80, fx + 2, 83, UC.leather);
  };
  const atk = pose === "attack";
  const hit = pose === "hit";
  leg(hx - 8 + (hit ? -3 : 0), hy + 13, hx - 13 + (hit ? -4 : 0), true);
  leg(hx + 8 + (atk ? 5 : 0), hy + 12 - (atk ? 1 : 0), hx + 12 + (atk ? 10 : 0) + (hit ? -4 : 0), false);

  // skirt strips (pteruges)
  for (let k = 0; k < 6; k++) {
    const c = k % 2 ? s.tunic : s.armor === "scale" || s.armor === "linen" ? s.tunicS : UC.leather;
    p.rect(hx - 11 + k * 4, hy - 5, 3, 11, c);
    p.rect(hx - 11 + k * 4, hy + 5, 3, 1, k % 2 ? s.tunicS : UC.ink);
  }

  // torso + armour
  p.ellipse(hx, ty, 11, 16, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  if (s.armor === "muscle" || (!s.armor && s.metal === "bronze")) {
    p.ellipse(hx + 1, ty - 2, 10, 13, m);
    p.line(hx - 5, ty - 6, hx, ty - 3, m.s);
    p.line(hx + 1, ty - 3, hx + 7, ty - 6, m.s);
    for (const yy of [2, 6, 10]) {
      p.set(hx - 1, ty + yy, m.s);
      p.set(hx + 3, ty + yy, m.s);
    }
    p.set(hx - 3, ty - 9, m.l);
    p.set(hx - 2, ty - 10, m.l);
  } else if (s.armor === "bands" || (!s.armor && s.metal === "steel")) {
    for (let i = 0; i < 5; i++) {
      p.rect(hx - 9, ty - 9 + i * 4, 19, 3, m.c);
      p.rect(hx - 9, ty - 7 + i * 4, 19, 1, m.s);
      p.set(hx - 7, ty - 9 + i * 4, m.l);
    }
    p.ellipse(hx + 1, ty - 12, 8, 4, m);
  } else if (s.armor === "scale") {
    for (let yy = -10; yy < 12; yy += 3)
      for (let xx = -8; xx < 10; xx += 3) {
        const ox = (yy / 3) % 2 ? 1 : 0;
        p.set(hx + xx + ox, ty + yy, m.c);
        p.set(hx + xx + ox, ty + yy + 1, m.s);
      }
  } else {
    p.rect(hx - 8, ty - 10, 17, 18, "#efe6cf");
    p.rect(hx + 6, ty - 10, 3, 18, "#c9bd9c");
    p.rect(hx - 8, ty - 2, 17, 2, s.tunic);
  }
  p.rect(hx - 11, hy - 8, 22, 3, UC.leather);
  p.rect(hx, hy - 8, 3, 3, UC.bronzeL);

  // head
  const hdx = hx + 4 + (atk ? 2 : hit ? -5 : 0);
  const hdy = 18 + breathe + (hit ? -1 : 0);
  p.rect(hdx - 3, hdy + 7, 7, 6, UC.skinS);
  p.ellipse(hdx - 2, hdy - 3, 8, 6, { c: hair }, -1e9, hdy);
  p.ellipse(hdx, hdy, 8, 9, skin);
  p.ellipse(hdx - 3, hdy + 1, 2, 3, { c: UC.skinS });
  if (s.beard) {
    p.ellipse(hdx + 1, hdy + 6, 7, 5, { c: s.beard }, hdy + 3);
    p.rect(hdx + 3, hdy + 3, 5, 1, s.beard); // moustache
  }
  // eye + brow
  if (hit) {
    p.line(hdx + 3, hdy - 2, hdx + 6, hdy, UC.ink);
    p.line(hdx + 3, hdy + 1, hdx + 6, hdy, UC.ink);
  } else {
    p.rect(hdx + 3, hdy - 1, 4, 3, UC.white);
    p.rect(hdx + 5, hdy - 1, 2, 2, UC.ink);
    if (atk || pose === "block") p.line(hdx + 2, hdy - 4, hdx + 7, hdy - 2, s.beard ?? hair);
    else p.line(hdx + 2, hdy - 3, hdx + 7, hdy - 3, s.beard ?? hair);
  }
  p.rect(hdx + 7, hdy, 2, 3, UC.skinS); // nose
  p.set(hdx + 8, hdy + 1, skin.c);
  if (atk || hit) p.rect(hdx + 4, hdy + 5, 3, 2, "#5a1a22");
  else p.line(hdx + 4, hdy + 5, hdx + 6, hdy + 5, s.beard ? "#3a2414" : UC.skinS);

  // helmet
  if (s.helmet === "roman") {
    p.ellipse(hdx, hdy - 3, 9, 8, m, -1e9, hdy - 2);
    p.rect(hdx - 9, hdy - 3, 18, 2, m.l);
    p.rect(hdx + 1, hdy - 1, 4, 9, m.c);
    p.rect(hdx + 4, hdy - 1, 1, 9, m.s);
    p.poly([[hdx - 9, hdy - 3], [hdx - 4, hdy - 3], [hdx - 7, hdy + 4], [hdx - 12, hdy + 3]], m.s);
    if (s.crest) {
      p.ellipse(hdx, hdy - 14, 3, 5, { c: s.crest });
      p.rect(hdx - 1, hdy - 11, 2, 3, m.s);
    }
  } else if (s.helmet === "round") {
    p.ellipse(hdx, hdy - 3, 9.5, 8, m, -1e9, hdy - 1);
    p.rect(hdx - 10, hdy - 2, 5, 7, m.c); // neck guard
    p.rect(hdx + 1, hdy - 1, 3, 7, m.c); // cheek piece
    p.rect(hdx + 6, hdy - 2, 2, 5, m.s); // nasal
    p.rect(hdx - 8, hdy - 4, 16, 1, m.l);
    if (s.crest) {
      p.rect(hdx - 1, hdy - 12, 2, 3, m.s);
      p.ellipse(hdx - 3, hdy - 13, 11, 4, { c: s.crest });
      for (let k = -10; k < 6; k += 3) p.set(hdx + k, hdy - 15, UC.white);
      p.rect(hdx - 14, hdy - 13, 3, 6, s.crest); // horsehair tail
    }
  } else if (s.helmet === "cap") {
    p.ellipse(hdx - 1, hdy - 4, 9, 7, { c: s.tunic, s: s.tunicS, l: s.tunicL }, -1e9, hdy - 1);
    p.rect(hdx - 8, hdy - 1, 5, 11, s.tunicS);
    p.rect(hdx - 9, hdy - 3, 18, 2, s.emblem);
  }

  // weapon arm
  const shX = hx + 3;
  const shY = ty - 10;
  const [ex, ey, hx2, hy2] =
    atk ? [shX + 12, shY - 1, shX + 25, shY - 2]
    : pose === "block" ? [shX + 6, shY + 6, shX + 12, shY - 2]
    : hit ? [shX - 2, shY - 8, shX - 6, shY - 16]
    : [shX + 7, shY + 8, shX + 15, shY + 3];
  if (atk) {
    // swing smear
    for (let t = 0; t < 1; t += 0.04) {
      const a = -1.6 + t * 1.5;
      p.rect(shX + Math.cos(a) * 30, shY + Math.sin(a) * 30, 2, 2, t > 0.6 ? "#fff3c4" : "#ffe9a0");
    }
  }
  p.line(shX, shY, ex, ey, UC.skinS, 5);
  p.line(ex, ey, hx2, hy2, UC.skin, 5);
  p.line(ex + 2, ey + 1, hx2 - 1, hy2 + 1, UC.leather, 3); // bracer
  const weapon = s.duelWeapon ?? (s.helmet === "roman" ? "sword" : "spear");
  if (weapon === "spear") {
    const ang = atk ? 0 : pose === "block" ? -1.2 : hit ? -2.3 : -0.35;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const back = atk ? 14 : 22;
    const fwd = atk ? 38 : 30;
    p.line(hx2 - ca * back, hy2 - sa * back, hx2 + ca * fwd, hy2 + sa * fwd, UC.wood, 2);
    p.line(hx2 - ca * back, hy2 - sa * back + 1, hx2 + ca * fwd, hy2 + sa * fwd + 1, "#7a4a28");
    p.line(hx2 + ca * fwd, hy2 + sa * fwd, hx2 + ca * (fwd + 7), hy2 + sa * (fwd + 7), m.l, 3);
    p.set(hx2 + ca * (fwd + 8), hy2 + sa * (fwd + 8), m.c);
  } else {
    const ang = atk ? 0 : pose === "block" ? -1.4 : hit ? -2.4 : -0.9;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    p.line(hx2, hy2, hx2 + ca * 22, hy2 + sa * 22, UC.steelL, 3);
    p.line(hx2 + ca * 2, hy2 + sa * 2 + 1, hx2 + ca * 20, hy2 + sa * 20 + 1, UC.steel);
    p.line(hx2 - sa * 4, hy2 + ca * 4, hx2 + sa * 4, hy2 - ca * 4, UC.bronze, 2);
    p.ellipse(hx2 - ca * 3, hy2 - sa * 3, 1.6, 1.6, { c: UC.bronzeL });
  }
  p.ellipse(hx2, hy2, 2.6, 2.6, skin);

  // shield in front
  const sx = hx + 9 + (pose === "block" ? 10 : 0) + (atk ? -6 : 0) + (hit ? -5 : 0);
  const sy = ty + 3 + (pose === "block" ? -6 : 0) + (hit ? 4 : 0);
  if (s.shieldShape === "round") {
    p.ellipse(sx, sy, 8.5, 17, { c: m.c, s: m.s, l: m.l });
    p.ellipse(sx + 0.5, sy, 6.5, 15, { c: s.shield, s: s.shieldS });
    p.ellipse(sx + 1, sy, 2.5, 5, { c: s.emblem });
    p.rect(sx, sy - 9, 2, 4, s.emblem);
    p.rect(sx, sy + 6, 2, 4, s.emblem);
    p.set(sx - 3, sy - 10, UC.white);
  } else if (s.shieldShape === "rect") {
    p.rect(sx - 5, sy - 17, 11, 34, s.emblem);
    p.rect(sx - 4, sy - 16, 9, 32, s.shield);
    p.rect(sx + 3, sy - 16, 2, 32, s.shieldS);
    p.line(sx - 3, sy - 12, sx + 2, sy - 4, s.emblem);
    p.line(sx - 3, sy + 12, sx + 2, sy + 4, s.emblem);
    p.ellipse(sx, sy, 3, 3, { c: UC.bronzeL, s: UC.bronzeS });
  }
  return finish();
};

// ================================================================ board pieces for Troy
/** Ancient galley seen from above, bow up: hull, square sail, oars that row. */
export const drawGalley = (o: { frame?: number; moving?: boolean; sail?: string }): Pix => {
  const f = o.frame ?? 0;
  const p = new Pix(22, 36);
  const hull = { c: "#8a5a34", s: "#5e3b20", l: "#b07a4c" };
  p.poly([[11, 0], [17, 8], [17, 30], [14, 35], [8, 35], [5, 30], [5, 8]], hull.c);
  p.rect(14, 8, 3, 22, hull.s);
  p.rect(7, 9, 8, 21, "#c9935a"); // deck
  for (let y = 11; y < 30; y += 3) p.rect(7, y, 8, 1, "#a8743e");
  p.set(11, 1, "#f2c14e"); // bow ornament
  // oars
  const ph = o.moving ? Math.floor(f / 3) % 2 : 0;
  for (let y = 11; y < 30; y += 4) {
    p.line(4, y, 0, y + (ph ? 2 : -1), UC.woodL);
    p.line(18, y, 21, y + (ph ? 2 : -1), UC.woodL);
  }
  // mast + square sail (seen from above as a bar with billow)
  p.rect(3, 15, 16, 3, o.sail ?? "#efe6cf");
  p.rect(3, 17, 16, 1, "#c9bd9c");
  p.rect(10, 14, 2, 5, "#5e3b20");
  p.outline(UC.ink);
  return p;
};

/** The wooden horse on a wheeled platform, side view. */
export const drawWoodHorse = (o: { frame?: number; moving?: boolean; hatch?: boolean }): Pix => {
  const f = o.frame ?? 0;
  const p = new Pix(34, 34);
  const w = { c: "#b07a4c", s: "#7a4f2c", l: "#d29a5e" };
  p.rect(2, 26, 30, 3, "#6b4428"); // platform
  for (const wx of [6, 16, 27]) {
    p.ellipse(wx, 31, 2.6, 2.6, { c: "#5e3b20", l: "#8a5a34" });
    const spoke = Math.floor(f / 3) % 2;
    p.set(wx + (spoke ? 1 : 0), 31 + (spoke ? 0 : 1), "#2a1a10");
  }
  // legs
  for (const lx of [8, 12, 21, 25]) p.rect(lx, 18, 3, 8, w.s);
  // body
  p.ellipse(16, 15, 11, 6, w);
  for (let x = 7; x < 26; x += 3) p.rect(x, 10, 1, 10, w.s); // planks
  // neck + head
  p.poly([[23, 13], [26, 3], [31, 3], [29, 12]], w.c);
  p.ellipse(30, 4, 3.5, 2.6, w);
  p.rect(25, 0, 2, 3, w.s); // ears
  p.line(24, 3, 22, 11, "#5e3b20", 2); // mane
  p.set(31, 3, UC.ink); // eye
  p.line(3, 12, 1, 22, "#5e3b20", 2); // tail
  if (o.hatch) p.rect(13, 19, 6, 3, "#1b1b24");
  p.outline(UC.ink);
  return p;
};


/** HD modern-war fighter: cartoon brawl with fists (rifle slung on the back), uniform details, helmet/hat types. */
const drawBrawlerHD = (o: { style: UnitStyle; pose: FighterPose; frame?: number; dir?: 1 | -1; flash?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const pose = o.pose;
  const p = new Pix(104, 88);
  const helm = s.helm ?? { c: UC.steel, s: UC.steelS, l: UC.steelL };
  const boots = "#2a1e14";
  const skin = { c: UC.skin, s: UC.skinS, l: "#fbe0c2" };
  const finish = () => {
    p.outline(UC.ink);
    if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
    return o.dir === -1 ? p.flipX() : p;
  };
  const hatAt = (cx: number, cy: number) => {
    if (s.helmShape === "boonie") {
      p.ellipse(cx, cy - 3, 8, 6, helm, -1e9, cy - 1);
      p.rect(cx - 12, cy - 2, 24, 3, helm.s);
      p.rect(cx - 12, cy - 2, 24, 1, helm.c);
      p.rect(cx - 7, cy - 4, 14, 1, helm.s); // band
    } else if (s.helmShape === "brodie") {
      p.ellipse(cx, cy - 4, 8, 5, helm, -1e9, cy - 2);
      p.rect(cx - 14, cy - 3, 28, 3, helm.s);
    } else {
      p.ellipse(cx, cy - 3, 10, 9, helm, -1e9, cy - 1);
      p.rect(cx - 10, cy - 2, 20, 2, helm.s);
      for (let k = -7; k < 8; k += 3) p.set(cx + k, cy - 7 + (k % 2), helm.l ?? helm.c); // net texture
      p.line(cx - 3, cy, cx + 3, cy + 8, "#2a2a30"); // chin strap
    }
  };
  if (pose === "ko") {
    p.ellipse(44, 79, 22, 6, { c: s.tunic, s: s.tunicS, l: s.tunicL });
    p.line(22, 80, 6, 84, s.tunicS, 6);
    p.rect(2, 82, 8, 4, boots);
    p.ellipse(72, 78, 7, 7, skin);
    p.line(70, 76, 73, 79, UC.ink);
    p.line(73, 76, 70, 79, UC.ink);
    p.ellipse(88, 82, 7, 4, helm);
    p.line(30, 70, 58, 66, UC.wood, 2);
    p.outline(UC.ink);
    for (let k = 0; k < 3; k++) {
      const a = f * 0.4 + (k * Math.PI * 2) / 3;
      p.rect(72 + Math.cos(a) * 9, 64 + Math.sin(a) * 3, 2, 2, "#f2c14e");
    }
    return o.dir === -1 ? p.flipX() : p;
  }
  const atk = pose === "attack";
  const hit = pose === "hit";
  const breathe = pose === "idle" ? Math.floor(f / 8) % 2 : 0;
  const hx = 38 + (atk ? 7 : hit ? -7 : 0);
  const hy = 56;
  const ty = 39 + breathe;
  // rifle on the back
  p.line(hx - 14, ty + 14, hx + 4, ty - 18, UC.wood, 3);
  p.line(hx + 4, ty - 18, hx + 9, ty - 27, "#3a3a44", 2);
  p.line(hx - 6, ty - 10, hx + 6, ty + 8, "#5a4a32"); // sling
  // legs (trousers) + boots
  const leg = (kx: number, ky: number, fx: number, back: boolean) => {
    p.line(hx + (back ? -3 : 3), hy, kx, ky, back ? s.tunicS : s.tunic, 7);
    p.line(kx, ky, fx, 80, back ? s.tunicS : s.tunic, 6);
    p.rect(fx - 4, 79, 11, 6, boots);
    p.rect(fx - 4, 79, 11, 1, "#4a3828");
  };
  leg(hx - 8 + (hit ? -3 : 0), hy + 13, hx - 13 + (hit ? -4 : 0), true);
  leg(hx + 8 + (atk ? 5 : 0), hy + 12, hx + 12 + (atk ? 10 : 0) + (hit ? -4 : 0), false);
  // jacket with pockets, belt with pouches
  p.ellipse(hx, ty, 12, 17, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  p.rect(hx - 6, ty - 8, 5, 4, s.tunicS);
  p.rect(hx + 2, ty - 8, 5, 4, s.tunicS);
  p.rect(hx - 6, ty - 8, 5, 1, s.tunicL);
  p.rect(hx + 2, ty - 8, 5, 1, s.tunicL);
  p.line(hx + 1, ty - 14, hx + 1, ty + 12, s.tunicS); // button line
  p.rect(hx - 12, hy - 8, 24, 4, "#3a3020");
  for (const bx of [-9, -3, 4]) p.rect(hx + bx, hy - 9, 4, 5, "#4f4430");
  // arms + fists
  const shX = hx + 3;
  const shY = ty - 10;
  const fist = (x: number, y: number) => p.ellipse(x, y, 3.5, 3.5, skin);
  const arm = (ax: number, ay: number, ex: number, ey: number, fx: number, fy: number, back: boolean) => {
    p.line(ax, ay, ex, ey, back ? s.tunicS : s.tunic, 6);
    p.line(ex, ey, fx, fy, back ? s.tunicS : s.tunic, 5);
    fist(fx, fy);
  };
  if (atk) {
    arm(shX - 6, shY + 2, shX + 2, shY + 10, shX + 8, shY + 6, true);
    arm(shX, shY, shX + 14, shY - 1, shX + 30, shY - 2, false);
    for (let k = 0; k < 4; k++) p.rect(shX + 12 - k * 5, shY - 6 + (k % 2) * 8, 5, 1, "#fff3c4"); // punch lines
  } else if (hit) {
    arm(shX - 6, shY + 2, shX - 10, shY - 6, shX - 12, shY - 16, true);
    arm(shX, shY, shX - 2, shY - 10, shX - 6, shY - 20, false);
  } else if (pose === "block") {
    arm(shX - 6, shY + 2, shX + 4, shY + 4, shX + 10, shY - 8, true);
    arm(shX, shY, shX + 8, shY + 4, shX + 14, shY - 6, false);
  } else {
    arm(shX - 6, shY + 2, shX + 4, shY + 8, shX + 12, shY, true);
    arm(shX, shY, shX + 9, shY + 8, shX + 18, shY - 2, false);
  }
  // head
  const hdx = hx + 4 + (atk ? 2 : hit ? -5 : 0);
  const hdy = 18 + breathe + (hit ? -1 : 0);
  p.rect(hdx - 3, hdy + 7, 7, 6, UC.skinS);
  p.ellipse(hdx, hdy, 8, 9, skin);
  p.ellipse(hdx - 3, hdy + 1, 2, 3, { c: UC.skinS });
  if (hit) {
    p.line(hdx + 3, hdy - 2, hdx + 6, hdy, UC.ink);
    p.line(hdx + 3, hdy + 1, hdx + 6, hdy, UC.ink);
  } else {
    p.rect(hdx + 3, hdy - 1, 4, 3, UC.white);
    p.rect(hdx + 5, hdy - 1, 2, 2, UC.ink);
    p.line(hdx + 2, hdy - (atk ? 4 : 3), hdx + 7, hdy - (atk ? 2 : 3), "#3a2414");
  }
  p.rect(hdx + 7, hdy, 2, 3, UC.skinS);
  if (atk || hit) p.rect(hdx + 4, hdy + 5, 3, 2, "#5a1a22");
  else p.line(hdx + 4, hdy + 5, hdx + 6, hdy + 5, UC.skinS);
  hatAt(hdx, hdy - 2);
  return finish();
};

/** Helicopter seen from above, nose up: cabin, tail boom, spinning main rotor. */
export const drawHeli = (o: { frame?: number; color?: string }): Pix => {
  const f = o.frame ?? 0;
  const c = o.color ?? "#5f6e3a";
  const p = new Pix(30, 34);
  p.ellipse(15, 11, 5, 7, { c, s: "#3f4a25", l: "#7d8d50" });
  p.rect(13, 4, 4, 3, "#9ec6e8"); // windscreen
  p.rect(14, 17, 2, 13, c); // tail boom
  p.rect(11, 29, 8, 2, c); // tail rotor bar
  p.rect(9, 9, 2, 6, "#3f4a25"); // skids
  p.rect(19, 9, 2, 6, "#3f4a25");
  p.outline(UC.ink);
  // rotor blur (drawn after outline: light, no outline)
  const a = (f % 4) * (Math.PI / 4);
  for (let k = -14; k <= 14; k++) {
    p.set(15 + Math.cos(a) * k, 11 + Math.sin(a) * k, "#c9ced6");
    p.set(15 + Math.cos(a + Math.PI / 2) * k * 0.9, 11 + Math.sin(a + Math.PI / 2) * k * 0.9, "#9aa0aa");
  }
  p.set(15, 11, "#2a2a30");
  return p;
};
