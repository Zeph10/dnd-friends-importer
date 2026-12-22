// Finding content: compendium rules, browsing, dropping, remembered matches, re-running an import. Run with: npm test
import { fakeFoundry, fillChoices, wait, MOD } from "./fake-foundry.mjs";
const src = { rules: "2024", book: "PHB 2024" }, old = { rules: "2014", book: "XGE" };
const hp = { _id: "hp", type: "HitPoints", configuration: {}, value: {} };
const cls = (id, name, prog = "none", extra = []) => ({ _id: id, name, type: "class", system: { source: src, identifier: name.toLowerCase(), levels: 1, hd: { denomination: "d10" }, spellcasting: { progression: prog, ability: "int" }, advancement: [hp, { _id: "sub", type: "Subclass", level: 3, configuration: {}, value: {} }, ...extra] } });
const sub = (id, name, parent, source = src, sys = {}) => ({ _id: id, name, type: "subclass", system: { source, identifier: name.toLowerCase().replace(/ /g, "-"), classIdentifier: parent, advancement: [], ...sys } });
const feat = (id, name, source = src, advancement = [], type = { value: "feat", subtype: "" }) => ({ _id: id, name, type: "feat", system: { source, type, advancement, description: { value: "" }, uses: { spent: 0, max: "" } } });
const spell = (id, name, level, source = src) => ({ _id: id, name, type: "spell", system: { source, level, method: "", prepared: 0 } });
const gear = (id, name, type = "equipment", source = src) => ({ _id: id, name, type, system: { source, type: { value: "trinket" }, quantity: 1, container: "somewhere", attunement: "" } });
const F = await fakeFoundry({ lists: { "class:wizard": ["Fire Bolt", "Shield"] }, weaponIds: { lighthammer: "Compendium.dnd5e.core.Item.lh", club: "x" }, packs: [
  { id: "dnd5e.core", title: "Core", items: [cls("fighter", "Fighter", "none", [{ _id: "wm", type: "Trait", level: 1, name: "Weapon Mastery", configuration: { mode: "mastery", grants: [], choices: [{ count: 1, pool: ["weapon:sim:*"] }] } },
      { _id: "gr", type: "ItemGrant", level: 1, configuration: { items: [{ uuid: "Compendium.premium.book.Item.secondwind" }, { uuid: "Compendium.dnd5e.core.Item.style" }] } }]),
    feat("secondwind", "Second Wind", src, [], { value: "class" }),
    feat("style", "Fighting Style", src, [{ _id: "fs", type: "ItemChoice", name: "Fighting Style", configuration: { type: "feat", choices: { 1: { count: 1 } }, pool: [], restriction: { type: "feat", subtype: "fightingStyle" } } }], { value: "class" }),
    feat("archery", "Archery", src, [], { value: "feat", subtype: "fightingStyle" }),
    cls("barbarian", "Barbarian"), sub("champion", "Champion", "fighter"), sub("ek", "Eldritch Knight", "fighter", src, { spellcasting: { progression: "third", ability: "int" } }),
    sub("wmsorc", "Wild Magic", "sorcerer"), { _id: "human", name: "Human", type: "race", system: { source: src, identifier: "human", advancement: [] } },
    spell("firebolt", "Fire Bolt", 0), spell("shieldsp", "Shield", 1), spell("hw", "Healing Word", 1), gear("rope", "Rope"), gear("lh", "Light Hammer", "weapon")] },
  { id: "world.homebrew", title: "My Homebrew", items: [feat("gift", "Gift of the Void", {}), sub("wmbarb", "Wild Magic", "barbarian", {}), { _id: "voidkin", name: "Voidkin", type: "race", system: { source: {}, identifier: "voidkin", advancement: [] } }, gear("orb", "Orb of Naming", "equipment", {}), gear("rope2", "Rope", "equipment", {}), spell("voidray", "Void Ray", 1, {})] },
  { id: "world.legacy", title: "Old Books", items: [feat("lucky14", "Lucky Break", old), feat("oddname", "The Lucky Break Feat (Homebrew)", old)] }
] });
const { __test } = await import(new URL("../scripts/importer.js", import.meta.url));
const { ImportWizard, resolver, contentRules, itemMemory, ContentBrowserApp, CompendiumManagerApp, contentChanged, entryFromUuid, plutoniumBridge, rerunImport } = __test;
const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) process.exitCode = 1; };
const U = (p, i) => `Compendium.${p}.Item.${i}`;
const EX = (o = {}) => JSON.stringify({ Name: "Vex", Level: 3, Race: "Voidkin", Background: "Gift of the Void", GP: 5, Stats: { STR: 10, DEX: 10, CON: 10, INT: 14, WIS: 10, CHA: 10 }, Class: { Fighter: { Level: 3, Subclass: "Eldritch Knight" } }, Feats: ["Lucky Break"], Inventory: { "Orb of Naming": 1, Rope: 2, "Spell Scroll (Mass Healing Word)": 1 }, ...o });
const open = async (text, opt) => { const w = new ImportWizard(); await w.render(); await w.loadExport(text, "x.json", opt); return w; };

