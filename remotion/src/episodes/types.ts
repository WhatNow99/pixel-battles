import { Faction } from "../lib/palette";

/** Board space is 270 x 480 "board pixels" (1 board px = 4 video px at 1080x1920). */
export type XY = { x: number; y: number };

export type ArmyKey = { f: number; x: number; y: number };

export type Army = {
  id: string;
  faction: Faction;
  label?: string; // small floating label above the block
  kind?: "infantry" | "cavalry" | "archer" | "ship";
  cols: number;
  rows: number;
  /** Center positions over time (frames). */
  path: ArmyKey[];
  /** Crescent bend in board px per frame keyframes (+ = bulges toward smaller y). */
  bend?: { f: number; v: number }[];
  /** Fraction of soldiers lost over time (0..1). */
  losses?: { f: number; v: number }[];
  /** Frame range in which the army is visible. */
  from?: number;
  to?: number;
  /** Share of casualties that get launched through the air instead of blinking out (default 0.45). */
  flyChance?: number;
  /** Facing: soldiers face up (-1) or down (+1). Purely cosmetic. */
  facing?: 1 | -1;
};

export type Arrow = {
  faction: Faction;
  points: XY[]; // polyline in board px
  from: number; // frame the arrow starts drawing
  draw?: number; // frames to draw (default 20)
  to?: number; // frame it disappears
};

export type Clash = { from: number; to: number; x1: number; x2: number; y: number; spread?: number };

export type Terrain =
  | { type: "river"; x: number; amp: number; width: number; freq?: number; vertical?: boolean }
  | { type: "sea"; edge: "top" | "bottom" | "left" | "right"; size: number }
  | { type: "hill"; x: number; y: number; r: number }
  | { type: "forest"; x: number; y: number; w: number; h: number }
  | { type: "road"; points: XY[] }
  | { type: "wall"; points: XY[] }
  | { type: "camp"; x: number; y: number; faction: Faction };

/** Screen shake on the board (choreography frames). */
export type Shake = { f: number; dur?: number; power?: number; flash?: boolean };

/** Comic burst with pixel text, positioned on the board (board px). */
export type Pop = { f: number; text: string; x: number; y: number; dur?: number; faction?: Faction };

export type CaptionSeg = {
  from: number;
  to: number;
  text: string;
  /** Spoken but not shown as caption (e.g. during the hook title). */
  hidden?: boolean;
  /** Optional exact word timings (frames, absolute). If absent, words are spread evenly. */
  words?: { text: string; from: number; to: number }[];
};

export type CameraKey = { f: number; zoom: number; x: number; y: number; tilt: number };

/** HUD counter. `losses` = absolute casualties over time (historical estimate), e.g. [{f:470,v:0},{f:700,v:50000}]. */
export type Side = { name: string; faction: Faction; count: number; losses?: { f: number; v: number }[] };

export type Episode = {
  id: string; // composition id, letters/digits/dashes only
  title: string; // e.g. "CANNAE"
  subtitle: string; // e.g. "216 v. Chr."
  hook: { text: string; to: number }; // big hook text shown from frame 0
  durationInFrames: number;
  fps: number;
  /** Slows the whole choreography down (1.4 = 40 % longer). Captions/voice use REAL frames (script.json slots must be scaled too). */
  timeScale?: number;
  terrain: Terrain[];
  armies: Army[];
  arrows: Arrow[];
  clashes: Clash[];
  captions: CaptionSeg[];
  shakes?: Shake[];
  pops?: Pop[];
  phases: { from: number; label: string }[];
  camera: CameraKey[];
  sides?: [Side, Side];
  outro?: { from: number; text: string };
  audio?: { voice?: string; music?: string; sfx?: string; musicVolume?: number };
};
