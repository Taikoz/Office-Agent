# app/web/js/ — the front end

Plain ES modules, no build step, no dependency except Pixi (vendored). `index.js` is the page's only script: it imports every module in the order they build the office, `main.js` last (polling loops and the animation loop).

## Dependency rules

- A module imports what it uses from modules loaded **before** it.
- What it needs from a module loaded **after** it (always inside a function), and any variable it writes in another module, goes through `hub.js`: the owner exposes it with `provide({ … })` at the end of its file. That list is the dependencies still to invert; `tests/test_frontend.py` keeps it from growing.
- **Leaf modules**, importable by any module however early it loads (nothing of the scene, the game or the agents): `core/html.js` (`esc`), `gfx/debug.js` (`?debug=1` frame metrics), `ui/feedback.js` (`toast`, `onToast`, `sfx`, sound), `ui/prefs.js` (`focusMode`), `world/catalog.js` (`CATALOG`, `defOf`, `styleOf`, `itemsIn`, `itemByUid`, `furni`). To share a name, prefer moving it into a leaf over going through `hub`.
- **Tool vs game:** `core`, `agents`, `apps`, `ui` are the tool (real agent data, ChiefOS); `sims`, `social`, `world`, `items`, `rooms`, `games`, `activities`, `incidents`, `happenings` are the game. The game may read the tool; imports the other way are counted by the ratchet and should go down.
- `?debug=1` logs every failing frame (otherwise one in 300).

## Folders

| Folder | Contents |
|---|---|
| `core/` | State, `/api/state` polling, demo mode, first run, notifications |
| `save/` | What the page keeps in the browser (`SaveSlot`, `Flag`) and the save file |
| `agents/` | The real work: devs at desks, launching, questions, budgets, report, timeline, dev screen, MMX, stats |
| `apps/` | ChiefOS apps (`OsApp`) |
| `ui/` | HUD, panels, shortcuts, menus, ChiefOS shell, shared feedback and preferences |
| `gfx/` | Graphics engine (in progress): frame metrics `?debug=1`, Canvas2D-only `?nogl=1` |
| `iso/` | The isometric view (engine, Pixi layers, shared room drawing) |
| `svg/` | Drawings (`SvgArt`), registered in `ART` / `SPRITES` |
| `world/` | Rooms, decor, buy and build mode, chief, cat, pets, seasons, sound, network visits |
| `rooms/` | Rooms (`Room`): drawing, clicks, floor |
| `items/` | Buy-mode objects (`Item`), registered in `CATALOG` |
| `sims/` | Needs, moods, wants, skills, careers, workday, money, XP |
| `social/` | Relationships, conversations, cooking, autonomy |
| `activities/` | Break-room activities (`Activity`) |
| `games/` | Mini-games (`MiniGame`) |
| `incidents/` | One-click office incidents (`Incident`) |
| `happenings/` | Daily events (`Happening`) |
| `vendor/` | Third-party code (Pixi) |

Each element family has its base class in its folder's `base.js` and one subclass per element; adding one is a new file plus an import in `index.js`.
