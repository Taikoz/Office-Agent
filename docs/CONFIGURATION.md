# Configuration

Everything works with the defaults. To customize, create `~/.claude/agent-office.json`. See `agent-office.example.json` for a full example.

### General

| Key | Purpose | Default |
|---|---|---|
| `port` | Server port | `8765` |
| `window_minutes` | How long an inactive session stays visible | `120` |
| `open_browser` | Open the browser automatically | `true` |
| `exclude` | Path fragments of projects never to show | `[]` |
| `ticket_regex` | Ticket ID format read from agent missions | `ABC-123` style |
| `chief_name`, `team` | Names suggested on first run (after that, the saved team is used) | `Chef`, default names |
| `agents` | Label and color per agent, e.g. `{"my-agent": {"label": "DEVELOPER", "color": "#5aa9ff"}}` | Name and color from the agent file |
| `phases` | Progress steps per agent: `[[label, regex], …]` | Exploration / Editing / Checks / Report |
| `launch_dir` | Folder where agents launched from the office start | `~` |
| `network` | `{"enabled": true}` allows ChiefOS → Network (office open on the internal network, discovery of other offices). Otherwise the server refuses it and listens on nothing but `127.0.0.1`. | `{"enabled": false}` |
| `integration_hosts` | Allowed hosts for integrations, e.g. `["gitlab.my-company.com", "*.my-company.com"]` | any |

### Tools and deliveries

| Key | Purpose | Default |
|---|---|---|
| `mmx` | Folder of an MMX memory: enables the filing cabinet and approval of proposals | off |
| `youtrack_tools`, `youtrack_backlog_query` | Folder with a `yt.py` client: YouTrack ticket state and the TO DO column (one query, or a list whose results are merged) | off |
| `gitlab_tools` | Folder with a `gl.py` client: CI and merge state of the agents' MRs | off |
| `audit_log` | Security audit `audit-log.json` file: findings earn XP | off |
| `to_verify_regex` | Command that counts as "ticket moved to To Verify" | `yt.py command … to verify` |
| `deploy_repo` | GitLab path of the deployment repo (e.g. `group/devops/k8s-deployments`): enables 🚚 Deliveries | off |
| `deploy_path` | Folder of the `<app>/<env>/*.yaml` values in that repo | `applications` |
| `deploy_ref` | Branch to read | default branch |
| `deploy_projects` | `{"<app>": "<GitLab project>"}` when the image path doesn't say which project builds it | `{}` |
| `deliveries_days` | Days of merged MRs to track (1 to 60) | `14` |

After changing the file, restart the server:

```
python3 -I ~/.claude/agent-office/office.py stop
```

then run `/office`.
