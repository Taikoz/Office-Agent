// Preferences of the page read everywhere, with no dependency on the scene: any module may import them, however early
// it loads. The buttons that change them stay with their UI (ui/ux.js for focus mode).

import { Flag } from "../save/flag.js";

/* focus mode: only what the work says — no cat, weather, particles, coffee walks, stand-ups or chatter */
const focusFlag = new Flag("office-focus");
export let focusMode = focusFlag.on;
export function setFocusMode(on) { focusMode = focusFlag.set(on); return focusMode; }
