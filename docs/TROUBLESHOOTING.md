# Troubleshooting

| Problem | Fix |
|---|---|
| The office doesn't open | Run `/office`. Check that `python3 --version` shows 3.9 or later. Read `~/.claude/agent-office/server.log`. |
| Windows: `Command 'git' not found` when adding the marketplace | Install Git for Windows, reopen Claude Code, run `/plugin marketplace add Taikoz/Office-Agent` again. |
| Windows: nothing happens, no server | Install Python from python.org with "Add python.exe to PATH" ticked, then restart Claude Code. |
| "Port already in use", or another app answers on the port | Pick another port: `{"port": 8790}` in `~/.claude/agent-office.json`. |
| No devs appear | Only sessions active in the last `window_minutes` are shown. After `/clear`, only new activity appears. Check that the project isn't listed in `exclude`. |
| "No graphical terminal available" when launching an agent | Install one of the terminals listed in [Requirements](../README.md#requirements). On Windows, use the native Claude Code build (`claude.exe`). |
| **🚀 Lancer** (launch) fails after a server restart | Reload the page (F5). The security token changes each time the server starts. |
| "Le bureau a besoin de WebGL" (the office needs WebGL) | Turn hardware acceleration on in the browser (Chrome: Settings → System), restart it and reload the page. Check `chrome://gpu`: WebGL must not be disabled. |
| Notifications don't show up | Click **🔔 ALERTES** and allow notifications for `127.0.0.1` in your browser. |

Useful commands (on Windows, replace `python3` with `python` or `py -3`):

```
python3 -I ~/.claude/agent-office/office.py open     # start if needed and open the page
python3 -I ~/.claude/agent-office/office.py status   # server status
python3 -I ~/.claude/agent-office/office.py stop     # stop the server
```
