# Project tracker mockup review

Date: 2026-09-26. Independent helper: `tracker_mockup_critic`.

This review covers three static image compositions, not a working tracker.
The user subsequently selected Chapter desk. See the [implemented interface review](tracker-interface-review.md)
for its independent scores and browser evidence.
Persistence, accessibility, responsive behavior, and browser flows remain unverified.
The user requested an image mockup first; layout selection is pending.

| Mockup                                                                | Visuals / 10 | Clarity / 10 | Tracking affordance / 10 |
| --------------------------------------------------------------------- | ------------ | ------------ | ------------------------ |
| [Chapter desk](../../.impeccable/mocks/decision/chapter-desk.png)     | 8.8          | 8.6          | 8.5                      |
| [Campaign atlas](../../.impeccable/mocks/decision/campaign-atlas.png) | 9.0          | 8.8          | 8.8                      |
| [Council ledger](../../.impeccable/mocks/decision/council-ledger.png) | 9.1          | 8.4          | 8.3                      |

The helper recommends Campaign atlas for the overview because all nine categories,
status summaries, and consistent drill-down controls are visible. Chapter desk is
a useful detail-view reference. Council ledger gives decisions more prominence
but omits category status summaries. The user owns the layout choice.

## Required implementation corrections

- Label the existing game score as **U010 mechanics review · Sep 26 · 9.1/10** with
  its [source](u010-review-round-2.md). It is not tracker quality or project completion.
- Keep bounded scope beside delivery statuses. Retained mastery does not imply
  transformed skills are complete; preservation does not imply a business economy.
- Use readable sans-serif body text, status labels, and controls with serif headings.
- Make ticket titles visibly actionable and retain source references.
- Use Ascension-level wording rather than implying this tracker covers only Ember Glen.
- Describe pursuit as finite pursuit, permanent victory, restoration, and optional
  reunion. The entire pursuit is not optional.
- Remove unsupported factions wording from the campaign category.
- Describe equipment and funded-estate work as evidence extensions; do not imply
  there is no existing equipment or preservation coverage.
- Decision flows need proposal/source details, an explicit record action, saved
  date and attribution, affected Markdown paths, and recoverable error feedback.

No mockup yet reaches all three 9/10 targets. A separate critique of the working
tracker must follow implementation and browser verification.
