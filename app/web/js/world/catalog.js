// The buy-mode catalog and the placed objects, looked up everywhere (drawing, paths, activities, incidents…): no
// dependency on the scene, so any module may import it, however early it loads. Buy mode itself is world/build.js;
// the objects register in CATALOG as js/items/*.js load (items/base.js).

import { SaveSlot } from "../save/slot.js";

export const BUILD_KEY = "office-build";
export const CATALOG = [];
// 2: a new game: the rooms bare, everything to buy (and 25 000 § in the wallet, sims/money.js)
export const furni = new SaveSlot(BUILD_KEY, { items: [], seq: 0 }, { version: 2, migrations: { 2: () => ({ items: [], seq: 0 }) } }).data;

// by type, looked up hundreds of times a frame: an index, rebuilt when the catalog grows (items/*.js register as they load)
const defIndex = new Map();
let defIndexed = -1;
export const defOf = type => {
  if (defIndexed !== CATALOG.length) { defIndexed = CATALOG.length; defIndex.clear(); for (let i = CATALOG.length - 1; i >= 0; i--) defIndex.set(CATALOG[i].type, CATALOG[i]); }  // backwards: the first of a type wins, like find()
  return defIndex.get(type);
};
export const styleOf = it => { const d = defOf(it.type); return d.styles.find(s => s.id === it.style) || d.styles[0]; };
export const itemsIn = room => (furni.items || []).filter(it => it.room === room && defOf(it.type));
export const itemByUid = uid => (furni.items || []).find(it => it.uid === +uid);
