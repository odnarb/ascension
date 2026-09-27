---
version: 1
slug: 'tracker-index-html'
primary_target: 'tracker/index.html'
related_targets: ['tracker/src/main.ts', 'tracker/src/style.css']
---

# Project ledger

Mode: Operate. Audience: Brandon reviewing Ascension's implementation. Markdown remains authoritative; no delivery percentage or inferred approvals. User selected Chapter desk on 2026-09-26 via the decision page.

Approved comp: `.impeccable/mocks/decision/chapter-desk.png`.

## Direction contract

**THESIS:** Keep the project's category index visible while reading and acting on one topic; avoid an overview that hides the working details.

**OWN-WORLD:** Forest green, restrained brass outlines and a warm parchment reading surface inherit Ascension. Alice reading headings match the approved image composition; Georgia category labels and legible Segoe UI controls retain the established character.

**STORY:** Select an area, read bounded ticket scope and evidence, prioritize follow-ups, and record attributed decisions with explicit save feedback.

**FIRST VIEWPORT:** A slim navigation header spans the top. Two columns of nine category tiles occupy the left 39%; one parchment reading pane occupies the right 61%, initially Campaign & lineage. Linked ticket rows and a follow-up action lead to details. Narrow screens stack the compact category selector above the same content.

**FORM:** Chapter desk, candidate 7, seed 9519e075, approved by the user. Preserve the selected composition. Correct generated copy defects, remove duplicated eyebrow labels, and use the exact source titles in ticket details. A brief page-change transition supports navigation without hiding content.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Functional requirements

Category and ticket drill-downs; source viewer; dated mechanics critique and evidence limits; proposal selection and explicit record action; per-item priorities/notes; persistent Markdown audit history; revision-conflict recovery retaining the draft; accessible keyboard and mobile controls. Decisions do not mark delivery complete or silently rewrite specifications.

## Consolidated work queue — September 27

User request: add a consolidated, prioritized list tied to the docs. This is
another Operate view within Chapter desk. The existing category composition
stays available under Overview; **Work queue** uses the whole parchment width.
Lead with the queue title, then compact counts and filters, then priority groups
and ruled rows. Each row groups title/area/source, delivery/requirements, and
planning actions. On narrow screens those columns stack in the same DOM order.
Reuse the existing parchment with nine-slice framing for long lists.

Keep planning priority separate from delivery and readiness. Show Next choices,
other open work, Deferred, and optionally completed tickets, with an honest empty
Next state. Active critique follow-ups share the list. Source links and an
explanation of ordering connect the view to the Markdown docs. Buttons use the
existing dated action ledger; no automatically chosen priorities or approvals.
The [implementation record](../../docs/project-tracker/work-queue.md) owns rules
and tests; the independent review owns its scoped verdict.

## Ticket language

September 26 user request: use plain language rather than internal project jargon.
Use the ticket's actual short title in both the list and detail view. Lead with
“What to do,” then “What works today,” “What needs to happen first,” and “Done
when.” Name linked prerequisites and show their status. Keep requirements and
completed checks intact; planning controls change priority, not completion.
Supporting history and detailed test records belong in the full ticket.

The existing composition, type, palette and assets stay unchanged. Desktop and
mobile captures confirmed readable copy; an independent teammate checked
wording and requirement preservation. A separate fresh-context finish reviewer
was unavailable at the agent limit, so this is a scoped copy review.
