import { Pix } from "../pixel/canvas";

const cache = new Map<string, Pix>();
/** Memoize sprite generation (sprites are pure functions of their options). */
export const cached = (key: string, make: () => Pix): Pix => {
  let p = cache.get(key);
  if (!p) {
    p = make();
    cache.set(key, p);
  }
  return p;
};
