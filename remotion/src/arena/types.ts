import { BeastPose, FrogExpr, FrogPose, Species } from "./sprites/beasts";

/** Fight stage = 180 x 320 stage px; 1 stage px = 6 video px. */
export const SW = 180;
export const SH = 320;
export const SPX = 6;
export const GROUND_Y = 196; // stage px (video y 1176)
export const BEAST_SCALE = 0.85; // fighters are drawn at 0.85 so both fit side by side
/** Distance (left x → right x) at which the two fighters touch nose to nose. */
export const CONTACT = 61;

export type K = { f: number; v: number };

export type ReelSpec = {
  label: string; // "URZEIT" / "HEUTE"
  color: string;
  items: string[]; // tile texts, "-" = line break hint
  pick: number; // index of the item that lands
  stopAt: number; // frame the reel locks in
  spins: number; // tiles scrolled from frame 0 until stopAt
};

export type FighterSpec = {
  species: Species;
  name: string; // HUD name (short)
  fullName: string; // VS screen
  era: string; // "URZEIT" / "HEUTE"
  color: string; // side color
  stats: { value: string; bar: number }[]; // bar 0..1, same order as Episode.statLabels
  keys: { f: number; x: number; pose: BeastPose }[]; // absolute frames, x = sprite left edge (stage px)
  hp: K[];
  ko?: { f: number; dx: number }; // flies back by dx and lies KO
};

export type Hit = { f: number; target: 0 | 1; big?: boolean; text?: string };
export type Banner = { f: number; dur: number; text: string; color?: string; size?: number; y?: number };
export type FrogKey = { f: number; x: number; y: number; pose?: FrogPose; expr?: FrogExpr; scale?: number; jump?: number };
export type DialogLine = { from: number; to: number; text: string; expr?: FrogExpr };

export type ArenaEpisode = {
  id: string;
  number: number;
  fps: number;
  durationInFrames: number;
  hook: { question: string; to: number }; // slot-machine hook ends (pixel wipe) at `to`
  reels: [ReelSpec, ReelSpec];
  vs: { from: number; to: number };
  fight: { from: number; to: number; timerFrom: number };
  outro: { from: number; teaser: string };
  statLabels: string[];
  fighters: [FighterSpec, FighterSpec]; // [left, right]; right is mirrored to face left
  hits: Hit[];
  banners: Banner[];
  shakes: { f: number; power?: number; dur?: number; flash?: boolean }[];
  frog: FrogKey[]; // frog on the fight stage (stage px, sprite top-left)
  winner: { f: number; side: 0 | 1; text: string; note?: string };
  dialog: DialogLine[];
  audio?: { music?: string; sfx?: string; musicVolume?: number };
};
