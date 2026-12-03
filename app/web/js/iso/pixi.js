// The isometric view in three layers, stacked over each other at the size of the scene:
//  - the back layer (a 2D canvas): the floor, the walls and what hangs on them, the sky of the terrace;
//  - the world (PixiJS, WebGL): the furniture, the objects, the team, the chief, the pets, sorted by depth;
//  - the scene's canvas on top: bubbles, names, moods, effects, and the pointer (it takes the clicks).
// A piece of the world is captured while its usual drawing code runs: every SVG image it draws (svg/base.js artHook)
// becomes a sprite with the canvas transform of that moment; what it paints by hand (px, text: a screen, a cup) lands
// on a small canvas of its own, a sprite over it. WebGL is required: without it the room shows a message instead
// (rooms/base.js; ?nogl=1 shows it).
// The images live in the runtime atlas (gfx/atlas.js): a few big textures, a new image uploaded alone and once. A
// piece's own canvas goes up to the GPU only when what it painted changed (gfx/trace.js: the same calls as last frame
// on the same canvas, the same pixels).

import * as PIXI from "../vendor/pixi.min.js";
import { S, ctx, cv, raw, withCtx } from "../core/core.js";
import { artHook, artKey } from "../svg/base.js";
import { DEBUG, NOGL, dcount } from "../gfx/debug.js";
import { atlasFlush, atlasFrame, atlasLost, atlasTex } from "../gfx/atlas.js";
import { tracer } from "../gfx/trace.js";
import { FRAME_FEET, pixelFrames } from "../svg/pixelpeople.js";

PIXI.BaseTexture.defaultOptions.scaleMode = PIXI.SCALE_MODES.NEAREST;
const back = document.createElement("canvas"), world = document.createElement("canvas");
back.id = "c-back"; world.id = "c-world";
for (const c of [back, world]) { c.className = "isolayer"; c.style.display = "none"; c.setAttribute("aria-hidden", "true"); }
cv.before(back, world);
const backCtx = back.getContext("2d");
let app = null, failed = false;
function pixi() {
  if (app || failed) return app;
  if (NOGL) { failed = true; return null; }  // ?nogl=1: as without WebGL (the message)
  try { app = new PIXI.Application({ view: world, width: cv.width, height: cv.height, backgroundAlpha: 0, antialias: false, resolution: 1, autoStart: false, sharedTicker: false }); }
  catch (e) { failed = true; console.warn("Agent Office: no WebGL, the office cannot be drawn", e); }
  // the textures of images no longer drawn (another state, another scale) leave the GPU after ~30 s, not 2 minutes
  if (app?.renderer.textureGC) { app.renderer.textureGC.maxIdle = 900; app.renderer.textureGC.checkCountMax = 300; }
  return app;
}

// the texture of an image: its slot in the atlas, or a texture of its own (too big, or the atlas full this frame)
const textures = new WeakMap(), frameBases = new Set();
function texFor(src) {
  let t = atlasTex(src, artKey.get(src)) || textures.get(src);
  if (!t) { t = new PIXI.Texture(new PIXI.BaseTexture(src)); textures.set(src, t); dcount("own_texture"); }
  frameBases.add(t.baseTexture);
  return t;
}
// sprites and small canvases, reused frame after frame
const sprites = [], scratch = [], M = new PIXI.Matrix();  // M: one matrix for all (setFromMatrix copies it)
let nSprite = 0, nScratch = 0;
function sprite() {
  let s = sprites[nSprite++];
  if (!s) { s = new PIXI.Sprite(); sprites.push(s); }
  s.alpha = 1; s.tint = PX.pieceTint; return s;
}
function scratchCanvas(w, h) {
  let k = scratch[nScratch++];
  if (!k) { const c = document.createElement("canvas"), g = c.getContext("2d"); k = { c, g, tr: tracer(g), sig: "", big: 0 }; scratch.push(k); }
  // far too big for what it serves for a second (a bigger piece used it once): back to its size, the whole canvas
  // goes up to the GPU at each change of the piece
  k.big = k.c.width * k.c.height > 4 * w * h && k.c.width * k.c.height > 65536 ? k.big + 1 : 0;
  if (k.big > 30) { k.c.width = k.c.height = 0; k.big = 0; }
  if (k.c.width < w || k.c.height < h) {  // grows: its texture is rebuilt then
    k.c.width = Math.max(k.c.width, w); k.c.height = Math.max(k.c.height, h); k.g.imageSmoothingEnabled = false;
    if (k.tex) k.tex.destroy(true);
    k.tex = new PIXI.Texture(new PIXI.BaseTexture(k.c)); k.sig = "";
  }
  if (!k.tex) k.tex = new PIXI.Texture(new PIXI.BaseTexture(k.c));
  return k;
}

// the team's pixel art: a whole number of screen pixels per sprite pixel, the same across and down, the feet kept
// where they were, the corner on a screen pixel (every pixel of the sprite the same width)
function pixelPerfect() {
  const z = app.stage.scale.x, kx = Math.abs(M.a) * z, ky = M.d * z, n = Math.max(1, Math.round(ky));
  const fx = n / kx, fy = n / ky;
  if (!isFinite(fx) || !isFinite(fy)) return;
  const ax = FRAME_FEET.x, ay = FRAME_FEET.y, lx = M.a * ax + M.tx, ly = M.d * ay + M.ty;  // the feet, in the stage
  M.a *= fx; M.d *= fy; M.tx = lx - M.a * ax; M.ty = ly - M.d * ay;
  const sx = z * M.tx + app.stage.position.x, sy = z * M.ty + app.stage.position.y;
  M.tx += (Math.round(sx) - sx) / z; M.ty += (Math.round(sy) - sy) / z;
}

