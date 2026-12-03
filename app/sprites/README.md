# The team's pixel sprites

Pixel-art characters built from layers ("paper doll"): a base body plus items per category, all on the same grid.
This is the only drawing of the characters in the whole office (isometric and 2D views, portraits, the chief's
editor): the old vector characters were removed (`web/js/svg/people.js`, see the git history, 0.29.0).

## Grid
- 40×64 px (8 px of margin above the head for tall hats), 60 frames = 15 poses × 4:
  standing, walking front, walking back, sitting (back, typing), drinking, typing (front, sitting), cheering, cheering back, talking,
  carrying (tray, plate, papers), playing (reaching forward), playing back, pouring, conductor, reading.
  The exact order, head offsets and hand anchor points: `rig.json`.
- Front = 3/4 turned toward the bottom right; the game mirrors the image for the other directions.
- Light from the top right. Dark outline on the shadow side, softer on the light side.

## Files
| Path | Role |
|---|---|
| `src/base_character.piskel` | body (`body`) and shadow (`shadow`); the other layers = default outfit, for reference |
| `src/<category>/template.piskel` | template: `ref` layer (the character, transparent), empty `behind` and `item` layers |
| `src/<category>/<item>.piskel` | one item: `item` layer, and `behind` for what goes behind the body (cape, jetpack, katana) |
| `src/props/<item>.piskel` | what a hand holds (1 or 2 frames, its own size); grip point in `props.json` |
| `palettes.json` | color ramps (7 tones), variants, ramps per category / item, default outfit |
| `rig.json` / `props.json` | written by make_pack: poses, hand anchors; grip of each held item |
| `tools/make_pack.py` | regenerates the base, templates and starter items: **it rewrites those files** (a Piskel edit on one of them would be lost: save it under another name) |
| `tools/build_sprites.py` | checks the sources and writes `web/sprites/atlas.png`, `props.png` and `atlas.json` |
| `build/` | previews written by the tools (catalog, poses, GIF) |

Categories, from back to front: `body`, `bottom`, `shoes`, `top`, `extra`, `face`, `beard`, `hair`,
`glasses`, `hat` (+ held items, drawn by hand).

## Add an item
1. Open `src/<category>/template.piskel` in https://www.piskelapp.com (Import → .piskel).
2. Draw on the `item` layer (onion skin to follow the previous frame). 4 "standing" frames are enough
   for a head item (hat, glasses…): the build copies them onto the other poses, following the head.
3. To make it recolorable: draw with its category's source ramp (`palettes.json`).
4. Save → Save offline as File → `src/<category>/<name>.piskel`.
5. `python3 -I app/sprites/tools/build_sprites.py`, then reload `/sprites`.

An item with its own ramps or default colors: add it to `ITEM_META` (make_pack.py) or
directly to `palettes.json` → `items`.

## In the office
`web/js/svg/pixelpeople.js` translates a character's look (haircut 0-8, outfit, beard, glasses, hat,
colors → nearest variant) into a pack outfit and composes its frames: `IsoAvatar.image()` (`web/js/svg/iso.js`) takes
the canvas directly, everything else goes through `personSvg()` (`web/js/svg/people.js`), which returns the image as SVG.
