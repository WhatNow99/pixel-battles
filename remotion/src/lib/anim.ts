import { Easing, interpolate } from "remotion";

export type Key<T> = { f: number } & T;

/** Interpolate a numeric property over keyframes [{f, v}]. Holds first/last value outside range. */
export const kf = (frame: number, keys: { f: number; v: number }[]): number => {
  if (keys.length === 0) return 0;
  if (keys.length === 1) return keys[0].v;
  return interpolate(
    frame,
    keys.map((k) => k.f),
    keys.map((k) => k.v),
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    },
  );
};

/** Deterministic pseudo-random in [0,1) from an integer seed. */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/** Snap to the pixel grid (board units). */
export const snap = (v: number) => Math.round(v);

/**
 * Smooth keyframes (monotone cubic / Fritsch-Carlson in time). Moves flow through
 * waypoints without stopping; holds (equal neighbouring values) stay perfectly still,
 * and starts/stops ease in and out. Use for positions and camera.
 */
export const kfs = (frame: number, keys: { f: number; v: number }[]): number => {
  const n = keys.length;
  if (n === 0) return 0;
  if (n === 1 || frame <= keys[0].f) return keys[0].v;
  if (frame >= keys[n - 1].f) return keys[n - 1].v;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const h = keys[i + 1].f - keys[i].f;
    d.push(h > 0 ? (keys[i + 1].v - keys[i].v) / h : 0);
  }
  const m: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else {
      const h0 = keys[i].f - keys[i - 1].f;
      const h1 = keys[i + 1].f - keys[i].f;
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  let i = 0;
  while (frame > keys[i + 1].f) i++;
  const h = keys[i + 1].f - keys[i].f;
  if (h <= 0) return keys[i + 1].v;
  const t = (frame - keys[i].f) / h;
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    (2 * t3 - 3 * t2 + 1) * keys[i].v +
    (t3 - 2 * t2 + t) * h * m[i] +
    (-2 * t3 + 3 * t2) * keys[i + 1].v +
    (t3 - t2) * h * m[i + 1]
  );
};
