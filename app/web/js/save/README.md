# app/web/js/save/

What the page keeps in this browser, and the save file.

| File | Role |
|---|---|
| `slot.js` | `SaveSlot`: one piece of state (key `office-*`, defaults, version, migrations) |
| `flag.js` | `Flag`: an on/off preference |
| `file.js` | Sync with `~/.claude/agent-office/save.json` (`office/savegame.py`) |
