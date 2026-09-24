# E09: Appearance and animation acceptance

**Status:** Planned; child tickets control readiness. Sequence is a delivery recommendation, not a new design approval.

Rebuild missing appearance/work coverage and approve movement through replayable visual review.

**Authority:** [art-and-animation.md](../../art-and-animation.md). The [master](../../story-and-progression.md) and explicit later user decisions remain authoritative.

## Implementation tickets

| Ticket                                                                                                                                              | Status                      | Dependencies | Decision/evidence gates                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------- | ------------ | -------------------------------------------------------------- |
| [T037: Build a replayable animation acceptance harness](../tickets/t037-build-a-replayable-animation-acceptance-harness.md)                         | Ready                       | None         | None                                                           |
| [T038: Correct the original human across movement and work actions](../tickets/t038-correct-the-original-human-across-movement-and-work-actions.md) | Blocked — decision/evidence | T037         | Evidence: approved work-action artwork                         |
| [T039: Restore and approve human female appearance](../tickets/t039-restore-and-approve-human-female-appearance.md)                                 | Blocked — decision/evidence | T037         | Evidence: approved human female reference and source sheets    |
| [T040: Review and correct human resident locomotion](../tickets/t040-review-and-correct-human-resident-locomotion.md)                               | Blocked — decision/evidence | T037, T029   | Evidence: approved human resident source/reference             |
| [T041: Restore and approve elf male appearance](../tickets/t041-restore-and-approve-elf-male-appearance.md)                                         | Blocked — decision/evidence | T037         | Evidence: approved elf male reference and source sheets        |
| [T042: Restore and approve elf female appearance](../tickets/t042-restore-and-approve-elf-female-appearance.md)                                     | Blocked — decision/evidence | T037         | Evidence: approved elf female reference and source sheets      |
| [T043: Restore and approve dwarf male appearance](../tickets/t043-restore-and-approve-dwarf-male-appearance.md)                                     | Blocked — decision/evidence | T037         | Evidence: approved dwarf male reference and source sheets      |
| [T044: Restore and approve dwarf female appearance](../tickets/t044-restore-and-approve-dwarf-female-appearance.md)                                 | Blocked — decision/evidence | T037         | Evidence: approved dwarf female reference and source sheets    |
| [T045: Restore and approve orc male appearance](../tickets/t045-restore-and-approve-orc-male-appearance.md)                                         | Blocked — decision/evidence | T037         | Evidence: approved orc male reference and source sheets        |
| [T046: Restore and approve orc female appearance](../tickets/t046-restore-and-approve-orc-female-appearance.md)                                     | Blocked — decision/evidence | T037         | Evidence: approved orc female reference and source sheets      |
| [T047: Restore and approve halfling male appearance](../tickets/t047-restore-and-approve-halfling-male-appearance.md)                               | Blocked — decision/evidence | T037         | Evidence: approved halfling male reference and source sheets   |
| [T048: Restore and approve halfling female appearance](../tickets/t048-restore-and-approve-halfling-female-appearance.md)                           | Blocked — decision/evidence | T037         | Evidence: approved halfling female reference and source sheets |
| [T049: Restore and approve gnome male appearance](../tickets/t049-restore-and-approve-gnome-male-appearance.md)                                     | Blocked — decision/evidence | T037         | Evidence: approved gnome male reference and source sheets      |
| [T050: Restore and approve gnome female appearance](../tickets/t050-restore-and-approve-gnome-female-appearance.md)                                 | Blocked — decision/evidence | T037         | Evidence: approved gnome female reference and source sheets    |
| [T051: Restore and approve beastkin male appearance](../tickets/t051-restore-and-approve-beastkin-male-appearance.md)                               | Blocked — decision/evidence | T037         | Evidence: approved beastkin male reference and source sheets   |
| [T052: Restore and approve beastkin female appearance](../tickets/t052-restore-and-approve-beastkin-female-appearance.md)                           | Blocked — decision/evidence | T037         | Evidence: approved beastkin female reference and source sheets |
| [T053: Review and correct Toren locomotion](../tickets/t053-review-and-correct-toren-locomotion.md)                                                 | Blocked — decision/evidence | T037, T029   | Evidence: approved Toren source/reference                      |
| [T054: Review and correct Mira locomotion](../tickets/t054-review-and-correct-mira-locomotion.md)                                                   | Blocked — decision/evidence | T037, T029   | Evidence: approved Mira source/reference                       |
| [T055: Review and correct boar locomotion](../tickets/t055-review-and-correct-boar-locomotion.md)                                                   | Blocked — decision/evidence | T037, T026   | Evidence: approved boar source/reference                       |
| [T056: Review and correct doe locomotion](../tickets/t056-review-and-correct-doe-locomotion.md)                                                     | Blocked — decision/evidence | T037, T028   | Evidence: approved doe source/reference                        |
| [T057: Review and correct buck locomotion](../tickets/t057-review-and-correct-buck-locomotion.md)                                                   | Blocked — decision/evidence | T037, T028   | Evidence: approved buck source/reference                       |
| [T058: Review and correct fox locomotion](../tickets/t058-review-and-correct-fox-locomotion.md)                                                     | Blocked — decision/evidence | T037, T028   | Evidence: approved fox source/reference                        |
| [T059: Review and correct rabbit locomotion](../tickets/t059-review-and-correct-rabbit-locomotion.md)                                               | Blocked — decision/evidence | T037, T028   | Evidence: approved rabbit source/reference                     |
| [T060: Review and correct bay horse locomotion](../tickets/t060-review-and-correct-bay-horse-locomotion.md)                                         | Blocked — decision/evidence | T037, T029   | Evidence: approved bay horse source/reference                  |
| [T061: Review and correct grey horse locomotion](../tickets/t061-review-and-correct-grey-horse-locomotion.md)                                       | Blocked — decision/evidence | T037, T029   | Evidence: approved grey horse source/reference                 |
| [T062: Review and correct chestnut horse locomotion](../tickets/t062-review-and-correct-chestnut-horse-locomotion.md)                               | Blocked — decision/evidence | T037, T029   | Evidence: approved chestnut horse source/reference             |

## Epic acceptance

Every child ticket's acceptance criteria must be satisfied, and integrated behavior must preserve the owning specification's rules. Decision-blocked or missing-art tickets remain open; fixtures or a single appearance cannot establish campaign, region or whole-cast completion. Reuse implemented foundations listed in the [baseline](../README.md#verified-baseline) and apply the [completion contract](../README.md#completion-contract).
