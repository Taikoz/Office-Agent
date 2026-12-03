# bin/ — plugin launcher

`office.py` is what the plugin's hooks (`hooks/hooks.json`) and the `/office` command run. It starts the server of `app/` if needed, opens the page when no tab is watching, and keeps the stable shims in `~/.claude/agent-office/` (`office.py`, `ask.py`) pointing at the installed version.

| Command | Used by |
|---|---|
| `hook-launch` | PreToolUse(Agent): adds validated lessons to the subagent's prompt, starts the server, opens the page |
| `hook-lessons` | PreToolUse(Agent): only adds the lessons |
| `hook-session` | SessionStart: refreshes the `ask.py` shim; on `/clear`, empties the office |
| `hook-permission` | PermissionRequest: notes that an agent waits for the user's go (prints nothing) |
| `open` / `ensure` / `status` / `stop` | `/office`, `ask.py`, the user |

Hooks read the event JSON on stdin and never fail the session: problems are logged and the hook exits 0.
