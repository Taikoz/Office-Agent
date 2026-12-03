# app/tests/ — test suites

```
cd app && python3 -I -m unittest discover -s tests
```

Standard library only; no network (services are mocked), no browser, no node.

| File | Role |
|---|---|
| `test_office.py` | Server modules: transcripts, live state, launcher, config, routes and token checks, vault, GitLab, terminal, network mode, quips, lessons… |
| `test_integrations.py` | Integrations registry: connectors, connection states, declared reads |
| `test_apps.py` | Generated apps |
| `test_sentry.py` | Sentry client, alerts, analysis |
| `test_deliveries.py` | Deliveries: MR → release → environments |
| `test_process.py` | 🧭 Process tabs |
| `test_spend.py` | 💸 Coûts |
| `test_frontend.py` | Front-end structure, see below |

## test_frontend.py

Reads `web/js` as text (a small JS scanner, no execution) and checks that:

- every import names an existing file and an exported name, and no name is imported twice;
- every module is loaded (by `index.js` or another module);
- the leaf modules (`core/html.js`, `gfx/debug.js`, `gfx/atlas.js` (Pixi only), `gfx/raster.js`, `gfx/trace.js`, `gfx/depth.js`, `ui/feedback.js`, `ui/prefs.js`, `world/catalog.js`) import nothing of the scene, the game or the agents.

It also holds a **ratchet**: the names going through `hub`, the `hub.<name>` references and the imports from the tool (`core`, `agents`, `apps`, `ui`) into the game, and the direct `ctx.` calls in `items/` and `svg/`, can only go down. When one goes down, the test fails and tells you the new number: lower the baseline at the top of the file to lock the gain in.
