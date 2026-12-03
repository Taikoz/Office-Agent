// At what size the art is rasterized: S (canvas pixels per scene unit) × a tier of the camera zoom, so a piece is
// sharp when zoomed in and not oversized when zoomed out. The tier is the largest one under the zoom: the image is
// shown at 1 to ~1.5× (NEAREST), never shrunk, which would drop its thin outlines. Few tiers, with hysteresis: a wheel
// turn near a boundary does not rasterize everything twice. The team's pixel-art frames are not concerned (fixed-size canvases).
//   rasterTier(z)   the tier for the zoom z (iso/engine.js, every frame of a room)
//   raster.tier     the tier now (svg/base.js: an image is made at S × raster.tier)

export const TIERS = [0.75, 1, 1.5, 2];
export const raster = { tier: 1 };
const UP = 1.03, DOWN = 0.97;

export function rasterTier(z) {
  let i = TIERS.indexOf(raster.tier);
  while (i < TIERS.length - 1 && z > TIERS[i + 1] * UP) i++;
  while (i > 0 && z < TIERS[i] * DOWN) i--;
  return (raster.tier = TIERS[i]);
}