// ---- detection
let w = await open(EX());
ok(w.coreDocs.find(x => x.kind === "race")?.doc.name === "Voidkin", "homebrew species with no source details is found");
ok(w.matches.get("feat:Gift of the Void") === U("world.homebrew", "gift"), "homebrew feat with no source details is found");
ok(w.matches.get("feat:Lucky Break") === "__placeholder__" && w.importStatus().warn.some(r => /Lucky Break/.test(r.text) && /set aside: marked as 2014/.test(r.text) && r.find === "feat:Lucky Break"), "2014-only feat is a placeholder, with the reason and a Find button");
ok(w.matches.get("eq:2") === "__placeholder__", "Spell Scroll (Mass Healing Word) does not become a scroll of Healing Word");
ok(w.matches.get("eq:1") === U("dnd5e.core", "rope"), "marked 2024 content wins a tie with unmarked homebrew");
ok(w.featDocs.some(x => x.doc.name === "Fighting Style") && w.advChoiceDefs.some(d => d.type === "fighting-style" && d.sourceName === "Fighter"), "choices on granted features (dnd5e 6.1) are offered");
ok(w.casterProfiles.get("Fighter").progression === "third" && plutoniumBridge.spellClassMap.get("fire bolt")?.has("wizard"), "Eldritch Knight casts, using dnd5e's own spell lists");
ok(w.advChoiceDefs.find(d => d.type === "weapon-mastery").options.some(o => o.value === "weaponMastery:lighthammer") && !w.advChoiceDefs.find(d => d.type === "weapon-mastery").options.some(o => /longsword/.test(o.value)), "mastery uses dnd5e's weapon ids, and a simple-only pool stays simple");
{ const b = await open(EX({ Class: { Barbarian: { Level: 3, Subclass: "Wild Magic" } } })); ok(b.coreDocs.find(x => x.kind === "subclass")?.uuid === U("world.homebrew", "wmbarb"), "same-named subclasses of two classes are told apart"); }

// ---- import with placeholders
await fillChoices(w); w.step = 2; await w.render();
w.element.querySelector('[data-defer="skills"]').click(); w.skills = ["ath"]; ok(w.validateChoices() === "", "free skills can be left for the sheet: " + w.validateChoices()); w.deferred.delete("skills"); w.skills = ["ath", "ste"];
await w.createActor(null); const actor = F.actors.contents[0]; const item = n => actor.items.find(i => i.name === n);
ok(!F.notes.some(n => n[0] === "error") && item("Lucky Break").flags[MOD].placeholder, "character created: " + actor.items.map(i => i.name).join(", "));
ok(!!item("Second Wind"), "a granted feature that points at a missing compendium is found by id elsewhere");
ok(item("Orb of Naming").system.container === null, "items are not left inside a container that does not exist on the character");
{ const f = item("Fighter"), adv = f.system.advancement, st = item("Fighting Style");
  ok(adv.gr.value.added[item("Second Wind").id] && adv.wm.value.chosen.length === 1 && adv.sub.value.document === item("Eldritch Knight").id, "class records what it granted: " + JSON.stringify(adv.gr.value));
  ok(item("Archery").flags.dnd5e.advancementOrigin === `${st.id}.fs` && item("Archery").flags.dnd5e.advancementRoot === `${f.id}.gr` && st.system.advancement.fs.value.added["1"][item("Archery").id], "a pick made on a feature links to the feature and its class"); }

