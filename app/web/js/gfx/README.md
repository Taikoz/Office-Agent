# gfx/ — the graphics engine (in progress)

The home of the rendering engine that will replace the per-frame capture of Canvas2D calls (`iso/pixi.js`) with a retained Pixi scene.
Done so far: the measuring tools (phase 0), the runtime atlas (phase 1), rasterization by zoom tier (phase 2) and the cached terrace backdrop (phase 3).

| File | Role |
|---|---|
| `debug.js` | Leaf module (imports nothing). `?debug=1`: frame panel (fps, frame time p50/p95, rasterisations/s and which art, GPU uploads, depth-sort time, back-layer redraws, pieces/sprites per frame), `window.__gfx` = the last second's numbers, every failing frame logged. `?nogl=1`: Pixi disabled, Canvas2D only. Counters: `dcount(key, n, name)`, `dtime(key, ms)`, `frameDone(ms)`, `gauge(key, v)`. |
| `atlas.js` | The runtime atlas: the world's images (SVG art, the team's composed frames) packed into 2048² pages by shelves. `atlasTex(src, key)` gives the slot's texture (null if the image is over 512 px or no page can be emptied this frame: `iso/pixi.js` then makes a texture of its own). A new image goes up to the GPU alone (`texSubImage2D`), once: the ImageBitmap that replaces a loaded `<img>` reuses its slot (key `name\|state@scale`, `artKey` in `svg/base.js`). Budget 96 MB: the page drawn longest ago is emptied and refilled. After the tab slept (`PX.release()`), each page goes up whole again. |
| `raster.js` | Leaf. The art is rasterized at S × a zoom tier {0.75, 1, 1.5, 2}: the largest tier under the camera zoom, so an image is shown at 1 to ~1.5× and never shrunk (its thin outlines stay); hysteresis of 3 % around each boundary. `rasterTier(z)` (called by `iso/engine.js` each frame), `raster.tier`. The team's pixel-art frames are fixed-size canvases, not concerned. A scale change (tier, auto quality) no longer empties the SVG cache: the old images go as the least recently used, and the previous image is shown while the new one decodes. |
| `pancache.js` | `PanCache`: an expensive drawing that rarely changes kept as an image of the screen with a margin; copied while its key and the zoom stay the same and the camera moves less than the margin, drawn again otherwise. `exact`: copied only at a whole number of pixels (for what meets a live drawing). Let go after 10 s unused and when the tab sleeps. Used for the terrace's neighbouring roofs and our building's facades (`iso/rooftops.js`): a back-layer redraw there went from ~9.3 ms to ~0.6 ms (day) / 1.4 ms (night) at rest. The office and break room backs cost under 1 ms and are not cached. |

Rules:
- Art draws through `px()` / `text()` / `ART`, not the raw `ctx`: the direct `ctx.` calls in `items/` and `svg/` are counted by a ratchet in `tests/test_frontend.py` and can only go down.
- An art's state key (`isoState`) must take a bounded set of values (e.g. `frame % 3`): each new key is a new rasterised image.
