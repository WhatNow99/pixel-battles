import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

export const FONT_TITLE = "PressStart2P";
export const FONT_CAPTION = "PixelifySans";
export const FONT_SMALL = "Silkscreen";

let loaded = false;
export const loadFonts = () => {
  if (loaded) return;
  loaded = true;
  loadFont({ family: FONT_TITLE, url: staticFile("fonts/PressStart2P.woff2") });
  loadFont({ family: FONT_CAPTION, url: staticFile("fonts/PixelifySans-Bold.woff2"), weight: "700" });
  loadFont({ family: FONT_SMALL, url: staticFile("fonts/Silkscreen.woff2") });
};
