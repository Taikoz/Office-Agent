// Feedback any module may give, however early it loads: toasts and the 8-bit sounds. No dependency on the scene or the
// game; what comes from later modules (the mixer's volume, the softer sounds) is read at call time through hub.

import { hub } from "../hub.js";
import { Flag } from "../save/flag.js";
import { esc } from "../core/html.js";

// listeners told of every toast (apps/notifs.js keeps them in the notification centre)
const toastListeners = [];
export function onToast(fn) { toastListeners.push(fn); }
export function toast(kicker, title, body, cls = "") {
  for (const fn of toastListeners) { try { fn(kicker, title, body, cls); } catch (err) { console.error("[office] toast listener", err); } }
  const box = document.getElementById("toasts"), el = document.createElement("div");
  el.className = `toast ${cls}`;
  el.innerHTML = `<small>${esc(kicker)}</small><b>${esc(title)}</b>${body ? `<p>${esc(body)}</p>` : ""}`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 6000);
  while (box.children.length > 4) box.firstChild.remove();
}

// 8-bit sounds, synthesized (no file); on by default (the browser waits for a first click), the choice is remembered;
// their volume is the "Effets" slider of the sound panel (world/ambience.js)
export const SFX = {
  meow: [[740, .07, "triangle"], [988, .06, "triangle"], [620, .22, "triangle"]],
  pass: [[523, .08], [659, .08], [784, .14]], fail: [[220, .15, "sawtooth"], [165, .28, "sawtooth"]], push: [[392, .06], [523, .06], [784, .1]],
  mr: [[880, .1, "triangle"], [1175, .3, "triangle"]], verify: [[660, .08, "triangle"], [990, .2, "triangle"]], commit: [[660, .05]],
  boss: [[392, .07], [523, .07], [659, .07], [1047, .32]], level: [[523, .09], [659, .09], [784, .09], [1047, .09], [1319, .35]],
  achievement: [[784, .1, "triangle"], [1047, .1, "triangle"], [1568, .32, "triangle"]],
  tap: [[1320, .025, "triangle"], [990, .03, "triangle"]],  // a button pressed, a door, a lever
  alarm: [[880, .2], [660, .2], [880, .2], [660, .2]],
};
// the sounds of world/sounds.js without an 8-bit version of their own
const SFX_ALIAS = { pong: "commit", dart: "commit", kick: "commit", wall: "commit", ding: "verify", question: "verify", deliver: "verify", blocked: "fail", ci: "fail", stuck: "fail" };
let audio = null;
const soundFlag = new Flag("office-sound", true);
export let soundOn = soundFlag.on;
// the page's one AudioContext, shared with the ambience (world/ambience.js); created on first use
export function audioContext() { return audio = audio || new AudioContext(); }
export function sfx(kind) {
  const vol = 0.05 * (hub.mix?.sfx ?? 1);
  if (!soundOn || vol <= 0 || hub.snd?.(kind)) return;  // the softer sounds of world/sounds.js, once the audio runs
  kind = SFX_ALIAS[kind] || kind;
  if (!SFX[kind]) return;
  try {
    audioContext();
    let at = audio.currentTime + 0.01;
    for (const [f, d, type = "square"] of SFX[kind]) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(audio.destination); o.start(at); o.stop(at + d);
      at += d * 0.9;
    }
  } catch (_) { /* audio unavailable */ }
}
function renderSoundBtn() { const b = document.getElementById("sndbtn"); b.innerHTML = `${soundOn ? "🔊" : "🔈"}<span class="lbl"> SON : ${soundOn ? "ON" : "OFF"}</span>`; b.classList.toggle("on", soundOn); }
export function setSound(on) { soundOn = !!on; soundFlag.set(soundOn); renderSoundBtn(); hub.onSound?.(soundOn); }
document.getElementById("sndbtn").onclick = () => { setSound(!soundOn); sfx("pass"); };
renderSoundBtn();