export const PX = {
  tint: 0xffffff,       // the colour of the hour (iso/rooms.js: warm at sunset)
  pieceTint: 0xffffff,  // the light of the piece being drawn (iso/engine.js drawSorted, iso/rooms.js spriteTint)
  get on() { return !!app && !failed; },
  // a frame starts: the layers at the scene's size and place, the back layer cleared, the world emptied, the
  // scene's canvas cleared (it only carries what floats over the world now)
  // (keepBack: the back layer as it is, not redrawn this frame: iso/engine.js)
  begin(cam = { x: 0, y: 0 }, z = 1, keepBack = false) {
    if (!pixi()) return false;
    for (const c of [back, world]) {
      c.style.display = "";
      if (c.style.width !== cv.style.width || c.style.height !== cv.style.height) { c.style.width = cv.style.width; c.style.height = cv.style.height; }
      const left = `${cv.offsetLeft}px`, top = `${cv.offsetTop}px`;  // written only when it moved: each write costs a style pass
      if (c.style.left !== left) c.style.left = left;
      if (c.style.top !== top) c.style.top = top;
    }
    if (back.width !== cv.width || back.height !== cv.height) { back.width = cv.width; back.height = cv.height; backCtx.imageSmoothingEnabled = false; keepBack = false; }
    if (app.renderer.width !== cv.width || app.renderer.height !== cv.height) app.renderer.resize(cv.width, cv.height);
    if (!keepBack) {
      backCtx.setTransform(1, 0, 0, 1, 0, 0); backCtx.clearRect(0, 0, back.width, back.height);
      backCtx.setTransform(z, 0, 0, z, -cam.x * z * S, -cam.y * z * S);  // the camera
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!document.body.classList.contains("iso-layers")) document.body.classList.add("iso-layers");  // not at every frame: a style pass of the whole page each time
    app.stage.removeChildren(); nSprite = 0; nScratch = 0; atlasFrame(); frameBases.clear();
    app.stage.scale.set(z); app.stage.position.set(-cam.x * z * S, -cam.y * z * S);
    return true;
  },
  // what is painted behind the world
  back(fn) { return withCtx(backCtx, fn); },
  // one piece of the world; box: where it can draw on the screen (scene units), for its own canvas
  piece(box, draw) {
    const bx = Math.floor(box.x * S), by = Math.floor(box.y * S), bw = Math.ceil(box.w * S) + 2, bh = Math.ceil(box.h * S) + 2;
    const k = scratchCanvas(bw, bh), g = k.g, first = app.stage.children.length;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, bw, bh); g.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, -bx, -by);
    artHook.emit = (img, x0, y0, dw, dh, flip) => {
      const m = g.getTransform(), sx = (flip ? -dw : dw) / (img.naturalWidth || img.width), sy = dh / (img.naturalHeight || img.height), ox = flip ? x0 + dw : x0;
      const s = sprite(); s.texture = texFor(img); s.alpha = g.globalAlpha; dcount("sprite");
      M.set(m.a * sx, m.b * sx, m.c * sy, m.d * sy, m.a * ox + m.c * y0 + m.e + bx, m.b * ox + m.d * y0 + m.f + by);
      if (pixelFrames.has(img) && !m.b && !m.c) pixelPerfect();
      s.transform.setFromMatrix(M);
      app.stage.addChild(s);
    };
    raw.drawn = false; k.tr.reset();
    try { withCtx(k.tr.ctx, draw); } finally { artHook.emit = null; }
    dcount("piece");
    if (raw.drawn) {  // painted by hand: over the images of the piece
      const h = k.tr.hash, sig = h < 0 ? "" : `${h}|${bx}|${by}|${bw}|${bh}`;
      if (!sig || sig !== k.sig) {  // something else than last frame on this canvas (or unknown): the pixels go up
        k.sig = sig;
        k.tex.frame = new PIXI.Rectangle(0, 0, bw, bh); k.tex.updateUvs(); k.tex.baseTexture.update();
        dcount("upload"); dcount("upload_bytes", k.c.width * k.c.height * 4, h < 0 ? "unknown" : "changed");  // the whole scratch canvas goes up again
      } else dcount("upload_saved");
      const s = sprite(); s.texture = k.tex; frameBases.add(k.tex.baseTexture); s.transform.setFromMatrix(M.set(1, 0, 0, 1, bx, by));
      app.stage.addChild(s);
    } else nScratch--;  // nothing painted: its canvas serves the next piece
    return first;
  },
  end() { if (!this.on) return; atlasFlush(); dcount("textures", frameBases.size); app.renderer.render(app.stage); },
  // the tab falls asleep (ui/onetab.js): the textures leave the GPU (uploaded again when drawn) and the pieces'
  // canvases shrink
  release() {
    if (!app) return;
    const tm = app.renderer.texture;
    for (const t of [...tm.managedTextures]) if (t) tm.destroyTexture(t);
    atlasLost();
    for (const k of scratch) { k.c.width = k.c.height = 0; k.sig = ""; }
  },
  // back to the 2D view: the layers hidden
  off() { if (back.style.display === "none") return; back.style.display = world.style.display = "none"; document.body.classList.remove("iso-layers"); },
};
// ?debug=1: the Pixi application and the pieces' canvases, for checks from the console
if (DEBUG) window.__px = { app: () => app, scratch };