// ---- compendium rules, live on an open import
const m = new CompendiumManagerApp(); await m.render();
ok(/Old Books/.test(m.element.textContent) && /2 marked as 2014 rules/.test(m.element.textContent), "manager lists what was skipped and why");
m.testName = "Lucky Break"; m.testKind = "feat"; ok(/finds nothing/.test(m.testHtml()) && /set aside/.test(m.testHtml()), "name test explains a miss");
w = await open(EX(), { targetId: "" }); w.skills = ["ath", "ste"]; await w.render(); w.step = 5; await w.refreshDetectedTraits(); w.finalTraits.languages.add("giant");
const sel = m.element.querySelector(`[data-pack-mode="world.legacy"]`); sel.value = "always"; sel.dispatchEvent(new window.Event("change")); await wait(150);
ok(contentRules.mode("world.legacy") === "always" && w.matches.get("feat:Lucky Break") === U("world.legacy", "lucky14"), "Always use takes effect in the open import: " + w.matches.get("feat:Lucky Break"));
await w.refreshDetectedTraits(); ok(w.finalTraits.languages.has("giant"), "hand-made trait changes survive a new detection");
await contentRules.set("world.homebrew", "prefer"); await contentChanged(); w.ensureEquipmentMatches(); ok(w.matches.get("eq:1") === U("world.homebrew", "rope2"), "Use first wins a tie");
await contentRules.set("world.homebrew", "never"); await contentChanged(); w.ensureEquipmentMatches(); ok(w.matches.get("eq:1") === U("dnd5e.core", "rope") && /set to Never use/.test(resolver.diagnostic("Voidkin", ["race"])), "Never use hides a compendium and says so");
await contentRules.set("world.homebrew", "auto"); await contentChanged();

// ---- re-run from the saved export: placeholder replaced, nothing doubled
const before = actor.items.length; w.close(); F.instances.clear();
await rerunImport(actor); const again = F.instances.get(MOD);
ok(again.targetActorId === actor.id && again.matches.get("feat:Lucky Break") === U("world.legacy", "lucky14"), "re-run loads the saved export and drops the old automatic placeholder");
ok(again.validateChoices() === "", "re-run needs no new choices: " + again.validateChoices());
await again.createActor(null);
ok(!item("Lucky Break").flags[MOD].placeholder && actor.items.filter(i => i.name === "Lucky Break").length === 1 && actor.items.length === before, `placeholder replaced in place (${before} → ${actor.items.length} items)`);
ok(F.dialogs.at(-1).content.includes("Placeholders replaced"), "the summary says so");
{ const v = item("Fighter").system.advancement.gr.value.added; ok(Object.keys(v).length === 2 && Object.keys(v).every(id => actor.items.get(id)), "advancement links are not doubled on update"); }

// ---- browse, drop, remember
w = await open(EX({ Name: "Two", Feats: ["Lucky Brake"], Race: "Starfolk", Class: { Fighter: { Level: 3, Subclass: "Rune Lord" } } }), { targetId: "" });
ok(w.importStatus().warn.some(r => r.find === "race") && w.importStatus().warn.some(r => r.find === "subclass:Fighter"), "missing species and subclass have Find buttons");
await w.render(); w.element.querySelector('[data-browse="race"]').click(); await wait(); let b = F.instances.get(`${MOD}-browser`);
b.query = ""; await b.render(); b.element.querySelector(`[data-pick="${U("world.homebrew", "voidkin")}"]`).click(); await wait(80);
ok(w.coreDocs.find(x => x.kind === "race")?.doc.name === "Voidkin" && b.closed, "species picked by browsing");
await w.applyPick("subclass:Fighter", resolver.getAny(U("dnd5e.core", "champion")), { remember: true });
await w.applyPick("feat:Lucky Brake", resolver.getAny(U("world.legacy", "oddname")), { remember: true });
let msg = ""; try { await entryFromUuid(U("dnd5e.core", "rope"), ["feat"]); } catch (e) { msg = e.message; } ok(/stored as equipment/.test(msg), "a wrong kind of item is refused with a reason: " + msg);
w.step = 4; await w.render(); { const row = w.element.querySelector('[data-drop="eq:0"]'); const e = new window.Event("drop", { bubbles: true }); e.dataTransfer = { getData: () => JSON.stringify({ type: "Item", uuid: U("dnd5e.core", "rope") }) }; row.dispatchEvent(e); await wait(60); }
ok(w.matches.get("eq:0") === U("dnd5e.core", "rope"), "dropping an item on a row uses it");
await fillChoices(w); { const d = w.advChoiceDefs.find(d => d.type === "fighting-style"); await w.applyPick(`choice:${d.id}`, resolver.getAny(U("world.homebrew", "gift"))); ok(w.advChoices.get(d.id).includes(U("world.homebrew", "gift")) && w.advChoiceDefs.find(x => x.id === d.id).options.some(o => o.label === "Gift of the Void"), "an option can be added to a choice"); }
await w.createActor(null); ok(!F.notes.some(n => n[0] === "error"), "imported: " + JSON.stringify(F.notes.filter(n => n[0] === "error")));
w = await open(EX({ Name: "Three", Feats: ["Lucky Brake"], Race: "Starfolk", Class: { Fighter: { Level: 3, Subclass: "Rune Lord" } } }), { targetId: "" });
ok(w.coreDocs.find(x => x.kind === "race")?.doc.name === "Voidkin" && w.coreDocs.find(x => x.kind === "subclass")?.doc.name === "Champion" && w.matches.get("feat:Lucky Brake") === U("world.legacy", "oddname"), "the next character reuses remembered species, subclass and feat");
{ const e = Object.keys(itemMemory.world()); ok(e.includes("race|starfolk") && e.includes("feat|lucky_brake") && e.some(k => k === "orb_of_naming"), "remembered: " + e.join(", ")); }

