// Pixel Battles palette — the single source of truth for colors.
// Mirror any change in ../../../02-style/style-bible.md
export const P = {
  ink: "#1b1b24",
  paper: "#f4ecd8",
  white: "#ffffff",
  gold: "#f2c14e",
  goldDark: "#b8862b",

  grass: "#4f8f3a",
  grassDark: "#3b6e2c",
  grassLight: "#6aad48",
  dirt: "#9c7a4b",
  sand: "#e2c482",
  sandDark: "#c9a663",
  water: "#3a6fb0",
  waterLight: "#5a95d6",
  waterDeep: "#2a4f86",
  rock: "#7d7f86",
  forest: "#2d5a27",

  wood: "#7a4a26",
  woodDark: "#4e2e17",
  woodLight: "#a8683a",

  skin: "#f0c8a0",
  dust: "#e8dcc0",

  // Factions: [main, light, dark]
  blue: ["#3d6fd9", "#8fb3ff", "#22408a"],
  red: ["#c8392b", "#ff8a6b", "#7a1f17"],
  green: ["#3aa35b", "#8be0a4", "#1f6635"],
  purple: ["#7d4bc4", "#c4a3ff", "#4a2a7a"],
  grey: ["#8a8f99", "#c9ced6", "#4f535b"],
  yellow: ["#e0b62e", "#ffe48a", "#8a6d12"],
} as const;

export type Faction = "blue" | "red" | "green" | "purple" | "grey" | "yellow";
