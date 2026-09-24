import { choosePerk, PERKS, type MasterySkill } from './mastery';
import { masterySafetyFailure, type State } from './model';

type SkillReadiness = { earned: number; ready: number; reason: string };

// Each tier offers alternatives, but represents only one earned choice.
const tiers = PERKS.filter(
  (perk, index) =>
    PERKS.findIndex(
      (entry) =>
        entry.skill === perk.skill && entry.threshold === perk.threshold,
    ) === index,
);

export function masteryReadiness(s: State) {
  const skills = Object.fromEntries(
    PERKS.map((perk) => [perk.skill, { earned: 0, ready: 0, reason: '' }]),
  ) as Record<MasterySkill, SkillReadiness>;
  const selectedTiers = new Set(
    PERKS.filter((perk) => s.mastery.selected.includes(perk.id)).map(
      (perk) => `${perk.skill}:${perk.threshold}`,
    ),
  );
  const safetyFailure = masterySafetyFailure(s);
  // A stale overworld position should not obscure why an arena, refuge,
  // ended life or saved summary cannot accept a selection.
  const contextBlocked =
    s.dead ||
    s.journey.summary ||
    s.journey.location !== 'home' ||
    s.journey.encounter;
  let earned = 0;
  let ready = 0;
  for (const perk of tiers) {
    if (
      s.skills[perk.skill] < perk.threshold ||
      selectedTiers.has(`${perk.skill}:${perk.threshold}`)
    )
      continue;
    const skill = skills[perk.skill];
    earned++;
    skill.earned++;
    // Probe each tier against the original choices: an unselected first tier
    // does not make its dependent second tier immediately selectable.
    const outcome = choosePerk(
      {
        mastery: { selected: [...s.mastery.selected] },
        skills: s.skills,
        dead: s.dead,
        journey: s.journey,
      },
      perk.id,
    );
    const reason = contextBlocked
      ? outcome.message
      : safetyFailure || (outcome.ok ? '' : outcome.message);
    if (reason) {
      skill.reason ||= reason;
    } else {
      ready++;
      skill.ready++;
    }
  }
  return { earned, ready, skills };
}
