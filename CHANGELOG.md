# Changelog

## v0.22.0

Fix missing content inside Foundry
- **Compendiums screen** (GM; on the first screen and in module settings). Lists every compendium with what is used, what is skipped and why. Set each one to Automatic, Always use, Use first or Never use. Changes apply to an open import straight away.
- **Test a name** there shows what the importer finds for a name, everything similar, and why something was passed over. One click makes a match permanent.
- **Browse…** on every species, class, subclass, feat, item, spell and choice opens all content, including what the automatic rules skip. Or drop an item onto the row, or paste its UUID.
- Matches picked by hand are remembered for species, classes, subclasses and feats as well as items (optional in the browser).
- **Re-run D&D Friends import** in the character sheet's header menu imports again from the export saved on the character. Placeholders are replaced once the real item or feat is found.
- **Decide later, on the sheet** on every choice, so one missing option no longer blocks an import.
- Homebrew with no source details is used automatically. New compendium content is noticed without a reload.

More of the bot's export is used
- **Spellbook:** every spell is added to the sheet, unprepared. Tick the prepared ones on the Spells step, which can show just the spellbook. Missing spells are listed with a Find button. "Tenser's Floating Disk" also matches "Floating Disk".
- Evolutions are noted in the item's description. Spell components are plain items instead of placeholders.
- Resilient's saving throw is read from the ability it raised. A Dragonborn's color picks its damage resistance.

dnd5e 6.1
- Choices that dnd5e 6.1 moved onto features are offered: Fighting Style, Weapon Mastery, Expertise, Invocations, Metamagic, Divine Order and the rest. Subclass spells granted by features are added.
- Classes, species and features record what they granted, as dnd5e's own level-up does.

Bugs
- Used-up items (`CREATE: 0`) were imported as one of each.
- `MAX` stat bonuses were added to the score. They raise its maximum, so a tome or an epic boon counted twice.
- Bonuses from tomes, manuals and evolved items were lost when the item was found in a compendium. They are now in the base score, and the summary lists them.
- Items that need attunement no longer give their bonus while unattuned.
- An item only loosely like the export's (Potion for Cap of Water Breathing) is suggested, not picked.
- Weapon Mastery never applied for Light Hammer, War Pick and the Light, Hand and Heavy Crossbow (wrong weapon ids). Existing characters are corrected on their next update.
- An automatic placeholder was saved as if chosen, so it stayed even after the real content was added.
- Refresh content and the source filter kept old matches. Newly added 5etools sources started switched off.
- 2014 subclasses from Plutonium were never used as a fallback. Two subclasses with the same name (Wild Magic) hid each other.
- Levelling into Eldritch Knight or Arcane Trickster kept "no spellcasting".
- Changing a choice wiped hand-made changes on the Traits step; changing subclass did not re-detect traits.
- Magic Initiate ignored the spell list named in the export.
- A Spell Scroll could be made from a similarly named spell. Granted spells now need an exact name too.
- Items copied from another character kept its spent uses and links. Items from inside a compendium container could be hidden.
- Exports with plain-number quantities, lists of names, empty records, ObjectId(…) or datetime(…) are read correctly. A damaged file says where it breaks.
- Updating a character whose species is named differently no longer adds a second species.
- Class spell lists come from dnd5e itself, so they work without Plutonium.
- The Unearthed Arcana download was limited to 2024–2026.
- A failed step shows an error instead of doing nothing.

## v0.21.1

