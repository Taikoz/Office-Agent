# Privacy and security

- **Read-only:** the server never changes your transcripts.
- **Local only:** it listens on `127.0.0.1` only, unless you enable `network`. It also checks the `Host` header (DNS rebinding protection).
- **Every API route needs the page token:** `/api/` routes (transcripts, MRs, memory, search…) require the page's token, which changes at each server start. The only exception is `/api/viewer` (version and idle state, used by the plugin).
- **Protected actions:** launching an agent, answering a question or approving MMX memory is accepted only from the office page (same origin plus token).
- **No background launches:** an agent launched from the office opens in an interactive terminal, and you approve each permission yourself, as usual.
- **Terminal and files:** the built-in terminal, the skills editor and scheduling only accept folders inside your home folder. The editor only touches `skills/<name>/SKILL.md`, `agents/<name>.md` and `commands/<name>.md` in known `.claude` folders.
- **Isolated page:** a strict Content Security Policy means only the office's own scripts run, never an MR title, log or message. No third-party page can frame the office or read its responses.
- **Private files:** `~/.claude/agent-office/` is `0700` and everything inside it `0600`.
- **Encrypted tokens:** GitLab, Sentry and Slack tokens are never stored in plain text. The key (`~/.local/share/agent-office/vault.key`, tied to the machine) lives outside `~/.claude`, so a copy of `~/.claude` opens nothing. A token is only sent to its own server; redirects to another host are refused. Every connect, disconnect and check is logged in `~/.claude/agent-office/integrations-audit.jsonl` (no tokens or field values).
- **Keep agents out of these folders** by adding this to `~/.claude/settings.json`:
  ```json
  "permissions": {"deny": ["Read(~/.claude/agent-office/**)", "Read(~/.local/share/agent-office/**)"]}
  ```
- **No internal network probing:** the browser's frame check only contacts public addresses (never this machine, the internal network or `169.254.169.254`, redirects included).
- **Rate limits respected:** a service that answers 429 isn't called again until its delay ends (Retry-After, or 60 s).
- **Error analysis:** "Analyser avec Haiku 5" sends only the exception, code lines, environment and version, using `ANTHROPIC_API_KEY` or, failing that, your `claude` subscription.
- **Grafana:** the session driving Chrome only receives the error's service, environment, version and time, never its message or route. Also restrict the Claude in Chrome extension to your Grafana (per-site permissions).
- **Costs are estimates:** they show the API-equivalent price, for reference only.
