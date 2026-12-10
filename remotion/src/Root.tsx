import React from "react";
import { Composition } from "remotion";
import { PixelBattle } from "./PixelBattle";
import { episodes } from "./episodes";
import { MouseTest } from "./v2/concept/MouseTest";
import { ConceptSheet } from "./v2/concept/ConceptSheet";
import { Episode2 } from "./v2/Episode2";
import { Cover } from "./v2/ui/Cover";
import { episodes2 } from "./v2/episodes";

export const RemotionRoot: React.FC = () => (
  <>
    {episodes2.map((ep) => (
      <Composition key={ep.id} id={ep.id} component={Episode2} durationInFrames={ep.durationInFrames} fps={ep.fps} width={1080} height={1920} defaultProps={{ ep }} />
    ))}
    {episodes2.map((ep) => (
      <Composition key={ep.id + "-cover"} id={ep.id + "-cover"} component={Cover} durationInFrames={1} fps={ep.fps} width={1080} height={1920} defaultProps={{ ep }} />
    ))}
    <Composition id="concept-fips" component={ConceptSheet} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="mouse-test" component={MouseTest} durationInFrames={1} fps={30} width={1080} height={1000} />
    {episodes.map((ep) => (
      <Composition
        key={ep.id}
        id={ep.id}
        component={PixelBattle}
        durationInFrames={Math.round(ep.durationInFrames * (ep.timeScale ?? 1))}
        fps={ep.fps}
        width={1080}
        height={1920}
        defaultProps={{ ep }}
      />
    ))}
  </>
);
