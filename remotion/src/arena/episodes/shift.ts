// Shift every frame >= `at` by `d` frames (e.g. to lengthen the VS/stats screen without
// re-timing the whole fight by hand).
import { ArenaEpisode } from "../types";

export const shiftEp = (ep: ArenaEpisode, at: number, d: number): ArenaEpisode => {
  const s = (f: number) => (f >= at ? f + d : f);
  const fk = <T extends { f: number }>(arr: T[] | undefined) => arr?.map((k) => ({ ...k, f: s(k.f) }));
  return {
    ...ep,
    durationInFrames: ep.durationInFrames + d,
    hook: { ...ep.hook, to: s(ep.hook.to) },
    vs: { from: s(ep.vs.from), to: s(ep.vs.to) },
    fight: { from: s(ep.fight.from), to: s(ep.fight.to), timerFrom: s(ep.fight.timerFrom) },
    outro: { ...ep.outro, from: s(ep.outro.from) },
    fighters: ep.fighters.map((fd) => ({
      ...fd,
      keys: fk(fd.keys)!,
      hp: fk(fd.hp)!,
      ko: fd.ko ? { ...fd.ko, f: s(fd.ko.f) } : undefined,
    })) as ArenaEpisode["fighters"],
    hits: fk(ep.hits)!,
    banners: fk(ep.banners)!,
    shakes: fk(ep.shakes)!,
    frog: fk(ep.frog)!,
    supers: fk(ep.supers),
    auras: ep.auras?.map((a) => ({ ...a, from: s(a.from), to: s(a.to) })),
    camera: fk(ep.camera),
    paws: fk(ep.paws),
    shockwaves: fk(ep.shockwaves),
    winner: { ...ep.winner, f: s(ep.winner.f) },
    dialog: ep.dialog.map((l) => ({ ...l, from: s(l.from), to: s(l.to) })),
  };
};
