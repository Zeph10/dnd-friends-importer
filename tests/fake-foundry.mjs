// A small fake Foundry with dnd5e-shaped documents, shared by the content tests.
import { JSDOM } from "jsdom";
export const MOD = "dnd-friends-character-importer";
const clone = o => (o === undefined ? o : JSON.parse(JSON.stringify(o)));
const getProperty = (o, k) => k.split(".").reduce((a, p) => (a == null ? undefined : a[p]), o);
const setProperty = (o, k, v) => { const ps = k.split("."); let a = o; for (const p of ps.slice(0, -1)) a = (a[p] ??= {}); a[ps.at(-1)] = v; return true; };
class Adv extends Map { constructor(list) { super(list.map(a => [a._id, { ...a, toObject: () => clone(a) }])); } }

export async function fakeFoundry({ system = "6.1.2", packs = [], lists = {}, weaponIds = {}, asArray = false } = {}) {
  const dom = new JSDOM("<!doctype html><body></body>");
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, CSS: { escape: s => String(s).replace(/["\\\]\[:.]/g, "\\$&") } });
  Object.defineProperty(globalThis, "navigator", { value: { clipboard: { writeText: async () => {} } }, configurable: true });
  let n = 0; const randomID = () => "id" + String(++n).padStart(14, "0");
  const docs = new Map(), notes = [], dialogs = [], hooks = {}, instances = new Map(), settings = new Map();
  class ApplicationV2 {
    constructor(o = {}) { this.options = o; this.rendered = false; }
    async render() { const el = await this._renderHTML(); if (!this.element) { this.element = document.createElement("div"); document.body.append(this.element); } this._replaceHTML(el, this.element); this.rendered = true; const id = this.constructor.DEFAULT_OPTIONS?.id; if (id) instances.set(id, this); return this; }
    close() { this.rendered = false; this.closed = true; }
  }
  globalThis.foundry = { applications: { api: { ApplicationV2, DialogV2: { prompt: async o => { dialogs.push(o); return true; }, confirm: async () => true } }, instances },
    utils: { deepClone: clone, getProperty, setProperty, hasProperty: (o, k) => getProperty(o, k) !== undefined, randomID, isNewerVersion: (a, b) => a.localeCompare(b, undefined, { numeric: true }) > 0 } };
  globalThis.Hooks = { once: (h, f) => (hooks[h] ??= []).push(f), on: (h, f) => (hooks[h] ??= []).push(f) };
  globalThis.CONST = { DOCUMENT_OWNERSHIP_LEVELS: { OWNER: 3 } }; globalThis.CONFIG = { DND5E: { weaponIds } };
  globalThis.ui = { notifications: { info: m => notes.push(["info", m]), warn: m => notes.push(["warn", m]), error: m => notes.push(["error", m]) } };
  const mk = (uuid, data) => { const raw = data.system?.advancement || [], list = Array.isArray(raw) ? raw : Object.values(raw); const id = uuid.split(".").at(-1);
    const d = { ...data, documentName: "Item", uuid, id, _id: id, system: { ...data.system, advancement: new Adv(list) }, sheet: { render() {} },
      toObject() { const o = clone({ ...data, _id: id }); o.system.advancement = asArray ? clone(list) : Object.fromEntries(list.map(a => [a._id, clone(a)])); return o; } };
    docs.set(uuid, d); return d; };
  const packList = packs.map(p => ({ visible: true, collection: p.id, title: p.title || p.id, documentName: "Item", metadata: { packageName: p.id.split(".")[0] }, items: p.items,
    getIndex: async () => p.items.map(d => ({ _id: d._id, uuid: `Compendium.${p.id}.Item.${d._id}`, name: d.name, type: d.type, system: d.system, flags: d.flags || {} })) }));
  for (const p of packs) for (const d of p.items) mk(`Compendium.${p.id}.Item.${d._id}`, d);
  globalThis.fromUuid = async u => { if (docs.has(u)) return docs.get(u); const m = /^Actor\.([^.]+)\.Item\.(.+)$/.exec(u); return m ? actors.get(m[1])?.items.get(m[2]) || null : null; };
  class FakeItem { constructor(data, parent) { Object.assign(this, clone(data)); this.id = this._id = randomID(); this.uuid = `Actor.${parent.id}.Item.${this.id}`; Object.defineProperty(this, "parent", { value: parent, enumerable: false }); }
    toObject() { return clone({ ...this }); } }
  class Items extends Array { get(id) { return this.find(i => i.id === id); } }
  class FakeActor {
    constructor(d) { Object.assign(this, clone(d)); this.id = this._id = randomID(); this.items = new Items(); this.flags ??= {}; this.system ??= {}; this.isOwner = true; this.sheet = { render: async () => {} }; this.uuid = `Actor.${this.id}`; }
    async update(u) { for (const [k, v] of Object.entries(u)) setProperty(this, k, clone(v)); return this; }
    getFlag(s, k) { return this.flags?.[s]?.[k]; } async setFlag(s, k, v) { (this.flags[s] ??= {})[k] = clone(v); } async unsetFlag(s, k) { delete this.flags?.[s]?.[k]; }
    toObject() { const { items, sheet, ...r } = this; return { ...clone(r), items: items.map(i => i.toObject()) }; }
    prepareData() { const lv = this.items.filter(i => i.type === "class").reduce((a, c) => a + Number(c.system.levels || 0), 0); setProperty(this, "system.attributes.hp.max", 10 * lv); setProperty(this, "system.details.level", lv); }
    async delete() { actors.contents.splice(actors.contents.indexOf(this), 1); }
  }
  const actors = { contents: [], get(id) { return this.contents.find(a => a.id === id); }, [Symbol.iterator]() { return this.contents[Symbol.iterator](); } };
  globalThis.Actor = { implementation: { create: async d => { const a = new FakeActor(d); actors.contents.push(a); return a; } } };
  globalThis.Item = { implementation: {
    createDocuments: async (arr, { parent }) => { const out = arr.map(d => new FakeItem(d, parent)); parent.items.push(...out); return out; },
    deleteDocuments: async (ids, { parent }) => { for (const id of ids) parent.items.splice(parent.items.findIndex(i => i.id === id), 1); },
    updateDocuments: async (ups, { parent }) => { for (const u of ups) { const it = parent.items.get(u._id); for (const [k, v] of Object.entries(u)) if (k !== "_id") setProperty(it, k, clone(v)); } } } };
  const spellLists = { options: Object.keys(lists).map(v => ({ value: v, type: v.split(":")[0] })), forType: (t, i) => ({ indexes: (lists[`${t}:${i}`] || []).map(name => ({ name })) }) };
  globalThis.dnd5e = { registry: { spellLists } };
  globalThis.game = { items: [], actors, version: "14.369", system: { id: "dnd5e", version: system }, i18n: { localize: x => x }, packs: packList, modules: { get: id => (id === MOD ? { version: "test" } : undefined) },
    settings: { get: (m, k) => settings.get(`${m}.${k}`), set: async (m, k, v) => { settings.set(`${m}.${k}`, clone(v)); }, register() {}, registerMenu() {} },
    user: { id: "u1", name: "GM", isGM: true, can: () => true, getFlag: () => undefined, setFlag: async () => {} }, users: { contents: [], activeGM: { isSelf: true } }, socket: { on() {}, emit() {} } };
  return { docs, notes, dialogs, hooks, actors, settings, mk, instances, clone };
}
export const wait = (ms = 25) => new Promise(r => setTimeout(r, ms));
/** Fill every open choice with legal picks, repeating because picks can open new choices. */
export async function fillChoices(app, skills = ["ins", "med"]) {
  app.skills = [...skills];
  for (let round = 0; round < 6; round++) {
    const used = new Set(app.skills); for (const s of [...app.coreDocs, ...app.featDocs]) for (const a of (s.doc.system.advancement.values?.() || [])) for (const g of (a.configuration?.grants || [])) used.add(String(g).split(":").pop());
    const mastery = new Set(); let open = 0;
    for (const d of app.advChoiceDefs) { const need = app.pickLimit(d), have = app.advChoices.get(d.id) || []; if (have.length >= need) { for (const v of have) { const k = String(v).split(":").pop(); (d.mode === "expertise" ? new Set() : used).add(k); mastery.add(v); if (d.type === "fighting-style") mastery.add(d.options.find(o => o.value === v)?.label); } continue; }
      if (d.type === "origin-search") { const r = app.featSearchCandidates("Savage Attacker", true)[0]; if (r) { app.advChoices.set(d.id, [r.uuid]); open++; } else app.deferred.add(d.id); continue; }
      const pick = [];
      for (const o of d.options) { if (pick.length >= need) break; const k = String(o.value).split(":").pop(); if (d.type === "fighting-style") { if (mastery.has(o.label)) continue; mastery.add(o.label); } if (d.mode === "expertise") { if (!used.has(k) || mastery.has("x" + k)) continue; mastery.add("x" + k); } else if (d.type === "trait" && used.has(k)) continue; else if (d.type === "weapon-mastery") { if (mastery.has(o.value)) continue; mastery.add(o.value); } if (d.type === "trait" && d.mode !== "expertise") used.add(k); pick.push(o.value); }
      app.advChoices.set(d.id, pick); open++; }
    if (!open) return; await app.rebuildChoiceDefs();
  }
}
