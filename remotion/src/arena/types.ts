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
  teaseSpeed?: number; // outro endless spin (tiles/frame), match the frame-0 speed 3*spins/stopAt for the loop
};

export type FighterSpec = {
  species: Species;
  name: string; // HUD name (short)
  fullName: string; // VS screen
  era: string; // "URZEIT" / "HEUTE"
  color: string; // side color
  stats: { value: string; bar: number }[]; // bar 0..1, same order as Episode.statLabels
  keys: FKey[]; // absolute frames, x = sprite left edge (stage px)
  hp: K[];
  ko?: { f: number; dx: number }; // flies back by dx and lies KO
};

/** Fighter key. y = height above ground, r = rotation (deg), lin = linear segment into this key,
 *  ghost = afterimage trail on the segment into this key. */
export type FKey = { f: number; x: number; pose: BeastPose; y?: number; r?: number; lin?: boolean; ghost?: boolean };

/** combo = running hit count shown as "N HITS"; block = guarded (no damage, blue sparks); miss = whiff. */
export type Hit = { f: number; target: 0 | 1; big?: boolean; text?: string; combo?: number; block?: boolean; miss?: boolean };
/** Super move: screen dims, attacker cut-in with move name (stage action is held by the keys). */
export type Super = { f: number; dur: number; side: 0 | 1; name: string };
export type Aura = { from: number; to: number; side: 0 | 1; color: string };
export type CamKey = { f: number; zoom: number; x: number; y: number };
/** Giant paw special: a huge paw of the attacker crashes down from the sky onto the opponent (hit at f + dur*0.55). */
export type GiantPaw = { f: number; dur: number; side: 0 | 1 };
/** Ground shockwave ring (stomps, slams) at stage x. */
export type Shockwave = { f: number; x: number };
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
  supers?: Super[];
  auras?: Aura[];
  camera?: CamKey[]; // stage-space focus point + zoom (1 = full stage)
  paws?: GiantPaw[];
  shockwaves?: Shockwave[];
  stage?: "savanne" | "bergwald"; // right half of the split stage (HEUTE)
  winner: { f: number; side: 0 | 1; text: string; note?: string };
  dialog: DialogLine[];
  audio?: { music?: string; sfx?: string; musicVolume?: number };
};
