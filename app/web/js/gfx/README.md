# gfx/ — the graphics engine (in progress)

The home of the rendering engine that will replace the per-frame capture of Canvas2D calls (`iso/pixi.js`) with a retained Pixi scene.
Today it holds only the measuring tools (phase 0).

| File | Role |
|---|---|
| `debug.js` | Leaf module (imports nothing). `?debug=1`: frame panel (fps, frame time p50/p95, rasterisations/s and which art, GPU uploads, depth-sort time, back-layer redraws, pieces/sprites per frame), `window.__gfx` = the last second's numbers, every failing frame logged. `?nogl=1`: Pixi disabled, Canvas2D only. Counters: `dcount(key, n, name)`, `dtime(key, ms)`, `frameDone(ms)`. |

Rules:
- Art draws through `px()` / `text()` / `ART`, not the raw `ctx`: the direct `ctx.` calls in `items/` and `svg/` are counted by a ratchet in `tests/test_frontend.py` and can only go down.
- An art's state key (`isoState`) must take a bounded set of values (e.g. `frame % 3`): each new key is a new rasterised image.
