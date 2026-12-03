// The depth order of a room's pieces (iso/engine.js drawSorted), the same order as sorting every pair each frame,
// without sorting every pair each frame. The pieces with a footprint (furniture, objects on the floor) rarely move:
// which of two of them comes first is kept, as long as the footprints, heights and biases of all of them are the same,
// in the same order, as last frame. Only the pairs with someone or something standing on a point (people, pets) are
// compared again. Then the same choice as before (no piece left in front of it: the one nearest the back), through a
// heap instead of a scan; a cycle is broken the same way (the least blocked).
//
//   depthOrder(items, B, mid, before) → the indices of items in drawing order
//     B: their boxes [x0, y0, x1, y1]; mid: their depth keys; before(i, j): i must be drawn before j
// ?depthcheck=1 (with ?debug=1): every frame also sorted the old way, and the differences counted (dcount "depth_mismatch").

import { DEBUG, dcount } from "./debug.js";

const CHECK = DEBUG && new URLSearchParams(location.search).has("depthcheck");
let cache = { sig: "", out: [] };  // the static pieces: their signature and, for each, the static pieces after it

const sigOf = it => `${it.fp.join(",")}|${it.z || 0}|${it.bias || 0}`;

export function depthOrder(items, B, mid, before) {
  const n = items.length, stat = [], dyn = [];
  for (let i = 0; i < n; i++) (items[i].fp ? stat : dyn).push(i);
  const sig = stat.map(i => sigOf(items[i])).join(";");
  if (sig !== cache.sig) {  // the furniture changed: its pairs are sorted again (local indices among the statics)
    const out = stat.map(() => []);
    for (let a = 0; a < stat.length; a++) for (let b = a + 1; b < stat.length; b++) (before(stat[a], stat[b]) ? out[a].push(b) : out[b].push(a));
    cache = { sig, out };
    dcount("depth_rebuild");
  }
  const indeg = new Array(n).fill(0), out = Array.from({ length: n }, () => []);
  cache.out.forEach((list, a) => { const i = stat[a]; for (const b of list) { const j = stat[b]; out[i].push(j); indeg[j]++; } });
  // a pair with a dynamic piece: compared as before, with the lower index first (the same call as the full sort)
  for (const j of dyn) for (let i = 0; i < n; i++) {
    if (i === j || (items[i].fp === undefined && i > j)) continue;  // two dynamics: once, from the lower index
    const [lo, hi] = i < j ? [i, j] : [j, i];
    if (before(lo, hi)) { out[lo].push(hi); indeg[hi]++; } else { out[hi].push(lo); indeg[lo]++; }
  }
  const order = pick(n, indeg, out, mid);
  if (CHECK) {
    const ref = fullOrder(n, before, mid);
    if (ref.some((v, k) => v !== order[k])) dcount("depth_mismatch");
    dcount("depth_checked");
  }
  return order;
}

// the free piece (nothing before it left) nearest the back: mid, then the lower index; a cycle: the least blocked
function pick(n, indeg, out, mid) {
  const heap = [], done = new Array(n).fill(false), order = [];
  const less = (a, b) => mid[a] < mid[b] || (mid[a] === mid[b] && a < b);
  const push = v => { heap.push(v); let c = heap.length - 1; while (c) { const p = (c - 1) >> 1; if (!less(heap[c], heap[p])) break; [heap[c], heap[p]] = [heap[p], heap[c]]; c = p; } };
  const popMin = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) { heap[0] = last; let p = 0; for (;;) { const l = 2 * p + 1, r = l + 1; let m = p; if (l < heap.length && less(heap[l], heap[m])) m = l; if (r < heap.length && less(heap[r], heap[m])) m = r; if (m === p) break; [heap[m], heap[p]] = [heap[p], heap[m]]; p = m; } }
    return top;
  };
  for (let i = 0; i < n; i++) if (!indeg[i]) push(i);
  while (order.length < n) {
    let best = -1;
    while (heap.length) { const v = popMin(); if (!done[v] && !indeg[v]) { best = v; break; } }
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || indeg[i] < indeg[best] || (indeg[i] === indeg[best] && mid[i] < mid[best]))) best = i;  // a cycle: the least blocked
    done[best] = true; order.push(best);
    for (const j of out[best]) if (--indeg[j] === 0 && !done[j]) push(j);
  }
  return order;
}

// the old way, every pair (the reference for ?depthcheck=1)
function fullOrder(n, before, mid) {
  const indeg = new Array(n).fill(0), out = Array.from({ length: n }, () => []);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { if (before(i, j)) { out[i].push(j); indeg[j]++; } else { out[j].push(i); indeg[i]++; } }
  const done = new Array(n).fill(false), order = [];
  for (let k = 0; k < n; k++) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || mid[i] < mid[best])) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || indeg[i] < indeg[best] || (indeg[i] === indeg[best] && mid[i] < mid[best]))) best = i;
    done[best] = true; order.push(best); for (const j of out[best]) indeg[j]--;
  }
  return order;
}
