# app/web/js/core/

Shared state and the page's basics.

| File | Role |
|---|---|
| `core.js` | Shared state (`data`, current session, selection), team and colors, desks and layout constants, canvas helpers (`px`, `text`), resize |
| `data.js` | `/api/state` polling, session tabs, the EN MISSION cards; formatting helpers |
| `html.js` | `esc()`: HTML escaping (leaf module) |
| `demo.js` | Demo mode (`?demo=1`): fake sessions, nothing stored |
| `notify.js` | Browser notifications (question, permission, blocked, delivery, MR, loop) |
| `setup.js` | First launch: the household, office name, logo |