// ---- sources switched off, level-up into a caster, spells on no list, stale index
await itemMemory.forget(Object.keys(itemMemory.world()));
{ const f1 = await open(EX({ Name: "Lev", Class: { Fighter: { Level: 2 } } }), { targetId: "" }); const snap = f1.snapshotChoices(); ok(f1.casterProfiles.get("Fighter").progression === "none", "Fighter 2 does not cast");
  const f3 = new ImportWizard(); await f3.render(); f3.data = __test.parseBotExport(EX({ Name: "Lev" })); f3.classOrder = ["Fighter", "Fighter", "Fighter"]; f3.applySavedChoices(JSON.parse(JSON.stringify(snap))); await f3.prepareCharacterMetadata(); ok(f3.casterProfiles.get("Fighter").progression === "third", "levelling into Eldritch Knight turns on spellcasting"); 
  f3.step = 3; await f3.render(); ok(!/Void Ray/.test(f3.element.textContent), "a spell on no class list is hidden by default"); f3.element.querySelector("[data-all-spells]").click(); await wait(); ok(/Void Ray/.test(f3.element.textContent), "and shown with “Show spells from every list”"); }
{ // a fallback Fighting Style has no Foundry address: the import must still record every other link
  const x = await open(EX({ Name: "Synth", Feats: [] }), { targetId: "" }); await fillChoices(x); const d = x.advChoiceDefs.find(d => d.type === "fighting-style"); x.advChoices.set(d.id, [d.options.find(o => String(o.value).startsWith("__fightingstyle__")).value]);
  await x.createActor(null); const a = F.actors.contents.at(-1), f = a.items.find(i => i.name === "Fighter"), st = a.items.find(i => i.name === "Fighting Style");
  ok(Object.keys(f.system.advancement.gr.value.added).length === 2 && !Object.keys(st.system.advancement.fs.value?.added || {}).length, "documents without a Foundry address are left out of the links, the rest are kept"); }
{ // shapes from real exports: spellbook, tome, evolved item, spent scroll, components, near-miss item
  const x = await open(JSON.stringify({ Name: "Book", Level: 3, Race: "Human", Background: "Gift of the Void", Stats: { INT: 15, CON: 10 }, Class: { Barbarian: { Level: 1, Subclass: null }, Fighter: { Level: 2, Subclass: null } }, Feats: {},
    Spellbook: [{ Name: "Zed's Shield", School: "Abjuration" }, { Name: "Healing Word" }, { Name: "No Such Spell" }], Consumables: { "Spell Scroll (Shield)": { CREATE: 0 }, "Divination Components": { BUY: 5 } },
    "Magic Items": { "Orb of Naming": { BUY: 1, "Stat Bonuses": [{ Type: "MAX", Stat: "INT", Value: 2 }, { Type: "BONUS", Stat: "INT", Value: 2 }], Evolutions: { Brighter: {} } }, "Cap of Naming": { BUY: 1 } } }), { targetId: "" });
  const st = x.importStatus(); ok(st.warn.some(r => r.find === "book:No Such Spell") && !st.warn.some(r => /Components|Scroll/.test(r.text)), "spellbook misses are listed; components and used-up scrolls are not");
  await fillChoices(x); await x.createActor(null); const a = F.actors.contents.at(-1), it = n => a.items.find(i => i.name === n);
  ok(it("Shield")?.system.prepared === 0 && it("Healing Word") && !a.items.some(i => /Scroll/.test(i.name)), "spellbook spells arrive unprepared, spent scrolls stay out");
  ok(a.system.abilities.int.value === 17 && a.system.abilities.int.max === 22, "a tome's bonus goes into the score and raises its maximum: " + JSON.stringify(a.system.abilities.int));
  ok(/Evolved:.*Brighter/.test(it("Orb of Naming").system.description.value) && it("Divination Components").system.quantity === 5 && !it("Divination Components").flags[MOD].placeholder, "evolutions are noted, components are plain items"); }
F.hooks.updateCompendium.forEach(f => f()); ok(resolver.stale, "a compendium change marks the index for re-reading");
for (const A of [CompendiumManagerApp, ContentBrowserApp]) { const a = new A({}); await a.render(); ok(a.element.innerHTML.length > 500, A.name + " renders"); }
ok(/Old Books \[world\.legacy\] Always use/.test(await __test.diagnosticsReport(w)), "diagnostics include compendium rules");
