# hooks/ — Claude Code hooks of the plugin

`hooks.json` wires three events to `bin/office.py` (tried with `python3`, then `python`, then `py -3`):

| Event | Command | Effect |
|---|---|---|
| `PreToolUse` on `Agent` | `hook-launch` | A subagent starts: the office starts and opens if needed |
| `SessionStart` | `hook-session` | Refreshes the `ask.py` shim; `/clear` empties the office |
| `PermissionRequest` | `hook-permission` | The dev raises their arms 🔐 until you answer in the terminal |

They never block or fail a session.
