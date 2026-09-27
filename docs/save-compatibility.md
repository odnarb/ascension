# Save Compatibility and Persistence

**Status:** retained release requirement plus active format-conversion specifications. The [master](story-and-progression.md) governs intended campaign rules, not permission to discard saves. These specifications are required compatibility behavior, not a release history.

## Current checkout boundary

The [September 27 loop changes](first-age-loops.md) retain v12 and world revision
2 without a schema change. Recovery routes are transient: saved boar coordinates
remain exact and routes are rebuilt on load. Production checks enforce the
existing resource and combined equipment limits before an action can produce
unsaveable output. No new conversion, relocation or data truncation is added.

**September 26 independent wildlife:** current state is **version 12**, with
**world revision 2**, under `ascension.save.v12`; checkpoints use
`ascension.checkpoint.v12`. [Independent boars](independent-wildlife.md#saves)
own the canonical three-record collection and fixed territory IDs. Existing
positions, damage, loot and defeat times convert after any required older-world
relocation. The two added territories wait for a safe first arrival and give
no retroactive rewards.

Discovery checks v12 through v1 in descending order, retaining the recognized
local schemas and rejecting an invalid newest or unknown future format.
Conversion preserves exact source bytes at the original key and
`<source-key>.backup.wildlife-v12`; older backups stay intact. Failed backup or
converted-save writes prevent activation. The new frozen v11 fixture was
captured through the committed v11 loader before the change. Current v12
reloads need no conversion and do not relocate possessions or boar remains.

The delivered v12 collection supersedes the recovered first-monster plus
`loot:<id>` representation described later in this document. Those recovered
formats remain unsupported; their representation is not a second active
source of truth. Explicit load/checkpoint restoration clears transient slow
effects for each boar without altering the saved source text.

## Previous local version 11

The following construction boundary is historical; v12 above now owns the
active keys, conversion backup suffix and wildlife representation.

**September 26 construction alpha:** state was **version 11**, with
**world revision 2**, under `ascension.save.v11`; encounter checkpoints use
`ascension.checkpoint.v11`. [Mastery](mastery-and-builds.md) owns the additive
selections, per-hand spell assignments and remaining combat-effect timers.
The map remains 45×40; version 9's coordinates must not migrate again.

The earlier U008 balance refinement retained version 10. Earned skill/general XP
saturate at the existing one-billion limit across practice and combat rewards;
a legitimate capped character remains loadable after gaining experience.
This does not rewrite older saved XP or expand the accepted numeric range.

Discovery checks v11 through v1 keys in descending order. Recognized local
v10/v9/v8/v7/v6/v5/v2/v1 schemas receive explicit conversion; a key suffix alone does
not establish support. Before activation, preserve the exact source text at
`<source-key>.backup.construction-v11`, retain the original key and validate the result.
Existing mechanics-v10 and world-v9 backups remain untouched. Pre-v10 inputs receive empty perk
selections, Ember in both spell assignments and zero timers. Current-format
loads retain selections and assignments; explicit save/checkpoint restoration
clears transient combat effects without rewriting the stored source. Unknown schemas/world revisions,
invalid newest saves and backup/commit failures block activation without
falling back to an older story. Saving also validates an existing current main
save before overwriting it; damaged data stays intact.

An unfinished v11 building has `construction: { workSeconds }`; field work is
finite in `[0, 15)`, cottage work in `[0, 90)`. A completed building has no
construction field, preserving every older completed building without charging
materials or replaying rewards. Forge projects, malformed/completed project
records, extra project fields and pre-v11 payloads with unknown construction
data are rejected. The live decision to work is never saved. Current reloads
preserve exact elapsed work and wait for E near the site. House storage requires
a completed cottage. The frozen `tests/fixtures/save-v10.json` was captured from
the committed v10 loader before this schema change.

The world upgrade validates original 30×30 coordinates before relocation.
It preserves building IDs, condition, contents, possessions, resource IDs and
deadlines, family and campaign progress. Decorative scenery yields to player
parcels; only obstructed parcels move to deterministic nearby valid ground.
Regional-boss positions and ordinary boar/remains follow their relocated
habitats without resetting damage or loot. Safe overworld player and home-return
positions stay unchanged; blocked positions receive safe connected destinations.
Arena/refuge player coordinates remain local to those encounters. Necessary
relocations are recorded once in history. Reload does not repeat them.

Recognized v10/v9/v8/v7 checkpoints use the same exact-backup conversion on explicit
retry, subject to the living-character, journey-identity and completed-milestone
guards described below. The mandatory life summary exposes **Save** so a failed
write can be retried before descendant confirmation without applying upkeep twice.
The frozen `tests/fixtures/save-v8.json` covers the pre-expansion layout.
The frozen `tests/fixtures/save-v9.json` was generated from committed v9 code
before this schema changed and includes positions beyond the old 30×30 bounds.
Duplicate or under-earned perk tiers, locked spell assignments and invalid or
excessive remaining-effect durations are rejected. Pre-v10 payloads containing
these newer fields are rejected as unknown formats rather than silently reset.

## Previous local version 8

**September 24 complete POC, before map expansion:** state was **version 8** under
`ascension.save.v8`, with encounter checkpoints under `ascension.checkpoint.v8`.
The additive journey record stores current encounter, frozen upkeep preview,
resumable life summary, archived households, community reputation, AI objectives,
authored harm/remedy records, ascension, finite routes, Veyr wounds and restoration.
See [POC persistence and time](campaign-poc.md#persistence-and-time).

Recognized local v7/v6/v5/v2/v1 inputs convert with exact original text retained
at `<source-key>.backup.poc-v8`; original keys remain intact. Discovery checks
v8, v7, v6, v5, v4, v3, v2 and v1 keys. Key suffix alone never establishes schema.
Current v8 loads are no-ops. Invalid newest saves block fallback, unknown or
future schemas remain untouched, and unrecognized journey payloads in older
formats are rejected. Backup/commit failures prevent migration activation.
Frozen fixtures include `tests/fixtures/save-v6.json` and `save-v7.json`.

Conversion preserves existing equipment, storage, family, buildings, skills,
reputation, resource recovery, loot and v7 campaign victories/journey identity.
Pre-v7 legacy Stone/Bronze progress remains recorded without invented boss wins.
The old clock/day/age remain; seconds within the new calendar day begin at zero.

Checkpoints require a living character and the same journey ID. Known completed
milestones cannot be lost through retry: boss wins, ages, AI installations,
resolved harms, ascension, destroyed/opened routes and restoration are compared.
A recognized v7 checkpoint can be converted on explicit retry, with its exact
original backed up before writing v8. Invalid/future checkpoints stay untouched.
Transient attack phases restart safely; saved enemy HP and progress remain.

Critical actions and victories save; after liberation, Save refreshes the
checkpoint before the main save. Failures are reported and a later successful
Save repairs persistence without duplicate rewards or upkeep. An already-applied
action remains in the live session if a subsequent write fails; do not claim it
is durable until saving succeeds. Explicit regular-save loading still restores
that snapshot rather than merging history.

The earlier regional-only v7 release used `.backup.campaign-v7`. The v6 history
below and recovered-format targets did not override v8 discovery or its backup
suffix. The current v11 continuation above now supersedes this release boundary.
Unverified recovered layouts are still unsupported.

## Previous local version 6

The September 13 storage update writes **state version 6** under
`ascension.save.v6`. It supports the preceding local equipment version-5 format,
the verified local version-1 format from
`a640e33` and the pre-equipment local version-2 format previously stored under
`ascension.save.v3`. Frozen fixtures are in `tests/fixtures/save-v1.json` and
`save-v2.json`. A storage key suffix alone does not establish a state's schema.

Discovery checks v6, v5, v4, v3, v2, then v1 keys. An invalid or unsupported newest
save blocks loading; it does not fall back to an older story. The recovered
equipment/world-revision formats described later in this document are still
compatibility targets, not supported input layouts. Unknown formats and older
states containing unrecognized equipment/storage/project fields are preserved
and rejected instead of being reinterpreted.

For supported local inputs, conversion retains existing quantities, skills,
family, world state, and hand modes. Missing material counts and the new
crafting skill start at zero. The old main-hand representation becomes one
Basic/100% rough stone or stone axe according to the existing axe flag; the
old shield becomes one Basic/100% woven shield. Stable UIDs, slot assignments,
and a saved next-ID counter prevent duplicated equipment. Version-1 dead
boars are marked looted because that format awarded drops at death; version-2
harvest flags are retained.

Loading validates the converted copy, saves the exact original text to
`<source-key>.backup.storage-v6`, then writes v6 before activating it.
The original key remains untouched. A different existing backup is not
overwritten. Backup or commit failure leaves the original and live state
unchanged. Current-format reloads do not write or migrate. Equipment identity,
slots, quantities, quality, condition, and counter integrity are validated.

Supported pre-storage inputs receive an empty separate house-storage container.
Existing cottages and all carried possessions remain unchanged. Unknown older
storage payloads are rejected rather than cleared. Equipment UIDs are unique
across carried and stored gear; only carried items may occupy equipment slots.
Storage quantities and contents survive saving, loading, and the existing
prototype succession action. Character age is retained internally but is no
longer displayed or announced annually.

The iron-deposit update keeps state version 6: existing iron counts and equipment
already use the catalog identifiers. Only live deposit kinds/art change. Their
positions and legacy `copper-*` fixture IDs stay fixed, preserving saved resource
recovery deadlines. Existing copper ore/ingots in either container remain copper;
they are not converted, discarded, or awarded again.

## Non-negotiable preservation contract

Every update preserves existing saves. An unchanged schema must continue loading without reset. Changed schemas, identifiers, content, or ownership models require an explicit upgrade path. Clearing browser storage, silently dropping data, or starting over is not the normal update path.

Preserve player identity, lineage, possessions, equipment identity/quality/condition, equipment assignments, storage, buildings, projects, skills, relationships, progression, calendar values, and relevant world state. Define replacements for renamed/removed content rather than silently deleting it.

Migration applies ordered upgrades to a copy, validates input and final state, and retains an exact original backup before committing. A failed migration leaves the source untouched and offers understandable recovery/export feedback. A current save loads without conversion. Repeated loading must not award rewards again, charge materials/upkeep twice, duplicate items, or replay relocation.

Never downgrade an unknown future schema. Explain a mismatch while preserving the data for a compatible client. Future server-managed upgrades require atomic writes and safety under concurrent loads and interruption.

## Storage ownership

The documented Vite client stores saves in each browser's localStorage. Loading an updated client upgrades locally before gameplay. This applies to localhost and LAN clients without uploading private saves to the development server.

The server cannot inspect another browser's localStorage, and changing origin/device does not transfer the save. Import/export, account sync, and server-managed saves remain future work. A later ownership change must provide continuity for local/offline copies; a shared versioned migration library and server-side upgrades are recommendations, not implemented services.

## Recovered later-build formats and discovery

The recovered later-build specification names **state version 4, world revision 3**, under `ascension.save.v4`, with discovery of v4, then v3, then v2. This is a future compatibility target, not the current local format described above. An invalid current save must not silently fall back to an older story. Preserve source keys and exact backups.

Supported v2 input needs its missing character-sex field defaulted to male, required NPC home data populated, and missing potion counts initialized to zero. Retain equipment UIDs, family, positions, storage, projects, and recovery state. World coordinates may be negative.

World-layout migration updates required NPC homes once while preserving subsequent saved roaming positions. Occupied player structures take precedence over decorative village buildings.

## Calendar conversion for supported input

For saves whose fractional day is represented by a 600-simulation-second day, recover the calendar field once using:

```text
calendarSeconds = (source.clock % 600) / 600 × 86400
```

The 600 divisor is a format-decoding constant, **not the active day length**. Keep calendar day, age, ageDays, simulation clock, resource/crop deadlines, respawn timers, and project progress in their intended units. The active clock is defined by [time and calendar](time-and-calendar.md).

Do not reinterpret a saved raw simulation clock as a 4,320-second calendar day. Repeat loading must not re-age a person, advance the date, expire a timer again, or reconvert an already current save.

## World and loot conversion

Living wildlife is placed once at valid habitat homes when the world revision requires it. A parcel obstructed by a stream or cliff moves deterministically to nearby safe ground while keeping ID, ownership, condition, contents, and construction progress. Report necessary occupied-position relocation in the game log. Decorative scenery yields to player parcels. Dead-wildlife loot remains recoverable.

Version 12 stores all three boars in the canonical `boars` collection. Each record owns its health, fixed home, position, `looted` flag, `defeatedAt` deadline and temporary slow timer. Dead animals with `looted: false` remain available to harvest; they cannot respawn until harvested. Input that already credited materials for a dead boar must not generate a second harvest. This supersedes the earlier proposal to retain `monster` fields and use `loot:<boar-id>` resource flags; neither is an active v12 representation.

Animation phase, atlas extraction, and pose selection are presentation state and do not by themselves require persistent conversion.

## Campaign integration requirements

The supplied documents do not establish a complete campaign save schema. When implementing it, define explicit mappings for existing progression values, technology access, family milestones, skills, recipe access, assets, and reputation. A renamed era or obsolete unlock field cannot justify erasing accomplishments.

The following are **derived preservation requirements**, not proposed field names or a schema already in code:

- Regional liberation, boss rewards, breakthrough state, and age-transition completion survive save/reload without replay.
- A selected descendant, directly applicable mastery, learning advantages, and actual preservation spending remain consistent across transition resumption.
- Significant harms and completed restitution remain visible across the relevant lives and cannot be erased by migration or final restoration.
- Ascension, pursuit progress, Veyr's injuries, dormant/destroyed route distinctions, and final victory retain the master's continuity.
- The return preserves pre-departure civilization plus pursuit gains. Access to home and earned progress is not removed by the city invitation.

Do not invent numeric upkeep, a morality score, or an unfinished-project deletion rule merely to fill the schema. Resolve domain rules through [open decisions](open-decisions.md), then implement and test their migration.

## Required validation

Use frozen fixtures for every supported schema, including representative v2/v3 data and current saves. Cover quality/damaged gear, house storage, unfinished construction, family members, negative coordinates, resource/crop deadlines, and all three boar territories.

Verify chained upgrades, old-key discovery, input validation, exact backup preservation, current-format no-op behavior, idempotence, invalid/future-schema handling, failure rollback, and a browser reload with continued gameplay. Test reload before harvest, repeat kill/harvest attempts, and input that already awarded materials.

Record data changes and migration behavior with the implementing code. A release is incomplete until compatibility checks pass. The current v7 slice's actual results are recorded in [regional encounter evidence](regional-boss.md#acceptance-evidence); future-format requirements above are not claims of implemented support.
