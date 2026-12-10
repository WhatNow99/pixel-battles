import { Episode } from "./types";
import { cannae } from "./cannae";

// Register every episode here — each becomes a Remotion composition with the same id.
const base: Episode[] = [cannae];

/** Every episode also gets a "<id>-untertitel" variant: no voice-over, captions only, music a bit louder. */
const captionsOnly = (ep: Episode): Episode => ({
  ...ep,
  id: `${ep.id}-untertitel`,
  audio: ep.audio ? { ...ep.audio, voice: undefined, musicVolume: Math.min(0.45, (ep.audio.musicVolume ?? 0.2) * 1.8) } : undefined,
});

export const episodes: Episode[] = [...base, ...base.map(captionsOnly)];
