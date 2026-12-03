# app/office/ — the server package

Turns Claude Code transcripts (`~/.claude/projects/*/<session>.jsonl` and `<session>/subagents/agent-*.jsonl`) into the office's live state, and serves ChiefOS's back ends. Standard library only.

`routes.py` is the only HTTP entry: it checks the page token (and `Host` / `Origin` on POST), then calls the modules below. `config.py` is imported by almost everything (paths, settings, limits).

## Core: transcripts → live office

| File | Role |
|---|---|
| `config.py` | Settings (`~/.claude/agent-office.json` over defaults), paths (`STATE_DIR`, `WEB`), page token, version, agent discovery |
| `transcripts.py` | Reads transcripts: tails, tool calls, state of a subagent or a main session |
| `live.py` | Live view: active main sessions with their subagents and game state (`/api/state`) |
| `detail.py` | One agent in detail: progress by phase, timeline, code edits, terminal (`/api/agent`) |
| `waiting.py` | Agents waiting for a permission in their terminal |
| `worktrees.py` | Agents launched in their own git worktree |
| `questions.py` | Blocking questions asked through `ask.py`, answered from the page |
| `launcher.py` | Launch `claude --agent <name>` in a new terminal from the page |
| `game.py` | Game layer computed from the real work: scene events, bosses, XP, achievements, quests |
| `history.py` | Past runs: the evening report and one ticket's history |
| `perf.py` | Stats per agent type over the last days |
| `team.py` | The user's team, office name and logo |
| `savegame.py` | The game's progress saved to a file |
| `routes.py` | HTTP handler: JSON API, static files of `web/`, CSP, token checks |

## Costs

| File | Role |
|---|---|
| `pricing.py` | API list prices, to estimate what a transcript would cost |
| `billing.py` | Whether Claude Code is billed per token or by subscription (budgets off on a subscription) |
| `usage.py` | One pass over each transcript, shared by the 🧭 Process tabs |
| `spend.py` | 💸 Coûts: spending of every conversation per day, model, token kind, project, agent |

## Integrations (read-only, tokens sealed in `vault.py`)

| File | Role |
|---|---|
| `integrations.py` | Registry of external services: connectors, auth fields, declared reads, connection states, audit log |
| `apps.py` | Generated apps (`apps.json`) built from a connector's views |
| `vault.py` | Tokens encrypted at rest; `open_authed()` never follows a redirect to another host |
| `gitlab.py` | GitLab with the user's `read_api` token |
| `deliveries.py` | 🚚 Livraisons: each merged MR from merge to production |
| `pipelines.py` | CI and merge state of the agents' MRs, through `gl.py` |
| `sentry.py` | 🐞 Erreurs: Sentry issues, alerts, Haiku analysis |
| `slack.py` | 🆘 Support: one Slack channel |
| `tickets.py` | YouTrack ticket states and backlog, through `yt.py` |
| `framecheck.py` | Whether a site may be framed in the ChiefOS browser (public addresses only) |

## ChiefOS workshop and insight

| File | Role |
|---|---|
| `improve.py` | 🧭 Process: one entry point for its tabs and actions |
| `process.py` | Are the delivery rules of `CLAUDE.md` followed? |
| `failures.py` | Why failed missions failed |
| `efficiency.py` | Where the context goes, which model each agent needs |
| `permissions.py` | Permission rules worth adding to Claude Code's settings |
| `readiness.py` | Is a ticket ready to hand to an agent? |
| `agentversions.py` | Did the last change of an agent's definition help? |
| `mmxhygiene.py` | MMX memory housekeeping |
| `insights.py` | 💡 Idées: what recent transcripts say about the way of working |
| `lessons.py` | 📚 Leçons: lessons harvested from past missions, added to prompts with consent |
| `knowhow.py` | 🗺️ Compétences: who knows what |
| `quips.py` | Devs' lines about their real work, written by Claude Haiku (opt-in, daily quota) |
| `blueprints.py` | 🧩 Blueprints: targets and publication of a designed skill, agent or hook |
| `claudefiles.py` | 📝 Skills & agents: list and edit files of `.claude` folders |
| `schedules.py` | ⏰ Planification: agents launched at set times |
| `terminal.py` | 💻 Terminal: pseudo-terminal shells driven over HTTP (Linux/macOS) |
| `mmx.py` | MMX memory, read-only, plus approve/apply on the user's click |
| `net.py` | Optional internal-network mode (other chiefs, visits, chat): a separate server, off by default |

## Conventions

- A module that keeps state writes its own JSON file under `config.STATE_DIR` (each with its own `load` / `save` for now).
- Background refreshes (tickets, pipelines, insights…) run in daemon threads and serve a cache; a page request never waits on a slow service.
- Errors shown to the user are in French and never contain a token.
