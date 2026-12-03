// What a piece painted by hand drew this frame, as one number: every call made on its canvas and every property set
// (fillStyle, globalAlpha, font, transform…), with their arguments. Same number as last frame on the same canvas: same
// pixels, its texture need not go up to the GPU again (iso/pixi.js). Something whose content cannot be told from its
// arguments (a gradient, a pattern, a path object, another canvas) makes the trace unknown: uploaded every frame, as
// before.
//
//   const tr = tracer(g);       once per canvas context
//   tr.reset(); withCtx(tr.ctx, draw); tr.hash   → a number, or -1 when unknown

const ids = new WeakMap();
let nextId = 1;
const idOf = o => ids.get(o) || (ids.set(o, nextId++), ids.get(o));

export function tracer(g) {
  const st = { h: 0x811c9dc5 | 0, unknown: false };
  const mixNum = n => { st.h = Math.imul(st.h ^ (n | 0), 16777619); st.h = Math.imul(st.h ^ ((n * 4096) | 0), 16777619); };
  const mixStr = s => { for (let i = 0; i < s.length; i++) st.h = Math.imul(st.h ^ s.charCodeAt(i), 16777619); };
  const mix = v => {
    switch (typeof v) {
      case "number": mixNum(v); return;
      case "string": mixStr(v); return;
      case "boolean": mixNum(v ? 1 : 2); return;
      case "undefined": mixNum(3); return;
      case "object":
        if (v === null) { mixNum(4); return; }
        // images that never change once loaded: their identity is their content
        if ((typeof ImageBitmap !== "undefined" && v instanceof ImageBitmap) || (typeof HTMLImageElement !== "undefined" && v instanceof HTMLImageElement)) { mixNum(idOf(v)); return; }
        if (typeof DOMMatrix !== "undefined" && v instanceof DOMMatrix) { for (const k of ["a", "b", "c", "d", "e", "f"]) mixNum(v[k]); return; }
        if (Array.isArray(v)) { mixNum(v.length); v.forEach(mix); return; }
        st.unknown = true; return;  // a gradient, a pattern, a Path2D, a canvas: its content is not in its arguments
      default: st.unknown = true;
    }
  };
  const wrapped = new Map();
  const ctx = new Proxy(g, {
    get(t, p) {
      const v = t[p];
      if (typeof v !== "function") return v;
      let w = wrapped.get(p);
      if (!w) { w = (...a) => { mixStr(p); mixNum(a.length); for (const x of a) mix(x); return v.apply(t, a); }; wrapped.set(p, w); }
      return w;
    },
    set(t, p, v) { mixStr(p); mix(v); t[p] = v; return true; },
  });
  return {
    ctx,
    reset() { st.h = 0x811c9dc5 | 0; st.unknown = false; },
    get hash() { return st.unknown ? -1 : st.h >>> 0; },
  };
}
