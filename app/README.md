# app/ — the office itself

Everything the plugin runs: a local Python server (standard library only) and the page it serves.

| Path | Role |
|---|---|
| `server.py` | Entry point: `python3 -I server.py [--port 8765] [--window 120] [--no-youtrack]`. Binds `127.0.0.1`, builds the handler of `office/routes.py` |
| `ask.py` | Lets an agent ask the user a blocking question through the office and wait for the answer (copied as a stable shim to `~/.claude/agent-office/ask.py`) |
| `office/` | The server package: transcripts → live state, the JSON API, integrations, ChiefOS back ends |
| `web/` | The page: `index.html`, CSS, ES modules (no build step), sprite atlas, service worker |
| `sprites/` | Sources and build tools of the pixel-art people (paper-doll layers → `web/sprites/atlas.png`) |
| `tests/` | `unittest` suites: server modules and the front end's structure |

## Run and test

```
python3 -I server.py --port 8791      # a second office next to yours; open http://127.0.0.1:8791/?demo=1&debug=1
python3 -I -m unittest discover -s tests
```

`?demo=1` shows fake sessions and stores nothing; `?debug=1` logs every failing frame. After changing a file in `office/`, restart the server; the page reloads by itself when `web/` changes.

## Rules that hold everywhere

- **Read-only on Claude Code:** transcripts are never written. The only writes are the office's own state in `~/.claude/agent-office/` (`0700`, files `0600`), answers to questions, and actions the user confirms in the page.
- **Every `/api/` call needs the page token** (`X-Office-Token`, new at each start), except `/api/viewer`; every POST also checks `Host` and `Origin`.
- **No dependency:** no pip package, no npm package, no bundler. The front end is plain ES modules; Pixi is vendored in `web/js/vendor/`.
