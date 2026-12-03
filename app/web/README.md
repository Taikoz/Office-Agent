# app/web/ — the page

Served by `office/routes.py`: `index.html` (with the page token and a CSP nonce) and, under `/static/`, only the `.css` and `.js` files of this folder plus the built sprite atlas. Nothing else is read from disk.

| File | Role |
|---|---|
| `index.html` | The page: canvas, HUD, panels; loads `js/index.js` |
| `css/` | Styles, one file per area, loaded in numeric order |
| `js/` | ES modules, no build step (see `js/README.md`) |
| `sprites/` | Built sprite atlas (`atlas.png`, `props.png`, `atlas.json`) and the sprite lab page |
| `sprites.html` | The sprite lab, at `/sprites` |
| `sw.js` | Service worker served at `/sw.js`: browser notifications and their action buttons |