Subclasses
- **A subclass picker on the Character step.** Each class with a subclass gets a dropdown listing every subclass of that class the importer can see in your compendiums and world items (2024 versions first, then 2014). The export's short names ("Light", "Zealot") are matched automatically when possible; when they are not, pick the right one there. The pick is saved on the character and used again on the next import.
- **2014 fallback.** When only a 2014 version of a subclass exists (for example Path of the Zealot from Xanathar's), it is used instead of nothing and flagged under "Worth a look", because 2014 subclass features can arrive at different levels. Picking it on purpose clears the flag.
- **Reasons, not just "not found".** The overview now says why a subclass was not matched (not indexed, set aside as 2014, source switched off, stored under another type).
- **Copy diagnostics** lists every subclass indexed for each of the character's classes, with its type, parent class, rules, book and compendium, so a missing subclass can be tracked down from one paste.

## v0.21.0

dnd5e 6.0
- Works with dnd5e 6.0, which renamed an advancement's `title` to `name`. Fighting Style is recognised again (with the full style list), and choices show their real headings instead of "Trait Choice" and "Feature Choice".
- Advancements are now read correctly from live documents. Matched feats run their own choices (Skilled's three skills, Magic Initiate's spells), and cantrip and prepared-spell limits come from the matched class. **This is new behaviour: a feat with its own choices now asks for them before Create unlocks.**
- dnd5e 6.1 moved Fighting Style, Weapon Mastery and similar choices onto the feature itself. That is not supported yet; the first screen says so when it applies.

Fixes
- The stylesheet no longer changes the rest of Foundry. Every rule is scoped to the importer's own windows (45 were global, including `.warning`, `.notice`, `.muted` and `.search`).
- Multiclass characters: each feature is grouped under the class or subclass it came from, not under the starting class.
- Resilient's saving throw is asked for on the overview too. Before, Create from the overview skipped it without a warning.
- A feat matched automatically with low confidence is listed under "Worth a look" (for example Great Weapon Master matched to Weapon Master).
- Placeholders from earlier imports and backup copies are no longer used as matches for later imports.
- Changes made on the Traits step are saved and applied again on the next import of that character.
- Saved choices keyed by a UUID or an item name (spell class assignments, item matches) survive saving. Foundry expands dots in flag keys, so they are now stored as pairs. Older saves still load. The export is kept on the actor as its original text.
- Python-style exports: `\xe9`, `\xa0`, `\u2019` and similar escapes are decoded instead of appearing as "xe9".
- Clear messages for an empty file, a file that is not an export, and a class level that is not a whole number.
- Spell scrolls no longer open dnd5e's scroll dialog during an import.
- Quantity keys work in any letter case (`Buy`/`BUY`, `Used`/`USED`).

Using it
- Drop the export file onto the file box.
- The step bar is clickable once a file is loaded, and the steps have one set of names: Upload, Character, Choices, Spells, Equipment, Traits, Review.
- Opening the importer while one is in progress returns to it instead of opening a second window.
- The overview appears even when no species or class was matched, and refreshes after a source is switched on or off.
- The overview's free-skill picker stays visible after two skills are picked, so they can be changed there.
- Create stays disabled while choices are missing.
- The overview warns when more than three items are attuned.
- "Forget all" remembered matches asks first. Backup copies carry the time as well as the date.
- Light interface theme: the window uses the theme's own background.

Faster
- Item names are normalised once when content is indexed instead of on every comparison, and entries are looked up by UUID directly.
- Documents are read once per import. Next on the Character step no longer re-matches everything.

Housekeeping
- Version history moved from the README to this file, in order.
- Tests: `npm test` checks the parser, matching and saved-choice code, and drives the wizard from a file to a finished actor against a small fake Foundry. They run on every push and before each release is packaged.
- Removed eight unused functions.

## v0.20.2

- Fixes other modules' compendium searches breaking after the importer runs (for example Guild Abilities reporting spells as "not found", or the error "Cannot create property 'rules' on number" on sidebar renders). Since 0.19.13 the importer asked every compendium's index for nested fields such as `system.source.rules`. Foundry remembers requested index fields for the whole session, and dnd5e already indexes `system.source` whole, so any entry whose source is not an object made every later index read of that compendium fail. The importer now asks for fields in the same shape dnd5e uses (`system.source` whole), and only from Item compendiums; actor, journal and scene compendiums keep Foundry's default index. **Reload the world (F5) once after updating** to clear fields Foundry cached in the old session.

## v0.20.0

Update existing characters (level-ups and re-imports)
- The overview has **Import as**: New character, or Update one of your characters. A character imported before with the same name is picked automatically.
- Update mode adds what is new and keeps everything else:
  - Class levels go up in place. HP already chosen or rolled for earlier levels is kept; new levels use the average (or the fixed HP you enter).
  - New classes (multiclassing), subclasses, features, feats, spells and items are added. Anything already on the sheet with the same name is left exactly as it is.
  - Ability scores, gold and item quantities follow the export. Proficiencies, languages, resistances and senses are only ever added, never removed.
  - Current HP goes up by the increase in maximum HP. Spell slots are left alone.
  - Items imported earlier that are no longer in the export stay on the sheet and are listed in the summary.
- **Keep a backup copy first** (on by default) saves "Name (backup date)" before the update. If an update fails partway, the error names the backup.
- An **Update Summary** lists level changes, what was added, changed quantities and anything that needs attention.

Saved choices
- Every choice made in the wizard is saved on the actor (free skills, feat and species choices, class order, spells, item matches and equipped state, spellcasting settings, feature placement). Re-importing the character fills them all in again.
- The actor also keeps a short import history (date, file, level, who imported it).

Remembered item matches
- Item matches picked by hand are remembered for the whole world and used automatically for every later import, for every player. The overview counts them as "from remembered picks".
- Players' picks are saved on their own user right away and passed to the GM's client (module socket), which adds them to the world list. Picks made while no GM is online are collected the next time a GM logs in.
- GMs can review and forget remembered matches under **Configure Settings → D&D Friends Character Importer → Remembered item matches**.

Copy diagnostics
- **Copy diagnostics** on the first screen copies a plain-text report: module, Foundry, dnd5e, Plutonium and DDB Importer versions, how much content was indexed, the current character's matches and open questions, and the last errors. Failure messages now point to it.

Export to Roll20 from Foundry
- **Export to Roll20** in the character sheet header and in the Actors sidebar's right-click menu.
- It runs the Foundry → Roll20 Converter's own Python code (converter 1.4.0, bundled as `scripts/roll20-converter.js`) in the browser with Pyodide, so the output is identical to the website's. You can pick the spellcasting ability and which temporary effects to bake in, see the converter's warnings, and download the JSON and the conversion report.
- The Python runtime (Pyodide 0.27.7, about 10 MB) downloads from jsDelivr the first time in a session. A world setting, **Python runtime URL**, can point it elsewhere.
- To ship a newer converter, run `python3 tools/build_converter_js.py path/to/converter.py scripts/roll20-converter.js`.

## v0.19.13

Faster loading
- Compendiums are read through their indexes (a few fields per entry) instead of loading every document, in parallel, and only once per session. Indexing starts as soon as the importer opens, so it is usually finished by the time you pick a file. Loading a second character reuses the same index.
- A **Refresh content** link on the Upload step re-reads compendiums after you import new content with Plutonium or DDB Importer.
- Packs hidden from players are skipped when a player runs the importer.

Quick import
- After you choose a file, an overview lists only what needs you:
  - **Must choose** (blocks Create): the 2 free skills (pickable right in the overview), an unmatched Origin feat, unfinished class/species/feat choices, duplicate or invalid Expertise picks.
  - **Worth a look**: unmatched species/class/subclass, items that will be placeholders or matched with low confidence, casters with no spells chosen, spells over the limit, feats that will be placeholders.
  - **Matched automatically**: everything else, collapsed.
- Each row links to the step that fixes it, and every later step has an **Overview** button to come back.
- **Create character** works straight from the overview. Equipment matches, equipped state and traits are filled in automatically, exactly as if you had clicked through each step. **Review step by step** still opens the full wizard.
- The file box shrinks after a file is loaded.

Players
- Players who import their own character now own the actor. Before, the importer's explicit ownership replaced Foundry's default and left the player unable to edit or add items to the actor they had just created.
- The Owner picker is only shown to GMs.

Fixes
- Items created through Plutonium's converter now get their equipped and attuned state set even when the converter leaves those fields out.

## v0.19.12

Magic items and gear
- Equipment matching now includes 2014-era items (Xanathar's, Eberron, 2014 DMG, and DDB Importer compendiums marked 2014). The 2024-only filter still applies to classes, subclasses, species, feats and spells. When both a 2024 and a 2014 version exist, the 2024 version wins. 2014 matches show "(2014 · source)" in the item dropdown.
- Items that Plutonium/5etools knows about but nobody has imported into Foundry yet appear as "create from 5etools (SRC)" options and are created on import. Generic variants such as Byeshk Weapon resolve to the specific item (Byeshk Greatsword).
  - If Plutonium exposes its item converter, the item is created with Plutonium's full data (activities, effects).
  - Otherwise the importer builds a native dnd5e item from the 5etools data: weapon damage, versatile damage, range, properties, mastery and an attack; armor AC, strength and stealth; potion/scroll/wand consumables; rarity, attunement, weight and price; description text. Its other mechanics stay as text, and the final review lists it as "Created from 5etools text, check its mechanics".
- Differently named items no longer collapse onto one match. Potion of Superior Healing and Potion of Greater Healing now become their own items instead of both matching Potion of Healing.
- Placeholders keep the export's rarity and attunement. Magic-item placeholders are created as equipment so they can be attuned.
- Armor, shields and weapons matched from 2014 or 5etools sources also start equipped.
- Diagnostics (`game.modules.get("dnd-friends-character-importer").api.diagnostics()`) report how many 5etools items were loaded, which loader worked, and whether Plutonium's item converter is available.

## v0.19.11

- Fixes "Psion — found in DDB Subclasses, but stored as Item / class". A real class kept in a compendium named "Subclasses" (such as a UA Psion imported with DDB Importer) is now matched as a class. The rule that treats class-type entries in "Subclasses" packs as subclasses now only applies when the entry has no HitPoints advancement, which every real class has. If a class still is not found, matching falls back to an exact name match on anything stored as a class.
- Estimated HP uses the matched class's own hit die. Psion is also listed as d6 for when no class document is found (Malazos: 72 instead of 83).

## v0.19.10

- Fixes "Could not read export: (data.Feats || []) is not iterable". Exports that store `Feats` as an object keyed by feat name (with per-feat `Stat Bonuses`) now load, as do lists of names. Missing or null sections are treated as empty.
- Feat Stat Bonuses (for example Tadpole Host +1 INT) are added to the base ability scores, because feat ASI advancements are not re-applied. The Core step lists them and has an opt-out, "The exported scores already include these".
- Magic-item Stat Bonuses of type `BONUS` are now counted (previously only `MAX` and `FIXED`). `FIXED` (Belt of Giant Strength) no longer lowers a higher score.
- Species with a lineage suffix, such as "Dragonborn (Blue)", match the base species. The lineage pre-selects a matching species choice (for example a Blue Draconic Ancestry) when one exists.
- Psion (Unearthed Arcana) defaults to a full Intelligence caster when its class document does not say otherwise.
- Magic item names are trimmed ("Byeshk Greatsword ").
- An export with an empty Class section is rejected with a clear message.
- module.json now has `url`, `manifest` and `download` links to github.com/Zeph10/dnd-friends-importer, so Foundry can install and update the module from GitHub.

## v0.19.9

- Fighting Style choices now expose the full standard list even when Foundry/DDB only provides a partial advancement pool.
- Fighting Style resolution now searches both 2024 and legacy-metadata compendium feats by exact name, then raw Plutonium/UA feat data, before falling back to a clearly marked native feat.
- Improved Fighting Style help text.

## v0.19.8

- Fighting Style choices now merge the class advancement's own pool, indexed Fighting Style feats, and enabled raw 5etools/UA Fighting Style feats instead of depending only on the global Foundry index.
- Relative/module-specific Fighting Style UUIDs are resolved against their owning class document, fixing styles that were visible in the class advancement but absent from the global index.
- Added clearer inline instructions and hover/focus help for advancement choices.
- Renamed the placement control from “Show under …” to “Group under …” and explains that it only controls sheet organization, not rules.

## v0.19.6

- Fixes UA/prerelease classes, subclasses, feats, and other Plutonium documents being dropped when Plutonium stamped them with legacy/2014 rules metadata. UA source identity now takes precedence over inconsistent rules metadata.
- UA material remains controlled by the per-import source filter, so it is only eligible when its source is enabled.
- Missing class/subclass diagnostics now distinguish disabled sources, rules-metadata exclusions, and content that is not indexed at all.

- Compendium scanning now reads full Item documents, fixing UA/subclass entries that are visible in Foundry but absent from a pack index.
- Content index refreshes whenever the importer opens.

## v0.18.0

Spells
- Hand-picked spells are linked to their class through dnd5e 5.x `system.sourceItem` (`class:wizard`), leveled spells start prepared, and Warlock spells use the `pact` method. `system.ability` is only written when the Spellcasting Profile overrides the class ability.
- Subclass spells found in feature tables are imported as always prepared (`method: "spell"`, `prepared: 2`) with `sourceItem: "subclass:<id>"`. The legacy `preparation.mode` field was ignored by dnd5e 5.x.
- Spells granted or chosen through ItemGrant/ItemChoice advancements (domain spells, species spells, Magic Initiate) apply the advancement's spell settings: ability, method, prepared state, uses and source.
- Eldritch Knight and Arcane Trickster read spellcasting from the subclass and use the Wizard spell list.
- Spell picker: level filter, a class dropdown on every spell when class-list data is unavailable, and 2024 cantrip/prepared-spell limits per class (for example "Bard: 1/2 cantrips, 3/5 prepared"). Limits come from the matched class's own ScaleValue advancements (so homebrew classes work), falling back to a built-in 2024 PHB table covering Bard, Cleric, Druid, Sorcerer, Wizard, Warlock, Paladin, Ranger, Eldritch Knight and Arcane Trickster. Going over a limit highlights the count and warns once on Next; clicking Next again keeps the picks.

Features and choices
- Multi-level ItemChoice counts are added up (a level 5 Warlock chooses 5 invocations, not 2).
- Wildcard Trait pools (`tool:music:*`, `tool:*`, `languages:*`, `weapon:mar:*`, `saves:*`, damage types) expand into real options. A Bard can finish the wizard again.
- Trait advancement modes are honoured: Expertise, forced Expertise and Upgrade set skill/tool value 2.
- Matched feats run their own advancements (Skilled, Magic Initiate spell picks, Resilient, feats chosen through Human Versatile). Magic Initiate spell lists come from the list selector.
- The server Origin feat is selected automatically on an exact name match; Next is blocked until a feat or an explicit placeholder is chosen.
- Validation stops duplicate skill proficiencies and Expertise on skills the character is not proficient in.
- Subclasses are matched only among subclasses of their own class.
- Species advancements are read at character level (level 3/5 species features), and the Size advancement is applied using the bot's "(Small)/(Medium)" suffix.
- Features with the same name from different classes (Spellcasting, Channel Divinity, Unarmored Defense) are no longer merged.

Items, HP and traits
- Duplicate physical items are merged by adding quantities instead of dropping one.
- Armor, one shield and weapons start equipped. Attunement is only offered for items that need it.
- Low-confidence item matches (under 85%) are flagged, listed first, and shown on Review. "+1 Longsword" and "Longsword +1" spellings are both tried.
- Base ability scores are imported as-is; the bot's magic-item Stat Bonuses are only added for items that become placeholders (matched items apply their own effects).
- HP is calculated by Foundry: each class's HitPoints advancement is filled (maximum at level 1 of the starting class, average after), so Tough, Dwarven Toughness, CON changes and later level-ups all work. A Fixed HP value is still available.
- Languages use dnd5e keys from `CONFIG.DND5E.languages` (`deep`, `cant`, `sign`); senses are written to `senses.ranges.*` and to the prototype token's darkvision; unticking a detected tool removes it.
- Consumable quantities subtract used/sold counts when the export records them.

Workflow
- Loading a new export resets every per-character choice.
- A status line shows indexing/loading progress, and buttons are disabled while work is running.
- Create Actor cannot run twice, and a failed import deletes the partial actor.
- "Starting Class" replaces the per-level Multiclass Level Order dropdowns; the actor's `originalClass` is set to it.
- Review shows the matched Origin feat, placeholders by name, low-confidence matches, choices left to finish, and an Owner selector.
- Content is indexed when a GM opens the importer instead of for every user at login. The directory button reads "D&D Friends Import" and only appears for users who can create actors.
- Remote Unearthed Arcana loading from GitHub is now an opt-in world setting (off by default) and is cached for the session.
- `game.modules.get("dnd-friends-character-importer").api.diagnostics()` is now async.

## v0.17.2

- Fixes incomplete UA feat search by loading modern 2024-rules prerelease sources directly from TheGiddyLimit/unearthed-arcana as a fallback when Plutonium's processed prerelease cache is incomplete.
- Loads XUA2024, XUA2025, and XUA2026 source files, including feats embedded in class/collection files such as Pyrokinesis in the 2025 Psion UA.
- Uses the generated prerelease property index as an additional feat-file discovery path.
- Adds remote UA loading status to importer diagnostics.

## v0.17.1

- Completed the package rename: internal Foundry module ID is now `dnd-friends-character-importer`.
- Application/window ID and CSS selectors now use the same new ID.
- Package folder is now `dnd-friends-character-importer`.
- This is intentionally installed as a new Foundry module rather than migrated from the legacy `character-bot-importer` package.

## v0.17.0

- Versatile/server Origin feat search now searches Plutonium/5etools raw feat data in addition to Foundry Item indexes.
- Loads base, prerelease, and homebrew feat data from Plutonium globals when available.
- Raw-only feats such as Dragonmarks which have not previously been imported into Foundry can now appear in live search.
- Prefers Plutonium's feat converter when exposed; otherwise creates a native dnd5e feat preserving source/text instead of a placeholder.
- 5etools source filter now includes sources discovered only in raw feat data.

## v0.16.1

- Renamed the module to **D&D Friends Character Importer**.
- Updated author to **ESONJ**.
- v0.16.1 retained the legacy internal ID temporarily; v0.17.1 completes the rename with the new package ID `dnd-friends-character-importer`.

## v0.16.0

- Human Versatile and server-origin feat picking no longer use a precomputed feat eligibility index. Type at least two characters to live-search every indexed 2024 feat from enabled sources.
- Search requires the full meaningful query tokens to match, preventing unrelated results for names such as `Mark of Warding`.
- Dragonmarks, Wild Talents, Dark Gifts, and other special feat families are no longer excluded by category/ASI metadata during manual search.
- Final Traits now provides explicit Standard and Exotic/Special language lists.
- Final Traits now provides the full standard dnd5e 2024 tool proficiency list.

## v0.15.0

- Human Versatile now browses all enabled 2024 standalone feats that do not contain an AbilityScoreImprovement advancement. Dragonmark ancestry restrictions are intentionally ignored for the server rule.
- Detects subclass spell tables inside granted subclass features and automatically imports eligible always-prepared spells by class level.
- Adds a Final Traits step for damage resistance/immunity/vulnerability, condition immunity, senses, languages, and tool proficiencies, with detected values preselected.
- Resilient prompts for the saving throw proficiency it grants without re-applying its +1 ability score.

## v0.14.0

- Honors primary vs secondary multiclass advancements, preventing duplicate/split level-1 skill choices.
- Normalizes species size suffixes and adds a 2024 species/legacy selector when multiple matches exist.
- Restricts Weapon Mastery to canonical PHB 2024 mundane weapons plus enabled Valindra Gunslinger weapons.
- Canonicalizes Fighting Style names and removes duplicate/wrapper entries.
- Adds display-only Feature Placement controls (Background, Species, Class, Subclass, Other) and rebuilds local advancement-origin metadata after import without changing mechanics.
- Initializes spell slots as full/unexpended after class construction.
- Avoids double-counting Tough in base HP.

## v0.13.0

- Normalizes `(Wild Talent)` and `(Dark Gift)` suffixes in the bot's free feat field and uses manual indexed-feat search for the server Origin choice.
- Indexes Plutonium documents with missing rules metadata so enabled homebrew/prerelease feat sources can be searched through the source filter.
- Corrects half-caster spell-level progression: Artificer/Paladin/Ranger use max spell level `ceil(caster level / 4)` (Artificer 10 => 3rd-level spells).
- Adds per-class Spellcasting Profiles: caster level, full/half/third/pact progression, casting ability, and optional max-spell-level override. Multiclass characters get one profile per class.
- Selected multiclass spells retain the chosen casting class and ability.
- Expands Ranger/Fighter Weapon Mastery wildcards to actual weapons and expands standard/exotic language buckets into actual languages.

## v0.12.0

- Weapon Mastery no longer trusts `sim` / `mar` as selectable values. Those codes now determine eligibility, while choices are built from actual indexed weapons plus a PHB 2024 weapon fallback catalog.
- Fighting Style advancements no longer trust incomplete advancement pools. They dynamically enumerate indexed Fighting Style feats from enabled sources, with core 2024 styles used to fill native indexing gaps.
- Champion's additional Fighting Style uses the same resolver as the Fighter class choice.

## v0.11.0

- Fixes Fighter Weapon Mastery advancements whose pools are encoded as bare `sim` / `mar` categories by expanding them into actual indexed 2024 weapons.
- Adds a per-import 5etools/Plutonium source filter with source codes and indexed-document counts. Native dnd5e 2024 content remains always available.
- Broadens prerelease recognition to UA-era sources from 2024 through 2026.
- Improves unresolved Fighting Style labels so raw compendium UUIDs are not shown to users.

## v0.10.0

- Human Versatile now uses the server's expanded Origin-style pool: Origin feats, Wild Talent feats, Dragonmarks, and Dark Gifts.
- Filters generated wrapper features such as `Lessons of the First Ones: X` and class/subclass/optional-feature documents from that pool.
- Collapses Magic Initiate variants into one `Magic Initiate` choice and asks for Cleric, Druid, or Wizard afterward.
- Diagnostics now include Plutonium `api.importer` keys and an Origin-choice preview for troubleshooting.

Human Versatile / any-Origin-feat choices now use a manual database search instead of trying to enumerate every legal Origin-style category from inconsistent content metadata. Type the desired feat name and choose the matching indexed 2024 feat document.

- Expands Fighter Weapon Mastery category pools into actual 2024 weapon choices instead of `sim`/`mar`.
- Shows each weapon's mastery property where available.
- Applies selected mastery weapon identifiers to the actor.
- Prevents choosing the same mastery weapon twice across multiple Fighter mastery advancements.
- Resolves ItemChoice labels from the indexed compendium when direct UUID loading fails, preventing raw UUID text such as Blind Fighting.

- Separates Server Origin Choices, Species Features, Class Features, Subclass Features, and Other Feats in the wizard.
- Labels advancement choices with their true owning document and advancement level.
- Review page mirrors the same source separation before actor creation.

## v0.6.0

- Human Versatile and any other Advancement restricted to `feat/origin` now offers every indexed 2024 Origin feat, rather than only the small recommended pool embedded in the Human species document.
- Origin feat choices are deduplicated and prefer native dnd5e sources over secondary copies.

## v0.4

- Resolves Plutonium relative advancement UUIDs (such as `.pJdME4q946V9OaCi`) against the source actor, allowing actor-owned Plutonium subclasses such as Circle of the Titan to grant their subclass features.
- Expands Foundry's `skills:*` advancement wildcard into all actual skills.
- Stops re-rendering the entire wizard when selecting skills or Advancement options, preventing the wizard from jumping back to the top.
- Spell selection count updates in-place and Clear no longer resets scroll.
- Forces a fresh content index when a new bot export is loaded, so newly imported/reference content can be discovered in the same Foundry session.
