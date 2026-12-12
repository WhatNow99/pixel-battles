import React from "react";
import { AbsoluteFill } from "remotion";
import { Sprite } from "../../v2/pixel/Sprite";
import { BeastPose, drawBeast, drawFrog, frogPortrait } from "../sprites/beasts";

const POSES: BeastPose[] = ["idle", "run", "pounce", "swipe", "bite", "rear", "hit", "block", "ko"];

/** Review sheet: every pose of both cats + the referee frog. */
export const ArenaSpriteSheet: React.FC = () => (
  <AbsoluteFill style={{ background: "#3a3a5a", padding: 20, display: "flex", flexDirection: "row", flexWrap: "wrap", gap: 12, alignContent: "flex-start" }}>
    {POSES.map((pose) => (
      <div key={pose} style={{ display: "flex", gap: 12 }}>
        <Sprite pix={drawBeast({ species: "cavebear", pose, frame: 3 })} px={5} style={{ background: "#5a7a4a" }} />
        <Sprite pix={drawBeast({ species: "grizzly", pose, frame: 3 })} px={5} style={{ background: "#5a7a4a" }} />
      </div>
    ))}
    <Sprite pix={drawFrog({ pose: "idle", expr: "normal" })} px={7} />
    <Sprite pix={drawFrog({ pose: "whistle" })} px={7} />
    <Sprite pix={drawFrog({ pose: "point", expr: "talk", frame: 3 })} px={7} />
    <Sprite pix={drawFrog({ pose: "cheer", expr: "happy" })} px={7} />
    <Sprite pix={frogPortrait({ expr: "normal" })} px={7} />
  </AbsoluteFill>
);
