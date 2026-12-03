# app/web/js/ui/

The interface around the scene, and what every module shares.

| File | Role |
|---|---|
| `feedback.js` | Toasts (`toast`, `onToast`) and 8-bit sounds (`sfx`, sound on/off) — leaf module |
| `prefs.js` | Page preferences read everywhere (`focusMode`) — leaf module |
| `hud.js` | Sims-style HUD: the chief, action queue, clock |
| `panel.js` | Side panel (agent details) and canvas input |
| `actions.js` | The chief's action queue |
| `pie.js` | Circular action menu |
| `hover.js` | Hover outline and label on objects |
| `ux.js` | Keyboard shortcuts, focus mode button, seasonal decor |
| `chiefos.js` | ChiefOS shell: window, dock, folders |
| `integrations.js` | ⚙️ Réglages → 🔌 Intégrations |
| `project.js` | The project in focus, shared by the code views |
| `gitlab.js` | GitLab client shared by the code apps |
| `charts.js` | SVG charts of ChiefOS |
| `comic.js` | Comic strip of a delivered mission |
| `morning.js` | "While you were away" summary |
| `onetab.js` | One office at a time: other tabs sleep |
| `quality.js` | Frame rate and drawing quality |
| `timelapse.js` | 🎬 The day in a minute |
| `tutorial.js` | First steps of a new game |
| `pcgames.js` | Little games on the computers |
| `pcgames2.js` | Finer versions of those games |
