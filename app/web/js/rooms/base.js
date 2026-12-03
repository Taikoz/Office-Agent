// The rooms. Each is a Room: what it draws each frame (render), what is under the pointer (hit: an id the click acts
// on, panel.js), what a click on its empty floor does (the chief walks there). The room on screen is `view`
// (lounge.js setView); the room bar lists the open ones (construct.js). Rooms: js/rooms/*.js.

import { hub, provide } from "../hub.js";
import { view } from "../world/lounge.js";
import { ISO } from "../iso/engine.js";
import { ctx, cv } from "../core/core.js";

export class Room {
  static all = new Map();  // id → room
  static get(id) { return Room.all.get(id); }
  static current() { return Room.all.get(view) || Room.all.get("office"); }
  constructor(id, label) { Object.assign(this, { id, label }); Room.all.set(id, this); }
  get open() { return true; }   // on the room bar
  render(_t) {}
  // the isometric view (iso/engine.js): every room has one (the mini-games keep their own screen)
  iso() { return !!this.renderIso; }
  // a frame: in isometric view (WebGL: without it, a message), or in 2D
  frame(t) {
    if (!this.iso()) { ISO.off(); return this.render(t); }
    if (!ISO.begin(this.id)) { ISO.end(); return noWebGL(); }
    try { this.renderIso(t, ISO); } finally { ISO.end(); }
  }
  hit(_x, _y) { return null; }
  floorClick(_p) {}
  click(_p, _t) { return false; }  // a click the room takes itself (a game, the meeting room's board and TV): true
  step(_dt, _t) {}
}

// no WebGL (disabled, or the graphics driver refused it): the office cannot be drawn, say why and how to fix it
function noWebGL() {
  const W = cv.width, H = cv.height, k = Math.max(1, W / 900);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#081746"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fbaa08"; ctx.font = `${Math.round(22 * k)}px VT323, monospace`;
  ctx.fillText("Le bureau a besoin de WebGL", W / 2, H / 2 - 22 * k);
  ctx.fillStyle = "#d5eeff"; ctx.font = `${Math.round(15 * k)}px VT323, monospace`;
  ctx.fillText("Active l'accélération matérielle du navigateur (Paramètres → Système), puis recharge la page.", W / 2, H / 2 + 10 * k);
  ctx.restore();
}

// used by modules loaded before this one, or written by another module (js/hub.js)
provide({ get Room() { return Room; } });
