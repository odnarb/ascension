import type { Skill, State } from './model';

/** Existing persisted XP boundary; legitimate practice must remain saveable. */
export const MAX_EXPERIENCE = 1_000_000_000;

export function awardPractice(
  s: Pick<State, 'skills' | 'xp' | 'race'>,
  skill: Skill,
  amount: number,
  generalExperience = true,
) {
  if (!Number.isSafeInteger(amount) || amount <= 0) return;
  s.skills[skill] = Math.min(MAX_EXPERIENCE, s.skills[skill] + amount);
  if (generalExperience)
    s.xp = Math.min(
      MAX_EXPERIENCE,
      s.xp + Math.ceil(amount * (s.race === 'human' ? 1.15 : 1)),
    );
}
