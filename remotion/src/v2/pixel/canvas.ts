// Tiny pixel-art rasterizer: draw shapes into a color grid, then auto-outline.
// Used for the mascot, soldiers and cutscene fighters so every sprite is crisp, consistent and animatable.
export type Col = string | null;

export type Fill = { c: string; s?: string; l?: string }; // base, shade (bottom-right), light (top-left)

export class Pix {
  w: number;
  h: number;
  d: Col[];
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.d = new Array(w * h).fill(null);
  }
  set(x: number, y: number, c: Col) {
    x = Math.floor(x);
    y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = c;
  }
  get(x: number, y: number): Col {
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null;
    return this.d[y * this.w + x];
  }
  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c);
  }
  /** Filled ellipse with optional 3-tone shading. yMin/yMax clip (for domes). */
  ellipse(cx: number, cy: number, rx: number, ry: number, f: Fill, yMin = -1e9, yMax = 1e9) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      if (y < yMin || y > yMax) continue;
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx;
        const ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        let c = f.c;
        if (f.s && nx * 0.6 + ny * 0.8 > 0.45) c = f.s;
        if (f.l && nx * 0.6 + ny * 0.8 < -0.55) c = f.l;
        this.set(x, y, c);
      }
    }
  }
  line(x0: number, y0: number, x1: number, y1: number, c: string, t = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const y = y0 + ((y1 - y0) * i) / n;
      if (t <= 1) this.set(x, y, c);
      else this.rect(Math.floor(x - (t - 1) / 2), Math.floor(y - (t - 1) / 2), t, t, c);
    }
  }
  poly(pts: [number, number][], c: string) {
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
      for (let x = Math.floor(Math.min(...xs)); x <= Math.ceil(Math.max(...xs)); x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i];
          const [xj, yj] = pts[j];
          if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) this.set(x, y, c);
      }
  }
  /** Outline the silhouette: every empty pixel touching a filled one (4-neighbourhood). */
  outline(c: string) {
    const src = this.d.slice();
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (src[y * this.w + x]) continue;
        const n = [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ].some(([dx, dy]) => {
          const xx = x + dx;
          const yy = y + dy;
          return xx >= 0 && yy >= 0 && xx < this.w && yy < this.h && src[yy * this.w + xx];
        });
        if (n) this.d[y * this.w + x] = c;
      }
  }
  flipX() {
    const out = new Pix(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) out.d[y * this.w + x] = this.d[y * this.w + (this.w - 1 - x)];
    return out;
  }
  /** Horizontal runs of equal color — for compact SVG output. */
  runs() {
    const out: { x: number; y: number; w: number; c: string }[] = [];
    for (let y = 0; y < this.h; y++) {
      let x = 0;
      while (x < this.w) {
        const c = this.d[y * this.w + x];
        if (!c) {
          x++;
          continue;
        }
        let e = x + 1;
        while (e < this.w && this.d[y * this.w + e] === c) e++;
        out.push({ x, y, w: e - x, c });
        x = e;
      }
    }
    return out;
  }
}
