# app/web/js/apps/

ChiefOS applications. Each is an `OsApp` (`base.js`): icon, name, `render`, `mount`, badge, live refresh; folders and the simple/advanced mode are declared there. New app = new file + import in `index.js`.

| File | Role |
|---|---|
| `base.js` | `OsApp`, folders (`SPACES`) |
| `today.js` | ☀️ Aujourd'hui, the opening screen |
| `inbox.js` | 📥 À traiter |
| `questions.js` | 📬 Questions |
| `alerts.js` | 🚨 Alertes |
| `notifs.js` | 🔔 Notifications (listens to `onToast`) |
| `codehome.js` | 🧭 Vue d'ensemble (Code & CI) |
| `gitlab.js` | 🦊 GitLab |
| `mr.js` | 🔀 Merge requests of the session's agents |
| `pipes.js` | 🔴 Pipelines |
| `deliveries.js` | 🚚 Livraisons |
| `errors.js` | 🐞 Erreurs (Sentry) |
| `support.js` | 🆘 Support (Slack) |
| `generated.js` | Apps generated from an integration |
| `tickets.js` | 🎫 Tickets |
| `planning.js` | 📅 Planning |
| `schedule.js` | ⏰ Planification |
| `dashboard.js` | 📊 Tableau de bord |
| `costs.js` | 💸 Coûts |
| `report.js` | 📋 Rapport du jour |
| `week.js` | 🗓️ Semaine |
| `debriefs.js` | 🧾 Débriefs and failure memory |
| `process.js` | 🧭 Process |
| `ideas.js` | 💡 Idées |
| `lessons.js` | 📚 Leçons |
| `skillmap.js` | 🗺️ Compétences |
| `blueprint.js` | 🧩 Blueprints |
| `skills.js` | 📝 Skills & agents |
| `mmx.js` | 🧠 MMX |
| `terminal.js` | 💻 Terminal |
| `browser.js` | 🌐 Navigateur |
| `meteo.js` | 🌦️ Météo |
| `team.js` | 👥 Équipe |
| `money.js` | 💰 Comptes |
| `network.js` | 🌐 Réseau (internal network) |
| `messages.js` | 💬 Messages between chiefs |
| `settings.js` | ⚙️ Réglages |
| `dev.js` | Hidden cheats (`testingcheats true` in the terminal) |
