import { Config } from "@remotion/cli/config";
import fs from "node:fs";

// Cloud container: remotion.media is blocked, so use the pre-installed headless shell if present.
// On a normal PC, delete nothing — this block simply does nothing when the path does not exist.
const LOCAL_SHELL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(LOCAL_SHELL)) {
  Config.setBrowserExecutable(LOCAL_SHELL);
}
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(null);
