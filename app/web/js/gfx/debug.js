// Rendering measurements (?debug=1): what a frame costs and what the GPU receives, in a small panel over the office.
// No dependency: any module may count into it, however early it loads. Without ?debug=1 every call returns at once.
//   dcount("raster", 1, name)  something happened (here: an SVG rasterized, by art name), shown per second
//   dtime("sort", ms)          time spent in a step this frame, shown as ms per frame
//   frameDone(ms)              a frame was drawn in ms (main.js)
//   gauge("atlas pages", n)     a level, shown as it is now
// ?nogl=1 draws the isometric view without WebGL (the Canvas2D path), to compare.

const params = new URLSearchParams(location.search);
export const DEBUG = params.has("debug");
export const NOGL = params.has("nogl");

const W = { counts: new Map(), names: new Map(), times: new Map(), frames: [], from: performance.now() };
export function dcount(key, n = 1, name = "") {
  if (!DEBUG) return;
  W.counts.set(key, (W.counts.get(key) || 0) + n);
  if (name) { const m = W.names.get(key) || W.names.set(key, new Map()).get(key); m.set(name, (m.get(name) || 0) + n); }
}
export function dtime(key, ms) { if (DEBUG) W.times.set(key, (W.times.get(key) || 0) + ms); }
export function frameDone(ms) { if (DEBUG) W.frames.push(ms); }
const gauges = new Map();
export function gauge(key, v) { if (DEBUG) gauges.set(key, v); }

// the last second, for the panel and for scripts (window.__gfx in the console)
export const last = { fps: 0, p50: 0, p95: 0, perSec: {}, perFrame: {}, top: {}, gauges: {} };
let el = null;
function tick() {
  const now = performance.now(), sec = (now - W.from) / 1000, f = W.frames.slice().sort((a, b) => a - b), n = f.length;
  const q = p => n ? f[Math.min(n - 1, Math.floor(p * n))] : 0;
  Object.assign(last, { fps: n / sec, p50: q(0.5), p95: q(0.95), perSec: {}, perFrame: {}, top: {}, gauges: Object.fromEntries(gauges) });
  for (const [k, v] of W.counts) { last.perSec[k] = v / sec; last.perFrame[k] = n ? v / n : 0; }
  for (const [k, v] of W.times) last.perFrame[`${k} ms`] = n ? v / n : 0;
  for (const [k, m] of W.names) last.top[k] = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, c]) => `${name}×${c}`);
  W.counts.clear(); W.names.clear(); W.times.clear(); W.frames = []; W.from = now;
  render();
}
const fmt = v => v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : v.toFixed(2);
function render() {
  if (!el) {
    el = document.createElement("div"); el.id = "gfxdebug"; el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, { position: "fixed", left: "8px", bottom: "128px", zIndex: 60, padding: "6px 8px", font: "11px/1.35 ui-monospace, monospace",
      color: "#d7f5d0", background: "rgba(8, 12, 20, .82)", border: "1px solid #2d3a4a", borderRadius: "6px", pointerEvents: "none", whiteSpace: "pre", maxWidth: "46ch" });
    document.body.appendChild(el);
  }
  const ps = last.perSec, pf = last.perFrame, mb = (pf.upload_bytes || 0) / 1048576;
  el.textContent = [
    `fps ${fmt(last.fps)}   frame p50 ${fmt(last.p50)} ms  p95 ${fmt(last.p95)} ms`,
    `raster/s ${fmt(ps.raster || 0)}   ${(last.top.raster || []).join(" ")}`,
    `upload/frame ${fmt(pf.upload || 0)}  ${fmt(mb)} MB  (${fmt(mb * last.fps)} MB/s)  skipped ${fmt(pf.upload_saved || 0)}`,
    `sort ${fmt(pf["sort ms"] || 0)} ms  ${fmt(pf.sorted || 0)} pieces   back redraw/s ${fmt(ps.back || 0)} (${fmt(ps.back ? (pf["back ms"] || 0) * last.fps / ps.back : 0)} ms)`,
    `pieces/frame ${fmt(pf.piece || 0)}  sprites ${fmt(pf.sprite || 0)}  textures ${fmt(pf.textures || 0)}`,
    `atlas ${last.gauges["atlas pages"] ?? 0} pages  ${fmt(last.gauges["atlas fill %"] || 0)} % full  evictions ${last.gauges["atlas evictions"] || 0}  own textures/s ${fmt(ps.own_texture || 0)}`,
    NOGL ? "?nogl=1: Canvas2D path" : "",
  ].filter(Boolean).join("\n");
}
if (DEBUG) { setInterval(tick, 1000); window.__gfx = last; }
