import { Faction } from "../lib/palette";
import { MouseExpr, MouseHat, MousePose } from "./sprites/mouse";
import { FighterPose } from "./sprites/units";

/** v2 world = 240 x 427 board px; 1 board px = 4.5 video px at zoom 1. */
export const WW = 240;
export const WH = 427;
export const WSCALE = 4.5;

export type K = { f: number; v: number };
export type XYK = { f: number; x: number; y: number };

export type Army2 = {
  id: string;
  style: string; // key of STYLES
  kind?: "infantry" | "cavalry" | "tank" | "boat" | "ship";
  cols: number;
  rows: number;
  spacing?: [number, number];
  facing: "up" | "down";
  dir?: 1 | -1; // cavalry horse direction
  path: XYK[];
  bend?: K[];
  losses?: K[];
  flyChance?: number;
  banner?: Faction; // standard bearer flag color
  attackFrom?: number; // frames from which the unit plays attack animation
  attackTo?: number;
  from?: number;
  to?: number;
  /** paratroopers: until this frame the units float down under parachutes onto their path position */
  chute?: number;
  /** units pop in (staggered, with overshoot) from this frame — e.g. inflatable dummy tanks */
  pop?: number;
  /** landing craft: ramp opens at this frame */
  openAt?: number;
};

export type Terrain2 =
  | { type: "river"; x: number; amp: number; width: number; freq?: number }
  | { type: "trees"; x: number; y: number; w: number; h: number; density?: number }
  | { type: "rocks"; x: number; y: number; n: number; spread: number }
  | { type: "road"; points: { x: number; y: number }[] }
  | { type: "hill"; x: number; y: number; rx: number; ry: number }
  | { type: "camp"; x: number; y: number; faction: Faction; tents?: number }
  | { type: "flowers"; n: number }
  /** sea between y0 and y1 (top = open water); a beach of `beach` px follows below y1 */
  | { type: "sea"; y0: number; y1: number; beach?: number }
  | { type: "bunker"; x: number; y: number; fireFrom?: number; fireTo?: number; destroyedAt?: number }
  | { type: "obstacles"; y: number; h: number; n: number }
  | { type: "sign"; x: number; y: number; text: string; arrow?: 1 | -1; color?: Faction; from?: number };

export type Arrow2 = { faction: Faction; points: { x: number; y: number }[]; from: number; draw?: number; to?: number };
export type Volley2 = { from: number; to: number; x1: number; y1: number; x2: number; y2: number; w?: number; every?: number; faction?: Faction; kind?: "arrow" | "shell" | "tracer" };
export type Plane2 = { from: number; dur?: number; y: number; dir?: 1 | -1; n?: number };
export type Clash2 = { from: number; to: number; x1: number; x2: number; y: number; spread?: number };
export type Shake2 = { f: number; dur?: number; power?: number; flash?: boolean };
export type Pop2 = { f: number; text: string; x: number; y: number; dur?: number; faction?: Faction };
export type Cam2 = { f: number; zoom: number; x: number; y: number; tilt: number };

export type FipsKey = { f: number; x: number; y: number; pose?: MousePose; expr?: MouseExpr; flip?: boolean; scale?: number; jump?: number };

export type DialogLine = { from: number; to: number; text: string; expr?: MouseExpr };

export type DuelFighter = { style: string; name: string; keys: { f: number; x: number; pose: FighterPose }[]; hp: K[]; flyAt?: number };
export type DuelSpec = {
  from: number; // absolute frame where the duel scene starts
  dur: number;
  bg: "sunset" | "day" | "dusk" | "beach" | "night";
  title?: string;
  left: DuelFighter;
  right: DuelFighter; // drawn mirrored (faces left)
  hits: { f: number; x: number; y: number; big?: boolean }[]; // local frames, scene px
  pops?: { f: number; text: string; x: number; y: number }[];
};

export type Side2 = { name: string; faction: Faction; count: number; losses?: K[] };

export type Episode2 = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  hat: MouseHat;
  fps: number;
  durationInFrames: number;
  hook: { text: string; to: number };
  titleCard: { from: number; to: number };
  terrain: Terrain2[];
  armies: Army2[];
  arrows: Arrow2[];
  clashes: Clash2[];
  volleys?: Volley2[];
  planes?: Plane2[];
  shakes: Shake2[];
  pops: Pop2[];
  phases: { from: number; label: string }[];
  camera: Cam2[];
  sides: [Side2, Side2];
  fips: FipsKey[];
  dialog: DialogLine[];
  duels: DuelSpec[];
  outroFrom: number;
  audio?: { music?: string; sfx?: string; musicVolume?: number };
};
