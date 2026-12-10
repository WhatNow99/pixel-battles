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
  helmet: "roman" | "round" | "cap" | "none" | "brodie" | "m1" | "stahl";
  metal: "steel" | "bronze";
  shieldShape: "rect" | "round";
  crest?: string;
  /** "modern": rifle instead of spear/sword, no shield, olive kit (WW1/WW2 episodes). */
  era?: "modern";
  /** helmet colour for modern units */
  helm?: { c: string; s: string; l: string };
};

const OLIVE = { c: "#6b7a3c", s: "#4a5528", l: "#8e9e58" };
const FIELDGREY = { c: "#6f747c", s: "#4a4e55", l: "#9aa0a8" };

export const STYLES: Record<string, UnitStyle> = {
  rome: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#9e2a1f", shieldS: "#6a1a12", emblem: "#f2c14e", helmet: "roman", metal: "steel", shieldShape: "rect", crest: "#c8392b" },
  carthage: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#e8dcc0", shieldS: "#b8a888", emblem: "#3d6fd9", helmet: "round", metal: "bronze", shieldShape: "round" },
  celt: { tunic: "#3aa35b", tunicS: "#1f6635", tunicL: "#8be0a4", shield: "#3aa35b", shieldS: "#1f6635", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  persia: { tunic: "#7d4bc4", tunicS: "#4a2a7a", tunicL: "#c4a3ff", shield: "#e0b62e", shieldS: "#8a6d12", emblem: "#7d4bc4", helmet: "cap", metal: "bronze", shieldShape: "round" },
  greek: { tunic: "#c8392b", tunicS: "#7a1f17", tunicL: "#ee6a55", shield: "#d8a24a", shieldS: "#9c6b25", emblem: "#1b1b24", helmet: "round", metal: "bronze", shieldShape: "round", crest: "#1b1b24" },
  gaul: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#3d6fd9", shieldS: "#22408a", emblem: "#f2c14e", helmet: "none", metal: "bronze", shieldShape: "rect" },
  // WW2 (no insignia, ever): US = green, UK/Canada = blue, Wehrmacht = grey
  us: { tunic: "#3aa35b", tunicS: "#1f6635", tunicL: "#8be0a4", shield: "#3aa35b", shieldS: "#1f6635", emblem: "#1f6635", helmet: "m1", metal: "steel", shieldShape: "round", era: "modern", helm: OLIVE },
  uk: { tunic: "#3d6fd9", tunicS: "#22408a", tunicL: "#8fb3ff", shield: "#3d6fd9", shieldS: "#22408a", emblem: "#22408a", helmet: "brodie", metal: "steel", shieldShape: "round", era: "modern", helm: OLIVE },
  wehr: { tunic: "#8a8f99", tunicS: "#4f535b", tunicL: "#c9ced6", shield: "#8a8f99", shieldS: "#4f535b", emblem: "#4f535b", helmet: "stahl", metal: "steel", shieldShape: "round", era: "modern", helm: FIELDGREY },
  dummy: { tunic: "#9fb6d8", tunicS: "#6f88b0", tunicL: "#d6e4f6", shield: "#9fb6d8", shieldS: "#6f88b0", emblem: "#f2c14e", helmet: "none", metal: "steel", shieldShape: "round", era: "modern" },
  navy: { tunic: "#7d8796", tunicS: "#525b68", tunicL: "#aeb8c6", shield: "#7d8796", shieldS: "#525b68", emblem: "#f2c14e", helmet: "none", metal: "steel", shieldShape: "round", era: "modern" },
  grey: { tunic: "#8a8f99", tunicS: "#4f535b", tunicL: "#c9ced6", shield: "#8a8f99", shieldS: "#4f535b", emblem: "#4f535b", helmet: "round", metal: "steel", shieldShape: "round" },
};

const metal = (s: UnitStyle) =>
  s.metal === "steel" ? { c: UC.steel, s: UC.steelS, l: UC.steelL } : { c: UC.bronze, s: UC.bronzeS, l: UC.bronzeL };

// ---------------------------------------------------------------- top-down infantry (11 x 14)
export type UnitOpts = { style: UnitStyle; frame?: number; walking?: boolean; attacking?: boolean; facing?: "up" | "down"; variant?: number };

export const drawInfantry = (o: UnitOpts): Pix => {
  if (o.style.era === "modern") return drawRifleman(o);
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(11, 14);
  const step = o.walking ? Math.floor(f / 4) % 2 : 0;
  const thrust = o.attacking ? (Math.floor(f / 5) % 3 === 0 ? (o.facing === "down" ? 2 : -2) : 0) : 0;
  const m = metal(s);
  // spear
  p.line(9, 0 + thrust, 9, 12 + thrust, UC.wood);
  p.set(9, (o.facing === "down" ? 12 : 0) + thrust, UC.steelL);
  p.set(9, (o.facing === "down" ? 13 : 1) + thrust, UC.steel);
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
  if (s.helmet !== "none") p.ellipse(5.5, 4.2, 2.9, 2.6, m, -1e9, o.facing === "down" ? 4 : 6);
  if (s.helmet === "cap") p.rect(3, 2, 5, 2, s.tunicS);
  if (s.crest) p.rect(4, 1, 3, 1, s.crest);
  if (o.facing === "down") {
    p.set(4, 5, UC.ink);
    p.set(6, 5, UC.ink);
  }
  // shield
  if (s.shieldShape === "rect") {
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
  if (o.style.era === "modern") return drawModernFighter(o);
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

// ================================================================ modern (WW1/WW2) sprites
const helmOf = (s: UnitStyle) => s.helm ?? OLIVE;

/** Top-down rifleman (11 x 14): helmet seen from above, rifle held diagonally, small pack. */
export const drawRifleman = (o: UnitOpts): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(11, 14);
  const step = o.walking ? Math.floor(f / 4) % 2 : 0;
  const down = o.facing === "down";
  const recoil = o.attacking ? (down ? -1 : 1) : 0;
  const h = helmOf(s);
  // legs
  p.rect(4, 11, 1, step ? 1 : 2, UC.leather);
  p.rect(6, 11, 1, step ? 2 : 1, UC.leather);
  // body
  p.rect(3, 7, 5, 4, s.tunic);
  p.rect(7, 7, 1, 4, s.tunicS);
  p.rect(3, 7, 1, 2, s.tunicL);
  p.rect(3, 9, 5, 1, UC.leather); // belt
  // pack on the back (side away from the enemy)
  if (down) p.rect(4, 6, 3, 2, h.s);
  else p.rect(4, 10, 3, 1, h.s);
  // rifle: pointing toward the enemy, held across the body
  const ry0 = down ? 8 : 6;
  const ry1 = down ? 13 : 0;
  p.line(8, ry0 + recoil, 9, ry1 + recoil, "#4e2e17");
  p.set(9, ry1 + recoil, UC.steelS);
  p.set(8, 8, UC.skin);
  p.set(2, 8, UC.skin);
  // muzzle flash
  if (o.attacking && f % 2 === 0) p.set(9, down ? 13 : 0, "#ffe48a");
  // variants: 1 = radio operator (big pack + antenna), 2 = machine gunner (heavy dark gun)
  if (o.variant === 1) {
    p.rect(3, down ? 5 : 9, 5, 3, "#4a5528");
    p.line(3, down ? 5 : 11, 1, down ? 0 : 13, "#1b1b24");
  } else if (o.variant === 2) {
    p.line(7, ry0, 9, ry1, "#2a2a30");
    p.line(8, ry0, 10, ry1, "#2a2a30");
    p.set(10, down ? 10 : 3, "#2a2a30");
  }
  // head + helmet
  p.ellipse(5.5, 4.8, 2.5, 2.5, { c: UC.skin, s: UC.skinS });
  if (s.helmet === "brodie") {
    p.ellipse(5.5, 4.5, 3.6, 2.6, { c: h.s });
    p.ellipse(5.5, 4.2, 2.4, 2.1, h);
  } else if (s.helmet === "stahl") {
    p.ellipse(5.5, 4.6, 3.1, 3.0, h, -1e9, down ? 5 : 7);
    p.rect(3, down ? 2 : 6, 5, 1, h.s);
  } else if (s.helmet !== "none") {
    p.ellipse(5.5, 4.3, 3.0, 2.8, h, -1e9, down ? 5 : 7);
  }
  if (down) {
    p.set(4, 6, UC.ink);
    p.set(6, 6, UC.ink);
  }
  p.outline(UC.ink);
  return p;
};

/** Top-down tank (18 x 13), hull horizontal, barrel pointing in dir. `wobble` for inflatable dummies. */
export const drawTank = (o: { style: UnitStyle; frame?: number; moving?: boolean; firing?: boolean; dir?: 1 | -1; dummy?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(18, 13);
  const tread = o.moving ? Math.floor(f / 2) % 2 : 0;
  // tracks
  for (const ty of [1, 10]) {
    p.rect(1, ty, 14, 2, "#3a3a44");
    for (let x = 1 + tread; x < 15; x += 2) p.set(x, ty, "#6a6a76");
  }
  // hull
  p.rect(2, 3, 12, 7, s.tunic);
  p.rect(2, 8, 12, 2, s.tunicS);
  p.rect(2, 3, 12, 1, s.tunicL);
  // turret
  p.ellipse(7.5, 6, 3, 2.6, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  // barrel
  p.rect(10, 5, o.dummy ? 5 : 7, 2, s.tunicS);
  if (o.firing && f % 6 < 2) p.rect(16, 4, 2, 4, "#ffe48a");
  if (o.dummy) {
    // patches + valve: obviously rubber
    p.set(4, 4, s.emblem);
    p.set(12, 8, "#ffffff");
    p.set(6, 7, "#ffffff");
  } else {
    p.set(5, 4, "#1b1b24"); // hatch
  }
  p.outline(UC.ink);
  return o.dir === -1 ? p.flipX() : p;
};

/** Top-down landing craft (12 x 18), bow ramp toward the beach (down). */
export const drawBoat = (o: { style: UnitStyle; frame?: number; moving?: boolean; open?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(12, 18);
  // hull
  p.rect(1, 1, 10, 15, "#7d8796");
  p.rect(9, 1, 2, 15, "#525b68");
  p.rect(1, 1, 10, 1, "#aeb8c6");
  // well deck with troops (helmets)
  p.rect(2, 3, 8, 11, "#4a4f58");
  const hm = helmOf(s);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) p.set(3 + c * 2 + (r % 2), 4 + r * 3 + (Math.floor(f / 6 + c) % 2 && o.moving ? 1 : 0), hm.l);
  // faction stripe at the stern + coxswain
  p.rect(2, 1, 8, 1, s.tunic);
  p.set(6, 2, hm.c);
  // ramp
  if (o.open) {
    p.rect(2, 15, 8, 3, "#9aa3b0");
    p.rect(2, 17, 8, 1, "#6a7380");
  } else p.rect(1, 15, 10, 2, "#9aa3b0");
  p.outline(UC.ink);
  return p;
};

/** Top-down warship (34 x 10), side-on hull with turrets; muzzle flashes when firing. */
export const drawShip = (o: { style: UnitStyle; frame?: number; firing?: boolean; dir?: 1 | -1 }): Pix => {
  const f = o.frame ?? 0;
  const p = new Pix(34, 10);
  p.poly([[1, 3], [27, 2], [33, 5], [27, 8], [1, 7]], "#7d8796");
  p.rect(1, 6, 26, 1, "#525b68");
  p.rect(2, 3, 24, 1, "#aeb8c6");
  // superstructure
  p.rect(11, 3, 8, 4, "#9aa3b0");
  p.rect(14, 2, 3, 2, "#525b68"); // funnel
  // turrets with barrels toward the shore (down)
  for (const tx of [6, 23]) {
    p.ellipse(tx, 5, 1.8, 1.6, { c: "#525b68" });
    p.rect(tx, 6, 1, 3, "#3a3f48");
  }
  if (o.firing) {
    if (f % 14 < 3) p.rect(5, 8, 3, 2, "#ffe48a");
    if ((f + 7) % 14 < 3) p.rect(22, 8, 3, 2, "#ffe48a");
  }
  p.outline(UC.ink);
  return o.dir === -1 ? p.flipX() : p;
};

/** Side-view WW2 soldier for duel scenes (52 x 44): rifle with bayonet, no shield. */
export const drawModernFighter = (o: { style: UnitStyle; pose: FighterPose; frame?: number; dir?: 1 | -1; flash?: boolean }): Pix => {
  const s = o.style;
  const f = o.frame ?? 0;
  const p = new Pix(52, 44);
  const h = helmOf(s);
  const bob = o.pose === "idle" ? Math.floor(f / 8) % 2 : 0;
  const lean = o.pose === "attack" ? 3 : o.pose === "hit" ? -3 : 0;
  const hx = 18 + lean;
  const hy = 28;
  const helmet = (hdx: number, hdy: number) => {
    if (s.helmet === "brodie") {
      p.ellipse(hdx, hdy - 2, 4.6, 3.6, h, -1e9, hdy - 2);
      p.rect(hdx - 7, hdy - 2, 14, 1, h.s);
    } else if (s.helmet === "stahl") {
      p.ellipse(hdx, hdy - 1.5, 5.2, 4.8, h, -1e9, hdy - 1);
      p.rect(hdx - 6, hdy - 1, 4, 3, h.c); // neck flare
      p.rect(hdx - 6, hdy + 1, 3, 1, h.s);
      p.rect(hdx - 2, hdy - 1, 8, 1, h.s);
    } else {
      p.ellipse(hdx, hdy - 1.5, 5.2, 4.6, h, -1e9, hdy - 1);
      p.rect(hdx - 5, hdy - 1, 11, 1, h.s);
      p.line(hdx + 3, hdy - 1, hdx + 2, hdy + 4, "#4e2e17"); // chin strap
    }
  };
  if (o.pose === "ko") {
    p.ellipse(20, 38, 12, 3, { c: s.tunic, s: s.tunicS });
    p.ellipse(33, 37, 3.5, 3.5, { c: UC.skin, s: UC.skinS });
    p.ellipse(35, 35, 4, 3, h);
    p.set(33, 37, UC.ink);
    p.set(35, 37, UC.ink);
    p.line(4, 41, 16, 41, "#4e2e17", 2); // dropped rifle
    p.outline(UC.ink);
    for (const [sx, sy] of [[30, 30], [36, 29], [33, 27]]) p.set(sx + (Math.floor(f / 4) % 2), sy, "#f2c14e");
    return o.dir === -1 ? p.flipX() : p;
  }
  // legs + boots
  p.line(hx - 1, hy, hx - 6, 42, s.tunicS, 3);
  p.line(hx + 1, hy, hx + 5 + (o.pose === "attack" ? 3 : 0), 42, s.tunicS, 3);
  p.rect(hx - 8, 41, 4, 2, "#3a2414");
  p.rect(hx + 4 + (o.pose === "attack" ? 3 : 0), 41, 4, 2, "#3a2414");
  // pack
  p.rect(hx - 9, 16 + bob, 4, 8, h.s);
  // torso
  p.ellipse(hx, 21 + bob, 5.5, 8, { c: s.tunic, s: s.tunicS, l: s.tunicL });
  p.rect(hx - 5, 26 + bob, 10, 2, UC.leather);
  p.rect(hx - 4, 18 + bob, 8, 1, UC.leather); // strap
  // rifle (held at hip height, bayonet forward)
  const ry = (o.pose === "hit" ? 17 : o.pose === "block" ? 16 : 22) + bob;
  const rx0 = hx - 6 + (o.pose === "attack" ? 6 : 0);
  const rLen = 22;
  const tilt = o.pose === "block" ? -6 : o.pose === "hit" ? -4 : 0;
  p.line(rx0, ry + 2, rx0 + rLen, ry + tilt, "#5e3b20", 2);
  p.line(rx0 + rLen, ry + tilt, rx0 + rLen + 5, ry + tilt - (tilt ? 1 : 0), UC.steelL, 1);
  // arms
  p.line(hx + 1, 17 + bob, rx0 + 9, ry + 1, s.tunic, 3);
  p.set(rx0 + 9, ry, UC.skin);
  p.set(rx0 + 15, ry - 1 + (tilt ? -2 : 0), UC.skin);
  // head
  const hdx = hx + 1;
  const hdy = 10 + bob;
  p.ellipse(hdx, hdy, 4.5, 4.8, { c: UC.skin, s: UC.skinS });
  p.set(hdx + 2, hdy - 1, UC.ink);
  p.set(hdx + 4, hdy + 1, UC.skinS);
  p.rect(hdx + 1, hdy + 3, 2, 1, UC.skinS);
  helmet(hdx, hdy);
  p.outline(UC.ink);
  if (o.flash) for (let i = 0; i < p.d.length; i++) if (p.d[i] && p.d[i] !== UC.ink) p.d[i] = UC.white;
  return o.dir === -1 ? p.flipX() : p;
};
