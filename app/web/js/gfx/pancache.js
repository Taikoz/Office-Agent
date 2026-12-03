// A drawing that costs a lot and rarely changes (the neighbours' roofs seen from the terrace), kept as an image of the
// screen with a margin around it: while its key and the zoom stay the same and the camera moves less than the margin,
// it is copied (one drawImage) instead of drawn again. Drawn again when the key, the zoom or the canvas's size changes,
// or when the camera goes past the margin. Only for drawings painted with source-over on what is below (copied on top,
// the result is the same) and that register no clickable region.
//
//   const roofs = new PanCache();
//   roofs.draw(ctx, `${phase}|${gloomy}`, () => drawTheRoofs());
// exact: copied only at a whole number of pixels from where it was drawn (else drawn again), for what must meet
// something drawn live without a half-pixel gap; at rest it is copied, while the camera glides it is drawn.
// An image not copied for 10 s is let go (the room is no longer shown): drawn again when it is.

import { withCtx } from "../core/core.js";
import { dcount } from "./debug.js";

const all = new Set();
setInterval(() => { const old = performance.now() - 10000; for (const pc of all) if (pc.used < old) pc.release(); }, 5000);

export class PanCache {
  constructor(margin = 0.35, { exact = false } = {}) { Object.assign(this, { margin, exact, key: "", c: null, e: 0, f: 0, used: 0 }); all.add(this); }
  draw(g, key, paint) {
    this.used = performance.now();
    const m = g.getTransform(), W = g.canvas.width, H = g.canvas.height;
    if (m.b || m.c) return paint();  // rotated or sheared: not a camera
    const mx = Math.ceil(W * this.margin), my = Math.ceil(H * this.margin), full = `${key}|${m.a}|${m.d}|${W}|${H}`;
    let dx = m.e - this.e, dy = m.f - this.f;
    const off = this.exact && (Math.abs(dx - Math.round(dx)) > 1e-3 || Math.abs(dy - Math.round(dy)) > 1e-3);
    if (full !== this.key || Math.abs(dx) > mx || Math.abs(dy) > my || off) {
      if (!this.c) this.c = document.createElement("canvas");
      const c = this.c, cg = c.getContext("2d");
      if (c.width !== W + 2 * mx || c.height !== H + 2 * my) { c.width = W + 2 * mx; c.height = H + 2 * my; } else { cg.setTransform(1, 0, 0, 1, 0, 0); cg.clearRect(0, 0, c.width, c.height); }
      cg.imageSmoothingEnabled = false;
      cg.setTransform(m.a, 0, 0, m.d, m.e + mx, m.f + my);
      withCtx(cg, paint);
      Object.assign(this, { key: full, e: m.e, f: m.f }); dx = dy = 0;
      dcount("pancache_paint");
    }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.c, Math.round(dx - mx), Math.round(dy - my)); g.restore();
  }
  // the tab fell asleep: the image goes (drawn again when seen)
  release() { if (this.c) { this.c.width = this.c.height = 0; this.c = null; this.key = ""; } }
}
