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
  kind?: "infantry" | "cavalry" | "tank" | "rubber" | "boat" | "ship" | "galley" | "woodhorse";
  inflate?: { from: number; dur: number }; // rubber tanks pop up
  heading?: K[]; // vehicles: rotation in degrees over time (0 = up, 90 = right, 180 = down)
  ramp?: number; // boats: frame the ramp drops
  fireEvery?: number; // tanks/ships: muzzle flash interval while attacking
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
};

export type Terrain2 =
  | { type: "river"; x: number; amp: number; width: number; freq?: number }
  | { type: "trees"; x: number; y: number; w: number; h: number; density?: number }
  | { type: "rocks"; x: number; y: number; n: number; spread: number }
  | { type: "road"; points: { x: number; y: number }[] }
  | { type: "hill"; x: number; y: number; rx: number; ry: number }
  | { type: "camp"; x: number; y: number; faction: Faction; tents?: number }
  | { type: "flowers"; n: number }
  | { type: "sea"; y1: number; y2: number }
  | { type: "beach"; y1: number; y2: number }
  | { type: "bunker"; x: number; y: number; destroyAt?: number }
  | { type: "hedgehogs"; x1: number; x2: number; y: number; n: number }
  | { type: "sign"; x: number; y: number; text: string; color?: string }
  // Thermopylae kit: mountain flank / vertical coast bounded by an edge polyline, an old wall, a mountain trail
  | { type: "cliffs"; side: "left" | "right"; edge: { x: number; y: number }[] }
  | { type: "coast"; side: "left" | "right"; edge: { x: number; y: number }[] }
  | { type: "wall"; x1: number; x2: number; y: number; gaps?: number[] }
  | { type: "trail"; points: { x: number; y: number }[] }
  // Troy kit: walled city above wallY (houses, temple, streets), towers, a gate that opens (gate: 0 closed .. 1 open)
  | { type: "city"; wallY: number; gateX: number; gate?: K[]; towers?: number[] };

export type Arrow2 = { faction: Faction; points: { x: number; y: number }[]; from: number; draw?: number; to?: number };
export type Volley2 = { from: number; to: number; x1: number; y1: number; x2: number; y2: number; w?: number; every?: number; faction?: Faction; kind?: "arrow" | "shell" | "tracer" };
export type Blast2 = { f: number; x: number; y: number; size?: number };
export type Flyover2 = { from: number; dur: number; x: number; dir?: 1 | -1; n?: number; color?: string; drop?: { y: number; spread?: number }; heli?: boolean };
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
  bg: "sunset" | "day" | "dusk" | "beach" | "dawnbeach" | "troy" | "troynight" | "jungle" | "tunnel";
  title?: string;
  left: DuelFighter;
  right: DuelFighter; // drawn mirrored (faces left)
  hits: { f: number; x: number; y: number; big?: boolean }[]; // local frames, scene px
  pops?: { f: number; text: string; x: number; y: number }[];
};

export type SecRoom = { x: number; y: number; w: number; h: number; label?: string; labelAt?: number; kind?: "sleep" | "kitchen" | "aid" | "store" | "meet" };
export type SecPose = "stand" | "sit" | "sleep" | "climb" | "point" | "dig";
export type SecFigure = { id: string; side: "vc" | "us"; path: XYK[]; from?: number; to?: number; crawl?: boolean; light?: boolean; face?: 1 | -1; carry?: boolean; pose?: SecPose; cap?: boolean };
/** Info box in screen space (px) with a leader line to a world point. at: "top" (y 500) | "bottom" (y 1200) or explicit screen y. */
export type SecCallout = { from: number; to: number; x: number; y: number; text: string; at?: "top" | "bottom" | number; sx?: number };
/** Cross-section scene (surface + tunnels underground), shown instead of the board between from and to. */
export type SectionSpec = {
  from: number;
  to: number;
  ground: number;
  tunnels: { x1: number; y1: number; x2: number; y2: number; w?: number }[];
  rooms: SecRoom[];
  entrances?: { x: number; kind: "trapdoor" | "mound"; openAt?: number; open?: K[]; to?: number }[];
  duct?: { x: number; y: number }[];
  chambers?: { x: number; y: number }[]; // smoke chambers along the duct (Hoang-Cam stove)
  smoke?: number;
  air?: number; // frame from which air particles flow down the mound vents
  water?: { x: number; y: number; w: number; h: number };
  trap?: { x1: number; x2: number; y: number; depth: number }; // U-bend water trap in a level
  lamps?: { x: number; y: number }[];
  digs?: { x: number; y: number; face: 1 | -1 }[]; // tunnel face being dug: digger with hoe, earth pile, basket
  bats?: { x: number; y: number }[]; // hanging from the tunnel ceiling
  drips?: { x: number; y1: number; y2: number }[]; // water drops falling from the ceiling
  depth?: { x: number; from: number; marks: { y: number; label: string }[] };
  figures: SecFigure[];
  blasts?: Blast2[];
  craters?: number[];
  stumps?: number[];
  pops?: Pop2[];
  callouts?: SecCallout[];
  labelsFrom?: number;
  dark?: K[];
  trees?: number[];
  helis?: { from: number; dur: number; y: number; dir?: 1 | -1 }[];
  camera?: { f: number; zoom: number; x: number; y: number }[];
};

export type Side2 = { name: string; faction: Faction; count: number; losses?: K[]; approx?: boolean; hidden?: boolean };

export type Episode2 = {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  hat: MouseHat;
  fps: number;
  durationInFrames: number;
  hook: { text: string; to: number; highlight?: string[]; prop?: "woodhorse" | "scene"; tag?: string };
  mapInset?: { from: number; to: number; shape: "vietnam"; title: string; places: { x: number; y: number; label: string; main?: boolean }[] };
  titleCard: { from: number; to: number };
  terrain: Terrain2[];
  armies: Army2[];
  arrows: Arrow2[];
  clashes: Clash2[];
  cover?: { frame: number; pose?: "idle" | "point" | "cheer" | "shock" | "think"; shift?: number };
  volleys?: Volley2[];
  blasts?: Blast2[];
  flyovers?: Flyover2[];
  night?: K[]; // board darkness 0..1 over time
  torches?: { x: number; y: number }[]; // flickering torch glows that light up when it gets dark
  shakes: Shake2[];
  pops: Pop2[];
  phases: { from: number; label: string }[];
  camera: Cam2[];
  sides: [Side2, Side2];
  fips: FipsKey[];
  dialog: DialogLine[];
  duels: DuelSpec[];
  sections?: SectionSpec[];
  outroFrom: number;
  audio?: { music?: string; sfx?: string; musicVolume?: number };
};
