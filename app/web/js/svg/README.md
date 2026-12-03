# app/web/js/svg/

Drawings, as classes deriving from `SvgArt` (`base.js`): each piece knows its box and draws itself; registered in `ART` / `SPRITES`, e.g. `ART.arcade.draw(x, y, { frame, playing })`. Theme drawings are `iso<theme>.js`, paired with `items/<theme>.js`.

| File | Role |
|---|---|
| `base.js` | `SvgArt`, `StaticArt`, `Sprite`, `Figure`, the registries |
| `sprites.js` | Logo and flat pixel sprites |
| `figures.js` | The team, the chief, the cat, the dog, the plumbob |
| `people.js` | People from the pixel sprite pack |
| `pixelpeople.js` | The sprite pack (built from `app/sprites/`) |
| `office.js` | Office pieces: bug, podium, plant, incidents, cups, bell, espresso machine |
| `lounge.js` | Break-room games and furniture |
| `kitchen.js` | Fridge, stove, table, plates |
| `furniture.js` | Buy-mode objects (2D) |
| `meeting.js` | Meeting room |
| `terrace.js` | Roof terrace |
| `sky.js` | Windows and the sky behind them |
| `seasons.js` | Seasonal decorations |
| `hud.js` | SVG of the HTML interface |
| `iso.js` | Isometric furniture built from boxes |
| `isokitchen.js` | Isometric kitchen units |
| `isolights.js` | Lights |
| `isodeco.js` | Decoration |
| `isofurni3.js` | More furniture |
| `isogadgets.js` | Computers and gadgets |
| `isosport.js` | Gym and library |
| `isobar.js` | The bar |
| `isoafterwork.js` | The rooftop afterwork |
| `isomagic.js` | 🪄 Wizard school theme |
| `isoscifi.js` | 🚀 Space station theme |
| `isomanor.js` | 🦇 Haunted manor theme |
| `isopirate.js` | 🏴‍☠️ Pirate ship theme |
| `isojapon.js` | ⛩️ Japanese house theme |
| `isobeach.js` | 🏖️ Beach club theme |
