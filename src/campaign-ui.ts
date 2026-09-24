import type { GameUI } from './ui';
import type { JourneyAction } from './journey';
import { journeyObjective, outstandingHarms } from './journey';
import { preservationPlan, type TransitionPlan } from './continuity';
import { AGE_NAMES, FIRST_REGIONAL_BOSS } from './campaign';
import {
  ageEncounter,
  AI_SITES,
  AUREN_SITE,
  WORKS_SITE,
  encounterDefinition,
} from './encounters';
import { distance, villagers } from './world';

const esc = (v: unknown) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
const button = (id: string, label: string, disabled = false) =>
  `<button class="secondary full" id="${id}" ${disabled ? 'disabled' : ''}>${label}</button>`;
function act(ui: GameUI, action: JourneyAction, close = false) {
  const result = ui.store.act(action);
  if (!result.ok) return;
  const saved = ui.store.save();
  if (close) ui.close();
  else openCampaign(ui);
  ui.syncGame();
  ui.toast(
    saved
      ? result.message
      : 'Progress is retained in this session. Saving failed; retry Save before leaving.',
  );
}
function planMarkup(p: TransitionPlan) {
  return `<p>${p.years} years pass through the remaining life and intervening generations. The next playable descendant begins ${AGE_NAMES[p.to]}.</p><p><strong>Preservation: ${p.spent} coin</strong> from a ${p.cap}-coin cap (10% of family coin). Earned skills, owned assets and stored belongings remain. Unfunded care reduces condition; nothing disappears. Battle wear is additional.</p><table class="campaign-table"><thead><tr><th>Asset</th><th>Need</th><th>Paid</th><th>Condition loss</th></tr></thead><tbody>${p.lines.map((l) => `<tr><td>${esc(l.label)}</td><td>${l.need}</td><td>${l.paid}</td><td>${l.loss}</td></tr>`).join('') || '<tr><td colspan="4">No assets need maintenance.</td></tr>'}</tbody></table>`;
}
export function transitionDialog(ui: GameUI) {
  const s = ui.store.state,
    r = s.journey.summary;
  if (!r) return;
  ui.show(
    'transition',
    ui.heading('A LIFE COMPLETED', `${esc(r.name)}’s work endures`) +
      `<p>Your family freed the ${r.to === 'mechanization' ? 'mountain workshops' : r.to === 'electrification' ? 'power grid' : 'knowledge relay'}. Civilization develops the breakthrough over the generations.</p><p>${r.familyFormedLater ? 'The remainder of this life includes the family that carries your legacy.' : 'Your established household is remembered in the family record.'} The continuing soul returns through a later adult descendant.</p>${planMarkup(r)}<p>All six practiced skills retain their mastery. Community standing continues separately from this new person's relationships.</p><label class="field-label" for="descendant-name">Descendant name</label><input id="descendant-name" maxlength="24" value="${esc(r.successor)}"><button class="primary full" id="continue-descendant">Continue into ${AGE_NAMES[r.to]}</button><button class="secondary full" id="save-transition">Save life summary</button><p id="transition-save-status" role="status" aria-live="polite"></p><p class="muted">This summary is retained in the current session and saves automatically. If saving fails, retry Save before leaving; reload resumes the last successful save.</p>`,
    true,
  );
  document.querySelector('#save-transition')!.addEventListener('click', () => {
    const saved = ui.store.save();
    document.querySelector('#transition-save-status')!.textContent = saved
      ? 'Life summary saved. You can continue when ready.'
      : 'Saving failed. Progress remains in this session; retry before leaving.';
  });
  document
    .querySelector('#continue-descendant')!
    .addEventListener('click', () =>
      act(
        ui,
        {
          type: 'continueLineage',
          name: document.querySelector<HTMLInputElement>('#descendant-name')!
            .value,
        },
        true,
      ),
    );
}
export function openCampaign(ui: GameUI) {
  const s = ui.store.state,
    j = s.journey;
  if (j.summary) {
    transitionDialog(ui);
    return;
  }
  const objective = journeyObjective(s),
    next = ageEncounter(s.campaign.age),
    nearWorks = j.location === 'home' && distance(s.player, WORKS_SITE) < 1.9,
    nearAuren = j.location === 'home' && distance(s.player, AUREN_SITE) < 2;
  const worldChanges = s.history.filter(
    (entry) =>
      entry.startsWith('The world expanded to ') ||
      entry.includes(' moved from ('),
  );
  const actions: { id: string; action: JourneyAction; close?: boolean }[] = [];
  let controls = '';
  const add = (
    id: string,
    label: string,
    action: JourneyAction,
    disabled = false,
    close = false,
  ) => {
    controls += button(id, label, disabled);
    actions.push({ id, action, close });
  };
  for (const building of s.buildings)
    if (
      j.location === 'home' &&
      building.condition < 100 &&
      distance(s.player, building) < 2
    )
      add(
        'repair-' + building.id,
        `Repair ${building.kind} · 1 timber + 1 stone`,
        { type: 'repairBuilding', id: building.id },
      );
  if (j.location === 'arena')
    add(
      'withdraw-encounter',
      'Withdraw and prepare',
      { type: 'leaveEncounter' },
      false,
      true,
    );
  if (
    next &&
    j.location === 'home' &&
    s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id)
  )
    controls += button(
      'preview-age',
      `Preview ${next.name} and life transition`,
      !nearWorks,
    );
  if (s.campaign.age === 'intelligence' && !s.campaign.finalThreshold) {
    for (const site of AI_SITES)
      add(
        'ai-' + site.id,
        (j.ai.includes(site.id) ? '✓ ' : '') + site.name,
        { type: 'secureAi', id: site.id },
        j.ai.includes(site.id) ||
          j.location !== 'home' ||
          distance(s.player, site) >= 2,
      );
  }
  if (s.campaign.finalThreshold && j.location === 'home') {
    if (!j.aurenMet)
      add('meet-auren', 'Speak with Auren', { type: 'meetAuren' }, !nearAuren);
    else if (!j.ascended)
      add(
        'ascend',
        'Accept ascension',
        { type: 'ascend' },
        !nearAuren || outstandingHarms(s).length > 0,
      );
    else if (!j.refuge)
      add(
        'enter-pursuit',
        'Enter the first rift',
        { type: 'enterPursuit' },
        !nearAuren || outstandingHarms(s).length > 0,
        true,
      );
    if (j.restored)
      controls += button('celebrate', 'Accept Auren’s invitation', !nearAuren);
  }
  const obligations = j.obligations
    .map((o) => {
      const person = villagers.find((v) => v.name === o.victim)!;
      const near = j.location === 'home' && distance(s.player, person) < 2;
      if (!o.resolved) {
        actions.push({
          id: 'supply-' + o.id,
          action: { type: 'supplyAmends', id: o.id },
        });
      }
      return `<article class="campaign-card"><h4>${esc(o.victim)}${o.generation < s.generation ? '’s family and community' : ''} · ${o.resolved ? 'amends complete' : 'injury obligation'}</h4><p>${o.incidents} assault${o.incidents === 1 ? '' : 's'} recorded. Healing herbs: ${o.herbs}/${o.incidents * 2}. Recovery work: ${Math.floor(o.service)}/${o.incidents * 5} seconds.</p>${o.resolved ? '' : button('supply-' + o.id, 'Deliver healing herbs', !near || o.herbs === o.incidents * 2) + button('work-' + o.id, 'Help with recovery', !near || o.herbs < o.incidents * 2)}<small>${o.victim === 'Toren' ? 'Village market' : 'Grower’s home'} · completed amends stay recorded.</small></article>`;
    })
    .join('');
  ui.show(
    'campaign',
    ui.heading('THE CONTINUING SOUL', 'Your campaign') +
      `<div class="campaign-layout"><section><h3>${esc(objective.title)}</h3><p>${esc(objective.detail)}</p><p class="intro">${esc(objective.direction)}</p>${controls || '<p>Follow the marked route and interact with E.</p>'}<h3>Responsibility</h3>${obligations || '<p>No significant unresolved harm is recorded. Ordinary reputation changes do not invent an obligation.</p>'}</section><aside><h3>What endures</h3><p>${AGE_NAMES[s.campaign.age]} · incarnation ${s.generation}<br>Community standing: ${Math.round(j.communityReputation)}<br>Permanent stamina: ${s.campaign.defeatedBosses.includes(FIRST_REGIONAL_BOSS.id) ? '+10' : 'not yet earned'}</p><ul>${s.campaign.defeatedBosses.map((id) => `<li>✓ ${id === FIRST_REGIONAL_BOSS.id ? 'Woodland approach liberated' : id === 'ai-breakthrough' ? 'AI breakthrough' : esc(encounterDefinition(id)?.name ?? id)}</li>`).join('') || '<li>Your first liberation lies ahead.</li>'}</ul>${j.refuge ? `<h3>Finite routes</h3><p>Entry: ${j.entryDestroyed ? 'destroyed' : 'open'}<br>Escape: ${j.escapeDestroyed ? 'destroyed' : 'open'}<br>Forward: ${j.forwardOpen ? 'reopened' : 'dormant'}<br>Veyr’s persistent wounds: ${j.wounds.length}/3</p>` : ''}<h3>Family record</h3>${worldChanges.length ? `<details id="world-changes"><summary>World changes</summary><ul>${worldChanges.map((entry) => `<li>${esc(entry)}</li>`).join('')}</ul></details>` : ''}${j.lives.map((l) => `<p>${esc(l.name)} → ${AGE_NAMES[l.to]}<br>${l.years} years · ${l.spent} coin preserved the family holdings</p>`).join('') || '<p>This life is still being written.</p>'}</aside></div>`,
    true,
  );
  for (const entry of actions)
    document
      .getElementById(entry.id)
      ?.addEventListener('click', () => act(ui, entry.action, entry.close));
  document.getElementById('preview-age')?.addEventListener('click', () => {
    const plan = preservationPlan(ui.store.state);
    if (!plan || !next) return;
    ui.show(
      'campaign',
      ui.heading('BEFORE YOU CROSS', next.name) +
        `<p>${esc(next.barrier)}</p><p><strong>Victory immediately concludes this playable incarnation.</strong> A new adult descendant continues into ${AGE_NAMES[plan.to]}. Death retries this encounter; withdrawal does not advance history.</p>${planMarkup(plan)}<button class="primary full" id="challenge-age">Challenge ${esc(next.name)}</button><button class="secondary full" id="cancel-age">Keep preparing</button>`,
      true,
    );
    document
      .getElementById('challenge-age')!
      .addEventListener('click', () =>
        act(ui, { type: 'enterEncounter', id: next.id }, true),
      );
    document
      .getElementById('cancel-age')!
      .addEventListener('click', () => openCampaign(ui));
  });
  for (const o of j.obligations)
    document.getElementById('work-' + o.id)?.addEventListener('click', () => {
      ui.close();
      ui.scene?.beginAmends(o.id);
    });
  document.getElementById('celebrate')?.addEventListener('click', () => {
    const result = ui.store.act({ type: 'visitCity' });
    if (!result.ok) return;
    ui.store.save();
    ui.show(
      'celebration',
      ui.heading(
        'THE CITY WHERE DIMENSIONS MEET',
        'An invitation, freely accepted',
      ) +
        '<p>White-gold thresholds open into a gathering of ascended people. Each won their own struggle in a native world; no ordinary life has been resurrected or replaced.</p><p>Your victory is already complete. Other worlds may someday welcome your help, but your own remains free. Your home, family history and possessions remain yours.</p><button class="primary full" id="return-celebration">Return to my freed home</button>',
      true,
    );
    document
      .getElementById('return-celebration')!
      .addEventListener('click', () => {
        ui.close();
        ui.syncGame();
      });
  });
}
