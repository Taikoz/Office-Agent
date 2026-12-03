// The runtime atlas: the images of the world (SVG art, the team's composed frames) packed into a few big textures,
// instead of one texture each. Sprites that share a page are drawn in one batch, and a new image goes up to the GPU
// alone (texSubImage2D into its page), once, not the whole page.
//
//   atlasTex(src, key)  the texture of src in a page, or null (too big, or every page in use this frame): the caller
//                       then makes a texture of its own. key: what src shows (an art's `name|state@scale`), so the
//                       ImageBitmap that replaces a loaded <img> reuses its slot; without key, src itself is the key
//                       (it must not change after: the team's frames are new canvases for each look and pose)
//   atlasFrame()        a frame starts (no page drawn this frame is evicted)
//   atlasFlush()        the frame is built: the pages with new images are marked for upload
//
// Budget in bytes (pages × 2048² × 4): when it is reached the page used longest ago is emptied and refilled.

import * as PIXI from "../vendor/pixi.min.js";
import { dcount, gauge } from "./debug.js";

const P = 2048, GAP = 1, MAX_SIDE = 1024;  // zoom tier 2: the big pieces reach ~650 px
export const atlas = { pages: [], budget: 96 << 20, frame: 0, evictions: 0 };
const byKey = new Map(), byObj = new WeakMap();
const staging = document.createElement("canvas"), sg = staging.getContext("2d");

// a page's pixels on the GPU: the whole page the first time (and after the tab slept or the page was emptied),
// then only the slots added since
class PageResource extends PIXI.Resource {
  constructor(page) { super(P, P); this.page = page; }
  upload(renderer, base, gl) {
    const g = renderer.gl, page = this.page;
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, base.alphaMode === PIXI.ALPHA_MODES.UNPACK);
    let list = page.pending;
    if (gl.width !== P || gl.height !== P || page.cleared) {
      gl.width = P; gl.height = P; page.cleared = false;
      g.texImage2D(base.target, 0, gl.internalFormat, P, P, 0, base.format, gl.type, null);
      list = page.slots;
    }
    for (const s of list) {
      // through a 2D canvas: the same premultiplied pixels as every other canvas texture (an ImageBitmap ignores the
      // unpack flags)
      if (staging.width !== s.w || staging.height !== s.h) { staging.width = s.w; staging.height = s.h; } else sg.clearRect(0, 0, s.w, s.h);
      sg.drawImage(s.src, 0, 0, s.w, s.h);
      g.texSubImage2D(base.target, 0, s.x, s.y, base.format, gl.type, staging);
    }
    dcount("upload", list.length ? 1 : 0); dcount("upload_bytes", list.reduce((n, s) => n + s.w * s.h * 4, 0));
    page.pending = [];
    return true;
  }
}

function newPage() {
  const page = { shelves: [], top: 0, slots: [], pending: [], used: 0, frame: 0, cleared: false, dirty: false };
  page.base = new PIXI.BaseTexture(new PageResource(page), { scaleMode: PIXI.SCALE_MODES.NEAREST, mipmap: PIXI.MIPMAP_MODES.OFF });
  atlas.pages.push(page);
  return page;
}
// shelf packing: the first shelf tall enough (not more than a third taller) with room left, else a new shelf
function place(page, w, h) {
  const W = w + GAP, H = h + GAP;
  for (const sh of page.shelves) if (H <= sh.h && H * 1.34 >= sh.h && sh.x + W <= P) { const at = [sh.x, sh.y]; sh.x += W; return at; }
  const sh_h = Math.ceil(H / 8) * 8;
  if (page.top + sh_h > P) return null;
  const sh = { y: page.top, h: sh_h, x: W }; page.shelves.push(sh); page.top += sh_h;
  return [0, sh.y];
}
function empty(page) {
  for (const s of page.slots) { if (typeof s.key === "string") byKey.delete(s.key); else byObj.delete(s.key); s.tex.destroy(false); }
  Object.assign(page, { shelves: [], top: 0, slots: [], pending: [], used: 0, cleared: true, dirty: true });
  atlas.evictions++;
}
function slotFor(w, h) {
  for (const page of atlas.pages) { const at = place(page, w, h); if (at) return [page, at]; }
  if ((atlas.pages.length + 1) * P * P * 4 <= atlas.budget) { const page = newPage(); return [page, place(page, w, h)]; }
  let old = null;  // the page drawn longest ago, never one drawn this frame (its sprites would change under them)
  for (const page of atlas.pages) if (page.frame < atlas.frame && (!old || page.frame < old.frame)) old = page;
  if (!old) return null;
  empty(old);
  return [old, place(old, w, h)];
}

export function atlasTex(src, key) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height;
  const k = key || src;
  let s = typeof k === "string" ? byKey.get(k) : byObj.get(k);
  if (s) {
    if (s.src !== src && !(s.src instanceof ImageBitmap) && src instanceof ImageBitmap) s.src = src;  // keep the bitmap, let the <img> (its SVG document) go
    s.page.frame = atlas.frame;
    return s.tex;
  }
  if (!w || !h || w > MAX_SIDE || h > MAX_SIDE) return null;
  const got = slotFor(w, h);
  if (!got || !got[1]) return null;
  const [page, [x, y]] = got;
  s = { key: k, src, x, y, w, h, page };
  s.tex = new PIXI.Texture(page.base, new PIXI.Rectangle(x, y, w, h));
  page.slots.push(s); page.pending.push(s); page.used += w * h; page.dirty = true; page.frame = atlas.frame;
  if (typeof k === "string") byKey.set(k, s); else byObj.set(k, s);
  return s.tex;
}

export function atlasFrame() { atlas.frame++; }
export function atlasFlush() {
  for (const page of atlas.pages) if (page.dirty) { page.dirty = false; page.base.update(); }
  gauge("atlas pages", atlas.pages.length);
  gauge("atlas fill %", atlas.pages.length ? 100 * atlas.pages.reduce((n, p) => n + p.used, 0) / (atlas.pages.length * P * P) : 0);
  gauge("atlas evictions", atlas.evictions);
}
// the tab fell asleep and the GPU textures were dropped: each page goes up whole when drawn again
export function atlasLost() { for (const page of atlas.pages) page.pending = []; }
