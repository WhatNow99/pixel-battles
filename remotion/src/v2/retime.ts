// Retime an Episode2 with a piecewise-linear frame map, e.g. to slow down the board phases
// while hook, title card and duels keep their pace. anchors = [[oldFrame, newFrame], ...] ascending.
// Durations (arrow draw, plane dur) are mapped via their end point; duel-local frames stay untouched.
import { Episode2 } from "./types";

export type Anchors = [number, number][];

export const frameMap = (anchors: Anchors) => (f: number): number => {
  if (f <= anchors[0][0]) return f - anchors[0][0] + anchors[0][1];
  for (let i = 1; i < anchors.length; i++) {
    const [a0, b0] = anchors[i - 1];
    const [a1, b1] = anchors[i];
    if (f <= a1) return Math.round(b0 + ((f - a0) * (b1 - b0)) / (a1 - a0));
  }
  const [aL, bL] = anchors[anchors.length - 1];
  return f - aL + bL;
};

export const retime = (ep: Episode2, anchors: Anchors): Episode2 => {
  const m = frameMap(anchors);
  const mo = (f?: number) => (f === undefined ? undefined : m(f));
  const dur = (from: number, d?: number) => (d === undefined ? undefined : m(from + d) - m(from));
  const ks = <T extends { f: number }>(arr?: T[]) => arr?.map((k) => ({ ...k, f: m(k.f) }));
  return {
    ...ep,
    durationInFrames: m(ep.durationInFrames),
    hook: { ...ep.hook, to: m(ep.hook.to) },
    titleCard: { from: m(ep.titleCard.from), to: m(ep.titleCard.to) },
    outroFrom: m(ep.outroFrom),
    terrain: ep.terrain.map((t) => {
      if (t.type === "bunker") return { ...t, fireFrom: mo(t.fireFrom), fireTo: mo(t.fireTo), destroyedAt: mo(t.destroyedAt) };
      if (t.type === "sign") return { ...t, from: mo(t.from) };
      return t;
    }),
    armies: ep.armies.map((a) => ({
      ...a,
      path: ks(a.path)!,
      bend: ks(a.bend),
      losses: ks(a.losses),
      attackFrom: mo(a.attackFrom),
      attackTo: mo(a.attackTo),
      from: mo(a.from),
      to: mo(a.to),
      chute: mo(a.chute),
      pop: mo(a.pop),
      openAt: mo(a.openAt),
    })),
    arrows: ep.arrows.map((a) => ({ ...a, from: m(a.from), draw: dur(a.from, a.draw), to: mo(a.to) })),
    clashes: ep.clashes.map((c) => ({ ...c, from: m(c.from), to: m(c.to) })),
    volleys: ep.volleys?.map((v) => ({ ...v, from: m(v.from), to: m(v.to) })),
    planes: ep.planes?.map((p) => ({ ...p, from: m(p.from), dur: dur(p.from, p.dur ?? 90) })),
    shakes: ks(ep.shakes)!,
    pops: ks(ep.pops)!,
    phases: ep.phases.map((p) => ({ ...p, from: m(p.from) })),
    camera: ks(ep.camera)!,
    sides: ep.sides.map((s) => ({ ...s, losses: ks(s.losses) })) as Episode2["sides"],
    fips: ks(ep.fips)!,
    dialog: ep.dialog.map((d) => ({ ...d, from: m(d.from), to: m(d.to) })),
    duels: ep.duels.map((d) => ({ ...d, from: m(d.from) })),
  };
};
