# Agent Office

**Watch your Claude Code agents work, live, in a pixel-art office in your browser.**

- **You are the chief:** your main Claude Code session. Move them around with the mouse.
- **Your subagents are the devs.** Each one sits at a desk; click one to see its screen (code changes and commands).
- **The ticket board** tracks the work: TO DO, IN PROGRESS, BLOCKED, DELIVERED.
- **ChiefOS**, the chief's computer, gathers your work tools: agent questions, merge requests and CI, tickets, deliveries, Sentry errors, costs, reports.
- **The game side** (break room, needs, buy mode, themes) is cosmetic: progress comes from your agents' real work and never affects them.

All your Claude Code sessions share the same office. **Everything runs locally**: a small Python server (standard library only) reads your transcripts in `~/.claude/projects` without changing them and listens only on `127.0.0.1`. Optional integrations (GitLab, Sentry, Slack, real weather) call only the services you connect.

> The interface is in French; the docs give French labels with their English meaning.

## Quick start

In Claude Code:

```
/plugin marketplace add Taikoz/Office-Agent
/plugin install agent-office@agent-office
```

Restart Claude Code (to load the plugin's hooks), then run `/office`: it opens http://127.0.0.1:8765/.
From then on the office opens by itself when a session launches a subagent. No agents yet? Try the demo: http://127.0.0.1:8765/?demo=1

## Requirements

- Claude Code with plugin support, **Python 3.9+** (`python3`, `python` or `py -3`) and a web browser with WebGL (hardware acceleration on).
- Optional, to launch agents from the office: a graphical terminal (gnome-terminal, konsole, xterm; Terminal on macOS; a console on Windows with the native `claude.exe`).
- **Windows:** install [Git for Windows](https://git-scm.com/download/win) and [Python](https://www.python.org/downloads/) (tick "Add python.exe to PATH") before the plugin. The built-in terminal app is Linux/macOS only.

## First run

A welcome screen asks for your name (the chief), the 8 devs' names, the cat's and the office's names, and an optional logo. Everything is saved in `~/.claude/agent-office/`; change it later in **👥 ÉQUIPE** (team).

## Documentation

| Document | Contents |
|---|---|
| [User guide](docs/USER-GUIDE.md) | The office, ChiefOS apps, the game side, letting agents ask you questions |
| [Configuration](docs/CONFIGURATION.md) | `~/.claude/agent-office.json` keys (see also [`agent-office.example.json`](agent-office.example.json)) |
| [Troubleshooting](docs/TROUBLESHOOTING.md) | Common problems and the `office.py` commands |
| [Privacy and security](docs/SECURITY.md) | What is read, stored, encrypted and sent |
| [ChiefOS architecture](docs/ARCHITECTURE-chiefos.md) | Integrations registry and generated apps (French) |
| [Code layout](app/README.md) | Server, front end, tests; each folder has its own README |

## Update and uninstall

```
/plugin marketplace update agent-office            # latest version
/plugin uninstall agent-office@agent-office        # uninstall
python3 -I ~/.claude/agent-office/office.py stop   # after either: the server restarts on the new version
```

Your team, save and settings stay in `~/.claude/agent-office/` and `~/.claude/agent-office.json`; delete them to start from scratch.

## Development

```
cd app && python3 -I -m unittest discover -s tests   # tests (server + front-end structure)
claude plugin validate .                             # plugin manifest
```

Start with [`app/README.md`](app/README.md).

MIT License — Adrien Quennehen.
