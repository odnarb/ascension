import {
  GameStore,
  RACES,
  readiness,
  maxHp,
  maxMana,
  maxStamina,
  masterySafetyFailure,
  level,
  COSTS,
  findSaveKey,
  RESOURCES,
  TRADE_RECEIPTS,
  type Race,
  type BuildingKind,
  type Resource,
} from './model';
import { ITEMS, itemIcon } from './ui-items';
import {
  ITEM_DEFS,
  RECIPES,
  QUALITY,
  itemDefinition,
  type Slot,
} from './items';
import {
  activeEquipment,
  attackDamage,
  totalArmor,
  carryWeight,
  carryCapacity,
  carrySpeed,
  compatibleSlots,
  conditionText,
  effectiveStat,
  maintenanceFailure,
  recipeAvailable,
  recipeFailure,
  SLOT_LABELS,
  type EquipmentInstance,
} from './equipment';
import type { WorldScene } from './scene';
import { FOODS, storageAccessible } from './possessions';
import { journeyObjective } from './journey';
import { openCampaign, transitionDialog } from './campaign-ui';
import type { CampaignScene } from './campaign-scene';
import {
  attackProfile,
  SPELLS,
  selectedSpell,
  VITAL_RECOVERY,
  type SpellId,
} from './player-combat';
import {
  PERKS,
  choosePerk,
  respecMastery,
  perkBonus,
  levelVitalGrowth,
  type MasterySkill,
} from './mastery';
import {
  EQUIPMENT_STOCK,
  equipmentBuyPrice,
  equipmentSalePrice,
  type EquipmentTradeAction,
} from './trading';
import { distance, trader } from './world';
import { encounterDefinition } from './encounters';
import { BOAR_DEFINITIONS } from './wildlife';
import { masteryReadiness } from './mastery-readiness';
import { resourceOffer, type TradeOffer } from './resource-trading';
import { constructionDuration } from './construction';
import { openLocalMap } from './map-ui';
import {
  localMapDestinations,
  journeyMapDestination,
  screenDirection,
} from './world-guide';
const esc = (v: unknown) =>
  String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
const title = (kind: BuildingKind) =>
  ({ field: 'Grain field', cottage: 'Family cottage', forge: 'Forge' })[kind];
export class GameUI {
  scene?: WorldScene;
  campaignScene?: CampaignScene;
  routeGame?: () => void;
  syncGame() {
    if (this.routeGame) this.routeGame();
    else this.scene?.sync();
  }
  campaignMenu() {
    openCampaign(this);
  }
  modal: string | null = 'start';
  trackedDestination: string | null = null;
  mapMenu() {
    openLocalMap(this);
  }
  noticeTimer = 0;
  private feedback = '';
  private feedbackAt = 0;
  private selected: Race = 'human';
  private lastGeneration = 1;
  private lastLog = '';
  private logTimer = 0;
  private inventoryFilter = 'All';
  private inventorySearch = '';
  private inventorySelected: string | null = null;
  private marketMode: 'buy' | 'sell' = 'buy';
  private marketSearch = '';
  private marketPage = 0;
  private marketGoods = new Set<Resource>();
  private marketPieces = new Map<string, EquipmentInstance>();
  private dismissDraft?: () => void;
  private activeEffectNames = new Map<string, string>();
  constructor(public store: GameStore) {
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<main id="game-shell" aria-label="Ascension game"><div id="game-canvas" tabindex="0" aria-label="Game world. WASD or arrow keys move. E interacts. Left and right mouse buttons use the matching hands. I opens inventory."></div>
<div id="hud" class="hud hidden">
<header class="topbar"><div class="brand"><span class="brand-mark">Λ</span><span>ASCENSION<small>EMBER GLEN</small></span></div><nav class="top-actions" aria-label="Main menus"><button data-command="inventory"><kbd>I</kbd> Inventory</button><button data-command="legacy" aria-describedby="journal-perk-status"><kbd>J</kbd> Journal<span id="journal-perk-cue" class="perk-cue hidden"></span></button><span id="journal-perk-status" class="visually-hidden"></span><button data-command="save">Save</button><button data-command="menu" aria-label="Open game menu">☰ Menu</button></nav></header>
<section class="character-panel panel hud-frame" aria-label="Character status"><div class="character-heading"><div class="portrait" aria-hidden="true"></div><div><small id="character-race"></small><h2 id="character-name"></h2><span id="character-age"></span></div><span class="level-seal" id="level"></span></div>
<div class="vital"><span>Health</span><span id="health-value"></span></div><div class="meter"><i id="health-bar"></i></div><div class="sub-vitals"><div><span>Mana <b id="mana-value"></b></span><div class="meter mana"><i id="mana-bar"></i></div></div><div><span>Stamina <b id="stamina-value"></b></span><div class="meter stamina"><i id="stamina-bar"></i></div></div></div><div class="vital xp-label"><span>Experience</span><span id="xp-value"></span></div><div class="meter xp"><i id="xp-bar"></i></div><ul id="combat-effects" class="combat-effects hidden" aria-label="Active combat effects"></ul><span id="combat-effect-announcement" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></span><span id="character-trait" class="hidden"></span></section>
<aside class="quest-panel panel hud-frame" aria-label="Journey objectives"><div class="eyebrow">YOUR NEXT STEP</div><h2 id="quest-title"></h2><p id="quest-copy"></p><ul id="objectives"></ul><button id="map-guide-cue" class="map-guide-cue" data-command="map" hidden></button><button class="text-button" data-command="campaign">Open journal <span>→</span></button></aside>
<div class="location"><small id="era-label"></small><h1 id="location-name">Ember Glen</h1><p id="day-label"></p></div><div id="event-log" class="event-log" aria-label="Recent events"></div><div class="minimap-wrap hud-frame"><button id="open-local-map" data-command="map" aria-label="Open Ember Glen map (M)"><canvas id="minimap" width="144" height="112" aria-label="Settlement minimap"></canvas><small><kbd>M</kbd><span>OPEN MAP</span></small></button></div><div id="context" class="context hud-frame hidden"></div>
<nav class="actionbar hud-frame" aria-label="Game actions"><button data-command="left" class="hand-slot" title="Click to cycle left-hand equipment; left-click in the world to use it"><kbd>LMB</kbd><span class="hand-art" id="left-art" aria-hidden="true"></span><span><strong id="left-name"></strong><small>LEFT HAND · CLICK TO CYCLE</small></span></button><button data-command="right" class="hand-slot" title="Click to cycle right-hand equipment; right-click in the world to use it"><kbd>RMB</kbd><span class="hand-art" id="right-art" aria-hidden="true"></span><span><strong id="right-name"></strong><small>RIGHT HAND · CLICK TO CYCLE</small></span></button><span class="action-divider"></span><button data-command="interact"><kbd>E</kbd>Interact</button><button data-command="build"><kbd>B</kbd>Build & craft</button></nav>
<div class="movement-hint hud-frame"><span><kbd>W A S D</kbd> Move</span><span><kbd>SPACE</kbd> Jump</span><span><kbd>ESC</kbd> Pause</span></div></div>
<div id="toast" role="status" aria-live="polite"></div><div id="modal-root"></div><div class="small-screen">Ascension needs a desktop keyboard and a window at least 900 pixels wide.</div></main>`;
    document.querySelector('#hud')!.addEventListener('click', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLButtonElement>(
        '[data-command]',
      );
      if (b) this.command(b.dataset.command!);
    });
    store.listeners.add(() => this.render());
    this.startScreen();
    this.render();
  }
  get blocked() {
    return this.modal !== null;
  }
  private hasSave() {
    try {
      return !!findSaveKey();
    } catch {
      return false;
    }
  }
  setReady() {
    if (!this.store.state.started && this.hasSave() && this.store.load()) {
      this.close();
      this.syncGame();
      return;
    }
    if (this.scene?.input.keyboard)
      this.scene.input.keyboard.enabled = !this.blocked;
    document
      .querySelectorAll<HTMLButtonElement>('#begin,#continue')
      .forEach((b) => (b.disabled = false));
    const status = document.querySelector('#ready-status');
    if (status) status.textContent = 'Your journey is ready';
  }
  toast(message: string) {
    if (!message) return;
    this.feedback = message;
    this.feedbackAt = Date.now();
    const feedback = document.querySelector('#menu-feedback');
    if (feedback) {
      feedback.textContent = message;
      return;
    }
    const el = document.querySelector<HTMLElement>('#toast')!;
    el.textContent = message;
    el.classList.add('visible');
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(
      () => el.classList.remove('visible'),
      4200,
    );
  }
  command(command: string) {
    if (!this.store.state.started && command !== 'load') return;
    if (command === 'inventory') return this.inventory();
    if (command === 'map') return this.mapMenu();
    if (command === 'save') return this.store.save();
    if (command === 'load') {
      if (this.store.load() && this.store.state.started) {
        this.close();
        this.syncGame();
      }
      return;
    }
    if (command === 'left') {
      this.store.act({
        type: 'hand',
        hand: 'left',
        item: this.store.state.leftHand === 'shield' ? 'ember' : 'shield',
      });
      return;
    }
    if (command === 'right') {
      this.store.act({
        type: 'hand',
        hand: 'right',
        item: this.store.state.rightHand === 'axe' ? 'ember' : 'axe',
      });
      return;
    }
    if (command === 'interact')
      return this.store.state.journey.location === 'home'
        ? this.scene?.interact()
        : this.campaignScene?.interact();
    if (command === 'campaign') return this.campaignMenu();
    if (command === 'build') return this.build();
    if (command === 'legacy') return this.legacy();
    if (command === 'magic') return this.magic();
    if (command === 'menu') return this.menu();
  }
  render() {
    const s = this.store.state;
    document.querySelector('#hud')!.classList.toggle('hidden', !s.started);
    this.text('character-name', s.name);
    document
      .querySelector('#left-art')!
      .setAttribute('data-equipment', s.leftHand);
    document
      .querySelector('#right-art')!
      .setAttribute(
        'data-equipment',
        s.rightHand === 'ember'
          ? 'ember'
          : activeEquipment(s, 'rightHand')?.itemId.includes('axe')
            ? 'axe'
            : 'stone',
      );
    this.text(
      'character-race',
      RACES[s.race].label.toUpperCase() + ' · ADVENTURER',
    );
    this.text('character-age', 'Level ' + level(s));
    this.text('level', level(s));
    this.text('character-trait', RACES[s.race].trait);
    this.text('health-value', Math.ceil(s.player.hp) + ' / ' + maxHp(s));
    this.text('mana-value', Math.ceil(s.player.mana));
    this.text('stamina-value', Math.ceil(s.player.stamina));
    this.text('xp-value', (s.xp % 30) + ' / 30');
    this.bar('health-bar', s.player.hp / maxHp(s));
    this.bar('mana-bar', s.player.mana / maxMana(s));
    this.bar('stamina-bar', s.player.stamina / maxStamina(s));
    this.bar('xp-bar', (s.xp % 30) / 30);
    this.renderCombatEffects();
    this.renderPerkReadiness();
    this.text(
      'left-name',
      s.leftHand === 'ember'
        ? SPELLS[selectedSpell(s, 'leftHand')].name + ' spell'
        : (itemDefinition(activeEquipment(s, 'leftHand')?.itemId ?? '')?.name ??
            'Unarmed'),
    );
    this.text(
      'right-name',
      s.rightHand === 'ember'
        ? SPELLS[selectedSpell(s, 'rightHand')].name + ' spell'
        : (itemDefinition(activeEquipment(s, 'rightHand')?.itemId ?? '')
            ?.name ?? 'Unarmed'),
    );
    for (const [command, hand] of [
      ['left', 'leftHand'],
      ['right', 'rightHand'],
    ] as const) {
      const button = document.querySelector<HTMLButtonElement>(
        `[data-command="${command}"]`,
      )!;
      const attack = attackProfile(s, hand);
      const shield = effectiveStat(activeEquipment(s, hand), 'armor') > 0;
      button.querySelector('small')!.textContent = shield
        ? `${command} hand · guard costs stamina`
        : `${command} hand · ${attack.cost} ${attack.vital}`;
      button.title = shield
        ? 'Click to cycle. Hold this hand toward danger to guard. Guard drains stamina; each impact costs more. Release to recover.'
        : attack.spell === 'ward'
          ? `Click to cycle. Ward protects against the next hostile hit for ${SPELLS.ward.duration + perkBonus(s, 'wardDuration')}s; ${attack.cost} mana, ${attack.cooldown.toFixed(2)}s recovery.`
          : `Click to cycle. ${attack.damage} damage, ${attack.cost} ${attack.vital}, ${attack.cooldown.toFixed(2)}s recovery, ${attack.range} tiles reach.${attack.spell === 'rime' ? ' Slows enemy approach and return movement.' : ''}`;
    }
    this.text('era-label', s.campaign.age.toUpperCase());
    this.text('day-label', 'Day ' + s.day);
    const objective = journeyObjective(s);
    this.text('quest-title', objective.title);
    this.text('quest-copy', objective.detail);
    document.querySelector('#objectives')!.innerHTML =
      '<li>' + esc(objective.direction) + '</li>';
    const destination =
      localMapDestinations(s).find(
        (entry) => entry.id === this.trackedDestination,
      ) ?? journeyMapDestination(s);
    const guide = document.querySelector<HTMLElement>('#map-guide-cue')!;
    guide.hidden =
      !destination ||
      s.journey.location !== 'home' ||
      s.dead ||
      !!s.journey.summary;
    guide.textContent = destination
      ? `${this.trackedDestination ? 'Tracking' : 'Journey'}: ${destination.label} · ${distance(s.player, destination.point) < 1.7 ? 'Nearby' : screenDirection(s.player, destination.point).name}`
      : '';
    const localMap = document.querySelector<HTMLCanvasElement>('#minimap')!;
    localMap.style.visibility =
      s.journey.location === 'home' ? 'visible' : 'hidden';
    this.text(
      'location-name',
      s.journey.location === 'home'
        ? 'Ember Glen'
        : s.journey.location === 'refuge'
          ? 'Severed refuge ' + s.journey.refuge
          : 'Mountain works',
    );
    const visibleLog = s.log
      .filter((m) => !/^Another year turns\. You are now /.test(m))
      .map((m) =>
        m
          .replace(/, aged \d+\./g, '.')
          .replace(/Your life ends at 100\./g, 'Your life has ended.'),
      );
    const log = visibleLog.slice(0, 2).join('|');
    if (log !== this.lastLog) {
      this.lastLog = log;
      const el = document.querySelector('#event-log')!;
      el.innerHTML = visibleLog
        .slice(0, 2)
        .map((m) => '<p><span>◇</span>' + esc(m) + '</p>')
        .join('');
      el.classList.remove('faded');
      window.clearTimeout(this.logTimer);
      this.logTimer = window.setTimeout(() => el.classList.add('faded'), 6500);
    }
    if (this.store.message) {
      this.toast(this.store.message);
      this.store.message = '';
    }
    if (s.dead && this.modal !== 'death') this.death();
    else if (s.journey.summary && this.modal !== 'transition')
      transitionDialog(this);
    if (s.generation !== this.lastGeneration) {
      this.lastGeneration = s.generation;
      this.syncGame();
    }
  }
  text(id: string, value: unknown) {
    document.getElementById(id)!.textContent = String(value);
  }
  private perkReadinessText(status: {
    earned: number;
    ready: number;
    reason?: string;
  }) {
    if (!status.earned) return 'No unchosen perks earned.';
    return [
      `${status.earned} perk ${status.earned === 1 ? 'choice' : 'choices'} earned and unselected.`,
      status.ready ? `${status.ready} ready to select.` : '',
      status.reason ?? '',
    ]
      .filter(Boolean)
      .join(' ');
  }
  private renderPerkReadiness() {
    const status = masteryReadiness(this.store.state);
    const cue = document.querySelector<HTMLElement>('#journal-perk-cue')!;
    cue.classList.toggle('hidden', status.earned === 0);
    // Keep the existing button and focus intact while practice changes.
    this.text(
      'journal-perk-cue',
      `${status.earned} ${status.earned === 1 ? 'perk' : 'perks'} ${status.ready === status.earned ? 'ready' : 'earned'}`,
    );
    const description = this.perkReadinessText(status);
    this.text('journal-perk-status', description);
    document.querySelector<HTMLButtonElement>(
      '[data-command="legacy"]',
    )!.title = description;
  }
  private renderCombatEffects() {
    const s = this.store.state;
    const encounter = s.journey.encounter;
    const effects = [
      { key: 'ward', name: 'Ward', seconds: s.combatEffects.ward },
      ...s.boars.map((boar) => ({
        key: `boarSlow-${boar.id}`,
        name: `Rime · ${BOAR_DEFINITIONS.find(({ id }) => id === boar.id)?.label ?? 'wild boar'}`,
        seconds: boar.hp > 0 ? boar.slow : 0,
      })),
      {
        key: 'regionalSlow',
        name: 'Rime · Veyr-bound boar',
        seconds:
          s.campaign.regionalBoss.hp > 0 ? s.combatEffects.regionalSlow : 0,
      },
      {
        key: 'encounterSlow',
        name:
          'Rime · ' +
          (encounterDefinition(encounter?.id ?? '')?.name ?? 'enemy'),
        seconds:
          encounter && encounter.hp > 0 ? s.combatEffects.encounterSlow : 0,
      },
    ].filter((effect) => !s.dead && effect.seconds > 0);
    const panel = document.querySelector('#combat-effects')!;
    panel.classList.toggle('hidden', effects.length === 0);
    panel.innerHTML = effects
      .map((effect) => {
        const seconds = (Math.ceil(effect.seconds * 10) / 10).toFixed(1);
        return `<li id="effect-${effect.key}" data-effect="${effect.key}"><span>${esc(effect.name)}</span><b aria-label="${seconds} seconds remaining">${seconds}s</b></li>`;
      })
      .join('');
    const current = new Map(effects.map((effect) => [effect.key, effect.name]));
    const announcements = [
      ...effects
        .filter((effect) => !this.activeEffectNames.has(effect.key))
        .map(
          (effect) =>
            `${effect.name} active for up to ${Math.ceil(effect.seconds)} seconds.`,
        ),
      ...[...this.activeEffectNames]
        .filter(([key]) => !current.has(key))
        .map(([, name]) => `${name} ended.`),
    ];
    if (announcements.length)
      this.text('combat-effect-announcement', announcements.join(' '));
    this.activeEffectNames = current;
  }
  bar(id: string, value: number) {
    document.getElementById(id)!.style.width =
      Math.min(100, Math.max(0, value * 100)) + '%';
  }
  context(message: string) {
    const el = document.querySelector('#context')!;
    el.innerHTML = message;
    el.classList.toggle('hidden', !message || this.blocked);
  }
  close() {
    if (this.dismissDraft) {
      const back = this.dismissDraft;
      this.dismissDraft = undefined;
      back();
      return;
    }
    if (this.store.state.journey.summary) {
      transitionDialog(this);
      return;
    }
    this.modal = null;
    this.marketGoods.clear();
    this.marketPieces.clear();
    document.querySelector('#modal-root')!.innerHTML = '';
    document.querySelector<HTMLElement>('#hud')!.inert = false;
    document.querySelector<HTMLElement>('#game-canvas')!.inert = false;
    this.scene?.resetKeys();
    this.campaignScene?.resetKeys();
    if (this.scene?.input.keyboard) this.scene.input.keyboard.enabled = true;
    if (this.campaignScene?.input?.keyboard)
      this.campaignScene.input.keyboard.enabled = true;
    document
      .querySelector<HTMLElement>('#game-canvas')!
      .focus({ preventScroll: true });
    if (this.store.state.dead) this.death();
  }
  private navigation(kind: string) {
    if (kind === 'mastery' || kind === 'magic') kind = 'legacy';
    return (
      '<nav class="book-nav" aria-label="Journal sections"><span class="book-brand">Λ <b>ASCENSION</b></span>' +
      [
        ['menu', 'Camp menu'],
        ['inventory', 'Inventory'],
        ['legacy', 'Journal'],
        ['campaign', 'Campaign'],
        ['build', 'Build & craft'],
      ]
        .map(
          ([key, label]) =>
            '<button data-page="' +
            key +
            '" ' +
            (key === kind ? 'aria-current="page"' : '') +
            '>' +
            '<span class="nav-art nav-' +
            key +
            '" aria-hidden="true"></span><span>' +
            label +
            '</span></button>',
        )
        .join('') +
      '<button class="book-resume" data-close>Return to world <kbd>ESC</kbd></button></nav>'
    );
  }
  show(kind: string, content: string, wide = false) {
    this.dismissDraft = undefined;
    if (!['trade', 'equipment-market'].includes(kind)) {
      this.marketGoods.clear();
      this.marketPieces.clear();
    }
    const previous = this.modal,
      scroll =
        previous === kind
          ? (document.querySelector('.book-content')?.scrollTop ?? 0)
          : 0;
    const subScroll =
      previous === kind
        ? ['.trade-list', '.market-buy', '.equipment-offers'].map(
            (selector) => ({
              selector,
              top: document.querySelector(selector)?.scrollTop ?? 0,
            }),
          )
        : [];
    const focused = document.activeElement as HTMLElement | null;
    const focusKey =
      previous === kind && focused
        ? ['id', 'data-process', 'data-offer']
            .map((a) =>
              focused.getAttribute(a)
                ? '[' + a + '="' + focused.getAttribute(a) + '"]'
                : '',
            )
            .find(Boolean)
        : undefined;
    this.modal = kind;
    document.querySelector('#toast')!.classList.remove('visible');
    this.scene?.resetKeys();
    this.campaignScene?.resetKeys();
    this.context('');
    if (this.scene?.input.keyboard) this.scene.input.keyboard.enabled = false;
    if (this.campaignScene?.input?.keyboard)
      this.campaignScene.input.keyboard.enabled = false;
    document.querySelector<HTMLElement>('#hud')!.inert = true;
    document.querySelector<HTMLElement>('#game-canvas')!.inert = true;
    const book = !['start', 'death', 'confirm', 'transition'].includes(kind);
    document.querySelector('#modal-root')!.innerHTML =
      '<div class="modal-backdrop" data-view="' +
      kind +
      '"><section class="dialog ' +
      (wide ? 'wide ' : '') +
      (book ? 'book-dialog' : '') +
      '" role="dialog" aria-modal="true" aria-labelledby="dialog-title">' +
      (book ? this.navigation(kind) : '') +
      '<div class="book-content">' +
      content +
      '</div>' +
      (book
        ? '<footer class="book-footer"><span>EMBER GLEN <span class="footer-dot">◆</span> Day ' +
          this.store.state.day +
          '</span><span id="menu-feedback" role="status" aria-live="polite">' +
          (Date.now() - this.feedbackAt < 4500
            ? esc(this.feedback)
            : 'World paused · Progress saved manually') +
          '</span></footer>'
        : '') +
      '</section></div>';
    document
      .querySelectorAll<HTMLButtonElement>('[data-close]')
      .forEach((b) => b.addEventListener('click', () => this.close()));
    document
      .querySelectorAll<HTMLButtonElement>('[data-page]')
      .forEach((b) =>
        b.addEventListener('click', () => this.command(b.dataset.page!)),
      );
    const root = document.querySelector('#modal-root')!;
    root
      .querySelector('.modal-backdrop')!
      .addEventListener('click', (event) => {
        if (event.target === event.currentTarget && this.dismissDraft)
          this.close();
      });
    root.removeEventListener('keydown', this.trapFocus);
    root.addEventListener('keydown', this.trapFocus);
    const heading = document.querySelector<HTMLElement>('#dialog-title')!;
    heading.tabIndex = -1;
    const restore = focusKey
      ? document.querySelector<HTMLElement>(
          '#modal-root ' + focusKey + ':not(:disabled)',
        )
      : null;
    (restore ?? heading).focus({ preventScroll: true });
    document.querySelector('.book-content')!.scrollTop = scroll;
    for (const { selector, top } of subScroll) {
      const el = document.querySelector(selector);
      if (el) el.scrollTop = top;
    }
  }
  trapFocus = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (!['start', 'death', 'transition'].includes(this.modal ?? ''))
        this.close();
      return;
    }
    e.stopPropagation();
    if (e.key === 'Tab') {
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>(
          '#modal-root button:not(:disabled),#modal-root input:not(:disabled),#modal-root select, #modal-root [tabindex="0"]',
        ),
      ).filter((el) => el.getClientRects().length);
      const first = controls[0],
        last = controls.at(-1);
      if (
        e.shiftKey &&
        (document.activeElement === first ||
          !controls.includes(document.activeElement as HTMLElement))
      ) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };
  heading(eyebrow: string, title: string) {
    return (
      '<header class="page-heading"><div class="eyebrow">' +
      eyebrow +
      '</div><h2 id="dialog-title">' +
      title +
      '</h2><span class="heading-rule" aria-hidden="true">◆</span></header>'
    );
  }
  startScreen() {
    const saved = this.hasSave();
    this.show(
      'start',
      '<div class="start-art"><div class="start-wordmark"><span class="crest">Λ</span><span>ASCENSION</span><small>A WORLD WORTH DISCOVERING</small></div><div class="start-character"><div class="character-preview" role="img" aria-label="The original human adventurer: a ranger in a hooded teal coat"></div><span>THE ADVENTURER</span></div><div class="start-art-caption"><span class="eyebrow">THE FIRST CHAPTER</span><h1 id="location-name">Ember Glen</h1><p>Every great story starts with a small beginning.</p></div></div><div class="start-content"><div class="eyebrow">WELCOME, TRAVELER</div><h2 id="dialog-title">Make this life<br>your own.</h2><p class="intro">Gather from the wild. Learn a craft.<br>Find your place in a changing world.</p><label class="name-label" for="lineage-name">YOUR NAME</label><input id="lineage-name" maxlength="24" value="Alden" autocomplete="off" spellcheck="false"><div class="ancestry-card"><div><span class="eyebrow">HUMAN</span><h3>Adaptable by nature</h3><p>' +
        RACES.human.detail +
        '</p></div></div><button id="begin" class="primary full" ' +
        (!this.scene?.isReady ? 'disabled' : '') +
        '>Begin your story <span>→</span></button>' +
        (saved
          ? '<button id="continue" class="secondary full">Continue saved game</button>'
          : '') +
        '<p id="ready-status" class="ready-status" role="status">' +
        (this.scene?.isReady
          ? 'Your journey is ready'
          : 'Preparing the world…') +
        '</p><div class="start-controls"><span><kbd>W A S D</kbd> Move</span><span><kbd>E</kbd> Interact</span><span><kbd>ESC</kbd> Menu</span></div><p class="start-note">Single-player · Keyboard & mouse<br>Saves stay in this browser</p></div>',
      true,
    );
    document.querySelector('.dialog')!.classList.add('start-dialog');
    document.querySelector('#begin')!.addEventListener('click', () => {
      this.selected = 'human';
      this.store.start(
        this.selected,
        document.querySelector<HTMLInputElement>('#lineage-name')!.value,
      );
      this.close();
      this.syncGame();
      this.toast('Welcome to Ember Glen. Press E near resources to gather.');
    });
    document
      .querySelector('#continue')
      ?.addEventListener('click', () => this.command('load'));
  }
  inventory() {
    const s = this.store.state;
    this.show(
      'inventory',
      this.heading('YOUR BELONGINGS', 'The adventurer’s satchel') +
        '<div class="inventory-summary"><p>' +
        carryWeight(s).toFixed(1) +
        ' / ' +
        carryCapacity(s) +
        ' lb · Damage ' +
        attackDamage(s) +
        ' · Armor ' +
        totalArmor(s) +
        ' · Movement ' +
        Math.round(carrySpeed(s) * 100) +
        '%</p><span class="coin-purse">' +
        itemIcon('coin') +
        '<b>' +
        s.inventory.coin +
        '</b> coin</span></div><div class="inventory-layout"><section class="satchel-browser" aria-label="Carried items"><label class="search-box"><span aria-hidden="true">⌕</span><input id="item-search" type="search" placeholder="Search your satchel…" aria-label="Search inventory" value="' +
        esc(this.inventorySearch) +
        '"></label><div class="category-tabs" role="group" aria-label="Item categories">' +
        ['All', 'Materials', 'Provisions', 'Crafted', 'Equipment']
          .map(
            (c) =>
              '<button data-category="' +
              c +
              '" aria-pressed="' +
              (this.inventoryFilter === c) +
              '">' +
              c +
              '</button>',
          )
          .join('') +
        '</div><div id="item-grid" class="item-grid"></div><p id="inventory-count" class="muted"></p></section><aside id="item-detail" class="item-detail" tabindex="0" role="region" aria-label="Selected item details"></aside></div>',
      true,
    );
    document.querySelector('#item-search')!.addEventListener('input', (e) => {
      this.inventorySearch = (e.target as HTMLInputElement).value;
      this.renderInventory();
    });
    document
      .querySelectorAll<HTMLButtonElement>('[data-category]')
      .forEach((b) =>
        b.addEventListener('click', () => {
          this.inventoryFilter = b.dataset.category!;
          document
            .querySelectorAll<HTMLButtonElement>('[data-category]')
            .forEach((btn) =>
              btn.setAttribute('aria-pressed', String(btn === b)),
            );
          this.renderInventory();
        }),
      );
    this.renderInventory();
  }
  private renderInventory() {
    const s = this.store.state,
      items = RESOURCES.filter(
        (r) =>
          r !== 'coin' &&
          s.inventory[r] > 0 &&
          (this.inventoryFilter === 'All' ||
            ITEMS[r].category === this.inventoryFilter) &&
          ITEMS[r].name
            .toLowerCase()
            .includes(this.inventorySearch.toLowerCase()),
      );
    const groups = new Map<string, typeof s.equipment>();
    for (const e of s.equipment) {
      if (
        !['All', 'Equipment'].includes(this.inventoryFilter) ||
        !ITEM_DEFS[e.itemId].name
          .toLowerCase()
          .includes(this.inventorySearch.toLowerCase())
      )
        continue;
      const key = e.itemId + '|' + e.quality + '|' + e.condition;
      groups.set(key, [...(groups.get(key) ?? []), e]);
    }
    const equipmentGroups = [...groups.values()].map((group) =>
      group.sort(
        (a, b) =>
          Number(Object.values(s.equipmentSlots).includes(b.uid)) -
          Number(Object.values(s.equipmentSlots).includes(a.uid)),
      ),
    );
    const equipmentIds = equipmentGroups.flat().map((e) => e.uid);
    if (
      !this.inventorySelected ||
      (!items.includes(this.inventorySelected as Resource) &&
        !equipmentIds.includes(this.inventorySelected))
    )
      this.inventorySelected = items[0] ?? equipmentGroups[0]?.[0].uid ?? null;
    document.querySelector('#item-grid')!.innerHTML = items.length
      ? items
          .map(
            (r) =>
              '<button class="item-card" data-item="' +
              r +
              '" aria-pressed="' +
              (this.inventorySelected === r) +
              '" aria-label="' +
              esc(ITEMS[r].name) +
              ', ' +
              s.inventory[r] +
              ' carried">' +
              itemIcon(r) +
              '<span class="item-count">×' +
              s.inventory[r] +
              '</span><strong>' +
              ITEMS[r].name +
              '</strong><small>' +
              ITEMS[r].category +
              '</small></button>',
          )
          .join('')
      : '<div class="empty-state"><span aria-hidden="true">◇</span><h3>' +
        (this.inventorySearch || this.inventoryFilter !== 'All'
          ? 'No matching items'
          : 'Your satchel is waiting') +
        '</h3><p>' +
        (this.inventorySearch || this.inventoryFilter !== 'All'
          ? 'Try another category or search.'
          : 'Gather timber, stone, and plants in the world. Your supplies will appear here.') +
        '</p></div>';
    if (equipmentGroups.length) {
      if (!items.length) document.querySelector('#item-grid')!.innerHTML = '';
      document.querySelector('#item-grid')!.insertAdjacentHTML(
        'beforeend',
        equipmentGroups
          .map((group) => {
            const e =
              group.find((e) => e.uid === this.inventorySelected) ?? group[0];
            const slot = (Object.keys(s.equipmentSlots) as Slot[]).find(
              (slot) => s.equipmentSlots[slot] === e.uid,
            );
            return (
              '<button class="item-card" data-item="' +
              e.uid +
              '" aria-pressed="' +
              (this.inventorySelected === e.uid) +
              '"><strong>' +
              esc(ITEM_DEFS[e.itemId].name) +
              ' (' +
              e.quality +
              ') (' +
              group.length +
              ')</strong><small>' +
              conditionText(e.condition) +
              (slot ? ' · Equipped · ' + SLOT_LABELS[slot] : '') +
              '</small></button>'
            );
          })
          .join(''),
      );
    }
    this.text(
      'inventory-count',
      items.length +
        equipmentGroups.length +
        ' groups · ' +
        (items.reduce((n, r) => n + s.inventory[r], 0) + equipmentIds.length) +
        ' items shown',
    );
    this.renderItemDetail();
    document.querySelectorAll<HTMLButtonElement>('[data-item]').forEach((b) =>
      b.addEventListener('click', () => {
        this.inventorySelected = b.dataset.item!;
        document
          .querySelectorAll<HTMLButtonElement>('[data-item]')
          .forEach((btn) =>
            btn.setAttribute('aria-pressed', String(btn === b)),
          );
        this.renderItemDetail();
      }),
    );
    document
      .querySelectorAll<HTMLButtonElement>('[data-item]')
      .forEach((button) => {
        const gear = s.equipment.find((e) => e.uid === button.dataset.item);
        if (!gear) return;
        button.addEventListener('dblclick', () => {
          const slot = (Object.keys(s.equipmentSlots) as Slot[]).find(
            (slot) => s.equipmentSlots[slot] === gear.uid,
          );
          if (slot) this.store.act({ type: 'unequip', slot });
          else
            this.store.act({
              type: 'equip',
              uid: gear.uid,
              slot: itemDefinition(gear.itemId)!.primarySlot!,
            });
          this.inventory();
        });
      });
  }
  private renderItemDetail() {
    const s = this.store.state;
    const gear = s.equipment.find((e) => e.uid === this.inventorySelected);
    if (gear) {
      const def = itemDefinition(gear.itemId)!;
      const slots = compatibleSlots(gear.itemId);
      const equipped = (Object.keys(s.equipmentSlots) as Slot[]).find(
        (slot) => s.equipmentSlots[slot] === gear.uid,
      );
      const comparison = def.primarySlot
        ? activeEquipment(s, def.primarySlot)
        : undefined;
      const stat =
        def.damage !== undefined
          ? 'damage'
          : def.armor !== undefined
            ? 'armor'
            : undefined;
      document.querySelector('#item-detail')!.innerHTML =
        '<span class="eyebrow">' +
        esc(def.category) +
        '</span><h3>' +
        esc(def.name) +
        '</h3><dl><div><dt>Quality</dt><dd>' +
        gear.quality +
        '</dd></div><div><dt>Condition</dt><dd>' +
        conditionText(gear.condition) +
        '</dd></div><div><dt>Weight</dt><dd>' +
        def.weight +
        ' lb</dd></div><div><dt>Base value</dt><dd>' +
        def.baseValue +
        ' coin</dd></div>' +
        (stat
          ? '<div><dt>' +
            (stat === 'damage' ? 'Damage' : 'Armor') +
            '</dt><dd>' +
            effectiveStat(gear, stat) +
            '</dd></div><div><dt>Compared with ' +
            SLOT_LABELS[def.primarySlot!] +
            '</dt><dd>' +
            (effectiveStat(gear, stat) - effectiveStat(comparison, stat)) +
            '</dd></div>'
          : '') +
        '</dl><p>' +
        (equipped ? 'Equipped · ' + SLOT_LABELS[equipped] : 'In your pack') +
        '</p>' +
        slots
          .map(
            (slot) =>
              '<button class="secondary full" data-equip-slot="' +
              slot +
              '">Equip ' +
              SLOT_LABELS[slot].toLowerCase() +
              '</button>',
          )
          .join('') +
        (equipped
          ? '<button class="secondary full" data-unequip-slot="' +
            equipped +
            '">Unequip</button>'
          : '') +
        (def.maintenanceStation
          ? '<p>Repair and improve at the ' + def.maintenanceStation + '.</p>'
          : '');
      document
        .querySelectorAll<HTMLButtonElement>('[data-equip-slot]')
        .forEach((button) =>
          button.addEventListener('click', () => {
            this.store.act({
              type: 'equip',
              uid: gear.uid,
              slot: button.dataset.equipSlot as Slot,
            });
            this.inventory();
          }),
        );
      document
        .querySelector('[data-unequip-slot]')
        ?.addEventListener('click', () => {
          this.store.act({ type: 'unequip', slot: equipped! });
          this.inventory();
        });
      return;
    }
    const r = this.inventorySelected as Resource | null;
    document.querySelector('#item-detail')!.innerHTML = r
      ? '<span class="eyebrow">' +
        ITEMS[r].category +
        '</span>' +
        itemIcon(r, 'detail-art') +
        '<h3>' +
        ITEMS[r].name +
        '</h3><p class="item-lore">' +
        ITEMS[r].description +
        '</p><dl><div><dt>Carried</dt><dd>' +
        this.store.state.inventory[r] +
        '</dd></div>' +
        (TRADE_RECEIPTS[r]
          ? '<div><dt>Trader pays / 3</dt><dd>' +
            ((TRADE_RECEIPTS[r] ?? 0) +
              (this.store.state.race === 'halfling' ? 1 : 0) +
              perkBonus(s, 'bundleBonus')) +
            ' coin</dd></div>'
          : '') +
        '</dl><div class="item-use"><span class="eyebrow">USE & CRAFT</span><p>' +
        (FOODS.includes(r)
          ? ITEMS[r].use.replace(
              '15 stamina',
              `${15 + perkBonus(s, 'foodBonus')} stamina`,
            )
          : ITEMS[r].use) +
        '</p></div>' +
        (FOODS.includes(r)
          ? '<button id="eat-food" class="primary full" ' +
            (s.player.stamina >= maxStamina(s) ? 'disabled' : '') +
            '>Eat · Restore up to ' +
            (15 + perkBonus(s, 'foodBonus')) +
            ' stamina</button>' +
            (s.player.stamina >= maxStamina(s)
              ? '<p>Stamina is already full.</p>'
              : '')
          : '')
      : '<div class="empty-detail"><span class="crest" aria-hidden="true">Λ</span><h3>Travel light.<br>Return with a story.</h3><p>Select an item to inspect its uses and trade value.</p></div>';
    if (r === 'healingPotion' || r === 'manaPotion') {
      const full =
        r === 'healingPotion'
          ? s.player.hp >= maxHp(s)
          : s.player.mana >= maxMana(s);
      document
        .querySelector('#item-detail')!
        .insertAdjacentHTML(
          'beforeend',
          '<button id="drink-potion" class="primary full" ' +
            (full ? 'disabled' : '') +
            '>Drink · Restore up to 35 ' +
            (r === 'healingPotion' ? 'health' : 'mana') +
            '</button>',
        );
      document.querySelector('#drink-potion')!.addEventListener('click', () => {
        this.store.act({ type: 'drink', item: r });
        this.inventory();
      });
    }
    document.querySelector('#item-detail')!.scrollTop = 0;
    document.querySelector('#eat-food')?.addEventListener('click', () => {
      this.store.act({ type: 'eat', item: r! });
      this.inventory();
    });
  }

  storage(cottageId: string) {
    const s = this.store.state;
    if (!storageAccessible(s, cottageId)) {
      this.toast('Move closer to your own cottage to use storage.');
      return;
    }
    const panel = (direction: 'deposit' | 'withdraw') => {
      const container = direction === 'deposit' ? s : s.storage;
      const verb = direction === 'deposit' ? 'Deposit' : 'Withdraw';
      const resources = RESOURCES.filter((r) => container.inventory[r] > 0);
      const rows = resources.map(
        (r) =>
          '<form class="storage-row" data-transfer="' +
          direction +
          '" data-storage-item="' +
          r +
          '"><div><strong>' +
          esc(ITEMS[r].name) +
          '</strong><small>×' +
          container.inventory[r] +
          '</small></div><label><span class="sr-only">' +
          verb +
          ' ' +
          esc(ITEMS[r].name) +
          ' quantity</span><input type="number" name="quantity" min="1" max="' +
          container.inventory[r] +
          '" step="1" value="1" required></label><button class="secondary" type="submit">' +
          verb +
          '</button></form>',
      );
      rows.push(
        ...container.equipment.map(
          (e) =>
            '<form class="storage-row storage-gear" data-transfer="' +
            direction +
            '" data-storage-item="' +
            esc(e.uid) +
            '"><div><strong>' +
            esc(ITEM_DEFS[e.itemId].name) +
            '</strong><small>' +
            e.quality +
            ' · ' +
            conditionText(e.condition) +
            (Object.values(s.equipmentSlots).includes(e.uid)
              ? ' · Equipped (will unequip)'
              : '') +
            '</small></div><button class="secondary" type="submit">' +
            verb +
            '</button></form>',
        ),
      );
      return (
        '<section aria-label="' +
        (direction === 'deposit' ? 'Carried belongings' : 'Stored belongings') +
        '"><h3>' +
        (direction === 'deposit' ? 'Your satchel' : 'Your cottage') +
        '</h3><div class="storage-list">' +
        (rows.join('') || '<p class="muted">No items here yet.</p>') +
        '</div></section>'
      );
    };
    this.show(
      'storage',
      this.heading('FAMILY COTTAGE', 'Cottage storage') +
        '<p class="intro">Carried: ' +
        carryWeight(s).toFixed(1) +
        ' / ' +
        carryCapacity(s) +
        ' lb · Cottage storage is unlimited. Withdrawn equipment returns to your satchel.</p><div class="storage-layout">' +
        panel('deposit') +
        panel('withdraw') +
        '</div>',
      true,
    );
    document
      .querySelectorAll<HTMLFormElement>('[data-transfer]')
      .forEach((form) =>
        form.addEventListener('submit', (event) => {
          event.preventDefault();
          const input = form.querySelector<HTMLInputElement>('[name=quantity]');
          this.store.act({
            type: 'transferStorage',
            cottageId,
            direction: form.dataset.transfer as 'deposit' | 'withdraw',
            item: form.dataset.storageItem!,
            quantity: input ? Number(input.value) : 1,
          });
          this.storage(cottageId);
        }),
      );
  }

  menu() {
    this.show(
      'menu',
      this.heading('A MOMENT BY THE FIRE', 'Your journey can wait') +
        '<div class="camp-layout"><div class="camp-illustration"><div><span class="eyebrow">EMBER GLEN</span><h3>A light in the wilderness.</h3><p>The world waits for your return.</p></div></div><div class="camp-options"><p class="intro">Rest your hands, traveler.</p><button class="primary full" data-close>Return to the world <span>→</span></button><div class="save-actions"><button class="secondary" id="save-menu">Save game</button><button class="secondary" id="load-menu" ' +
        (!this.hasSave() ? 'disabled' : '') +
        '>Load game</button></div><p id="save-note" class="muted">Manual saves stay in this browser. Loading restores your last saved position.</p><h3 class="controls-title">Know your way</h3><div class="controls-grid"><span>WASD / arrows</span><strong>Move</strong><span>Space</span><strong>Jump</strong><span>LMB / RMB</span><strong>Left / right hand · hold shield to guard</strong><span>Mouse pointer</span><strong>Aim while using a hand</strong><span>Build placement</span><strong>Left-click places · right-click cancels</strong><span>E</span><strong>Interact nearby</strong><span>I / J</span><strong>Inventory / journal</strong><span>B / Esc</span><strong>Build / pause</strong></div><button class="danger-text" id="new-lineage">Begin a new game</button></div></div>',
      true,
    );
    document.querySelector('#save-menu')!.addEventListener('click', () => {
      if (this.store.save()) {
        document.querySelector<HTMLButtonElement>('#load-menu')!.disabled =
          false;
        this.text(
          'save-note',
          'Saved in this browser. Load game returns you to this moment.',
        );
      } else {
        this.text(
          'save-note',
          'Current progress was not saved to the main save. Your earlier save is unchanged. ' +
            this.feedback,
        );
      }
    });
    document
      .querySelector('#load-menu')!
      .addEventListener('click', () => this.command('load'));
    document.querySelector('#new-lineage')!.addEventListener('click', () => {
      this.show(
        'confirm',
        this.heading('A NEW BEGINNING', 'Leave this life behind?') +
          '<p>Unsaved progress will be lost. Your existing manual save stays available until you save over it.</p><div class="menu-buttons"><button class="primary" id="confirm-new">Begin a new game</button><button class="secondary" id="cancel-new">Keep playing this life</button></div>',
      );
      document
        .querySelector('#confirm-new')!
        .addEventListener('click', () => this.startScreen());
      document
        .querySelector('#cancel-new')!
        .addEventListener('click', () => this.menu());
    });
  }
  build() {
    const s = this.store.state;
    const costs = (cost: Partial<Record<Resource, number>>) =>
      Object.entries(cost)
        .map(([key, n]) => {
          const r = key as Resource;
          return (
            '<span class="cost ' +
            (s.inventory[r] >= n! ? 'affordable' : 'missing') +
            '">' +
            itemIcon(r) +
            '<span>' +
            ITEMS[r].name +
            '<b>' +
            s.inventory[r] +
            ' / ' +
            n +
            '</b></span></span>'
          );
        })
        .join('');
    this.show(
      'build',
      this.heading('WORK WITH YOUR HANDS', 'A settlement takes shape') +
        '<p class="intro"><button class="secondary" id="handcraft">Handcrafting</button> Make a club or knife before hunting for leather.</p><div class="blueprint-grid"><article class="blueprint"><span class="plan-art axe-plan" aria-hidden="true">⚒</span><span class="eyebrow">TOOLMAKING</span><h3>Stone axe</h3><p>A dependable first tool. Stronger attacks, made from the land around you.</p><div class="costs">' +
        costs({ wood: 1, stone: 2, leatherStrip: 1 }) +
        '</div><button class="primary full" id="craft-axe" ' +
        (s.inventory.wood < 1 ||
        s.inventory.stone < 2 ||
        s.inventory.leatherStrip < 1
          ? 'disabled'
          : '') +
        '>' +
        (s.inventory.wood < 1 ||
        s.inventory.stone < 2 ||
        s.inventory.leatherStrip < 1
          ? 'Gather more materials'
          : 'Craft stone axe') +
        '</button></article>' +
        (['field', 'cottage', 'forge'] as BuildingKind[])
          .map((kind) => {
            const built = s.buildings.find((b) => b.kind === kind),
              available = Object.entries(COSTS[kind]).every(
                ([r, n]) => s.inventory[r as Resource] >= n!,
              );
            return (
              '<article class="blueprint"><span class="plan-art ' +
              kind +
              '-plan" aria-hidden="true">' +
              { field: '♧', cottage: '⌂', forge: '♨' }[kind] +
              '</span><span class="eyebrow">SETTLEMENT PLAN</span><h3>' +
              title(kind) +
              '</h3><p>' +
              {
                field:
                  'Place a site, then press E nearby to work for 15 seconds. Grain grows after completion.',
                cottage:
                  'Place a site, then press E nearby to work for 90 seconds. Resume anytime; storage opens when complete.',
                forge:
                  'Your own stone hearth for the village’s established ironworking craft.',
              }[kind] +
              '</p><div class="costs">' +
              costs(COSTS[kind]) +
              '</div><button class="secondary full" data-build="' +
              kind +
              '" ' +
              (built || !available ? 'disabled' : '') +
              '>' +
              (built
                ? built.construction
                  ? `Reserved · ${Math.ceil(constructionDuration(kind) - built.construction.workSeconds)}s work left`
                  : 'Already built'
                : !available
                  ? 'Gather more materials'
                  : 'Choose building site') +
              '</button></article>'
            );
          })
          .join('') +
        '</div>',
      true,
    );
    document
      .querySelector('#handcraft')!
      .addEventListener('click', () => this.crafting('hand'));
    document.querySelector('#craft-axe')!.addEventListener('click', () => {
      this.store.act({ type: 'craft' });
      this.build();
    });
    document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach((b) =>
      b.addEventListener('click', () => {
        const kind = b.dataset.build as BuildingKind;
        this.close();
        this.scene?.beginBuild(kind);
        this.toast(
          'Click a clear site to place your ' +
            title(kind).toLowerCase() +
            '. Left-click places; right-click or Escape cancels.',
        );
      }),
    );
  }
  trade() {
    const s = this.store.state,
      locked = s.relations.trust <= 0;
    for (const r of RESOURCES)
      if (TRADE_RECEIPTS[r] && s.inventory[r] > 0) this.marketGoods.add(r);
    const sellable = RESOURCES.filter((r) => this.marketGoods.has(r));
    this.show(
      'trade',
      this.heading('TOREN · VILLAGE TRADER', 'A fair exchange') +
        '<div class="merchant-banner"><div><span class="eyebrow">THE VILLAGE MARKET</span><p>' +
        (locked
          ? '“Make things right, and we can trade again.”'
          : '“Something from the forest? Let’s see what you’ve brought.”') +
        '</p></div><span class="coin-purse">' +
        itemIcon('coin') +
        '<b>' +
        s.inventory.coin +
        '</b> coin</span></div><div class="market-layout"><section><div class="market-section-heading"><h3>Your goods <small>Sold in bundles of 3</small></h3><button id="open-equipment-market" class="secondary" title="Browse tools, leather and iron gear">Buy & sell equipment</button></div><div class="trade-list">' +
        (sellable.length
          ? sellable
              .map(
                (r) =>
                  '<button data-offer="' +
                  r +
                  '" ' +
                  (s.inventory[r] < 3 || locked ? 'disabled' : '') +
                  '>' +
                  itemIcon(r) +
                  '<span><strong>Sell 3 ' +
                  (r === 'wood' ? 'timber' : ITEMS[r].name.toLowerCase()) +
                  '</strong><small>' +
                  s.inventory[r] +
                  ' carried' +
                  (s.inventory[r] === 0
                    ? ' · Sold out'
                    : s.inventory[r] < 3
                      ? ' · Need 3 to sell'
                      : '') +
                  '</small></span><b>+' +
                  ((TRADE_RECEIPTS[r] ?? 0) +
                    (s.race === 'halfling' ? 1 : 0) +
                    perkBonus(s, 'bundleBonus')) +
                  ' coin</b></button>',
              )
              .join('')
          : '<div class="empty-state"><h3>No goods to sell</h3><p>Gather materials or bring back the spoils of a hunt.</p></div>') +
        '</div></section><aside class="market-buy"><span class="eyebrow">TOREN’S STOCK</span>' +
        itemIcon('grain', 'detail-art') +
        '<h3>A little seed, a future harvest.</h3><p>Plant grain in your own field, or share it with the village.</p><button class="primary full" data-offer="grain" ' +
        (s.inventory.coin < 3 || locked ? 'disabled' : '') +
        '>Buy 3 grain <span>3 coin</span></button>' +
        '<button class="secondary full" data-offer="healingPotion" ' +
        (s.inventory.coin < 15 || locked ? 'disabled' : '') +
        '>Healing potion · 15 coin</button>' +
        '<button class="secondary full" data-offer="manaPotion" ' +
        (s.inventory.coin < 18 || locked ? 'disabled' : '') +
        '>Mana potion · 18 coin</button><div class="relationship-tags"><span>Trust <b>' +
        s.relations.trust +
        '</b></span><span>Affection <b>' +
        s.relations.affection +
        '</b></span></div><button class="secondary full" data-offer="donate" ' +
        (s.inventory.grain < 3 || locked ? 'disabled' : '') +
        '>Share 3 grain</button><button class="text-button full" data-offer="restitution" ' +
        (s.inventory.coin < 5 ? 'disabled' : '') +
        '>Rebuild trading trust · 5 coin</button></aside></div>',
      true,
    );
    document
      .querySelector('#open-equipment-market')!
      .addEventListener('click', () => this.equipmentMarket());
    document.querySelectorAll<HTMLButtonElement>('[data-offer]').forEach((b) =>
      b.addEventListener('click', () => {
        const offer = b.dataset.offer as TradeOffer;
        if (offer !== 'donate' && offer !== 'restitution') {
          this.quantityTrade(offer);
          return;
        }
        this.store.act({
          type: 'trade',
          offer,
        });
        this.trade();
      }),
    );
  }
  private quantityTrade(offer: TradeOffer) {
    const quoted = resourceOffer(this.store.state, offer);
    if (!quoted || quoted.reason) {
      this.toast(quoted?.reason ?? 'That offer is not available.');
      return;
    }
    const selectors = ['.book-content', '.trade-list', '.market-buy'];
    const scroll = selectors.map(
      (selector) => document.querySelector(selector)?.scrollTop ?? 0,
    );
    const previousOffers = [
      ...document.querySelectorAll<HTMLButtonElement>('[data-offer]'),
    ].map((button) => button.dataset.offer!);
    const previousIndex = previousOffers.indexOf(offer);
    const back = () => {
      this.trade();
      const order = [
        offer,
        ...previousOffers.slice(previousIndex + 1),
        ...previousOffers.slice(0, previousIndex).reverse(),
      ];
      const focus =
        order
          .map((id) =>
            document.querySelector<HTMLButtonElement>(
              `[data-offer="${id}"]:not(:disabled)`,
            ),
          )
          .find(Boolean) ??
        document.querySelector<HTMLButtonElement>('#open-equipment-market');
      focus?.focus({ preventScroll: true });
      selectors.forEach((selector, index) => {
        const el = document.querySelector(selector);
        if (el) el.scrollTop = scroll[index];
      });
    };
    const buy = quoted.direction === 'buy',
      verb = buy ? 'Buy' : 'Sell';
    const name = ITEMS[quoted.resource].name;
    this.show(
      'trade',
      `${this.heading('TOREN · VILLAGE TRADER', `${verb} ${esc(name.toLowerCase())}`)}
      <div class="quantity-trade"><div class="quantity-item">${itemIcon(quoted.resource, 'detail-art')}<div><h3>${esc(name)}</h3><p>${quoted.size === 3 ? 'Bundles of 3' : 'One potion per unit'} · ${quoted.price} coin ${quoted.size === 3 ? 'per bundle' : 'each'}</p><p>${this.store.state.inventory[quoted.resource]} carried · ${this.store.state.inventory.coin} coin in your purse</p></div></div>
      <form id="quantity-form" novalidate><label for="trade-quantity">${quoted.size === 3 ? 'Bundles of 3' : 'Potions'}</label><div class="quantity-controls"><input id="trade-quantity" type="number" inputmode="numeric" min="1" max="${quoted.maximum}" step="1" value="${buy ? 1 : quoted.maximum}" aria-describedby="trade-limit trade-error"><button type="button" id="trade-max" class="secondary">Use maximum</button></div><p id="trade-limit" class="mechanics-note">Choose 1–${quoted.maximum}. ${buy ? 'Limited by your coin and carrying count.' : 'Only complete bundles can be sold.'}</p>
      <p id="trade-total" class="transaction-quote" aria-live="polite"></p><p id="trade-balance"></p><p id="trade-error" class="mechanics-warning" role="status"></p>
      <div class="menu-buttons"><button id="confirm-trade" type="submit" class="primary">Confirm ${buy ? 'purchase' : 'sale'}</button><button id="cancel-trade" type="button" class="secondary">Back to supplies</button></div></form></div>`,
      true,
    );
    this.dismissDraft = back;
    document.querySelector('.book-resume')!.innerHTML =
      'Back to supplies <kbd>ESC</kbd>';
    const input = document.querySelector<HTMLInputElement>('#trade-quantity')!;
    const confirm =
      document.querySelector<HTMLButtonElement>('#confirm-trade')!;
    let committed = false;
    const update = () => {
      const current = resourceOffer(this.store.state, offer);
      const quantity = input.valueAsNumber;
      const maximum = current?.maximum ?? 0;
      input.max = String(maximum);
      const error =
        current?.reason ||
        (current?.price !== quoted.price
          ? 'This price changed. Return to supplies for a fresh quote.'
          : !Number.isSafeInteger(quantity) ||
              quantity < 1 ||
              quantity > maximum
            ? `Choose a whole quantity from 1 to ${maximum}.`
            : '');
      input.setAttribute('aria-invalid', String(!!error));
      document.querySelector('#trade-error')!.textContent = error;
      confirm.disabled = committed || !!error;
      document.querySelector('#trade-limit')!.textContent =
        `Choose 1–${maximum}. ${buy ? 'Limited by your coin and carrying count.' : 'Only complete bundles can be sold.'}`;
      document.querySelector('#trade-total')!.textContent = error
        ? 'Choose a valid quantity to see the total.'
        : `${verb} ${quantity * quoted.size} ${name.toLowerCase()} · ${buy ? 'pay' : 'receive'} ${quantity * quoted.price} coin`;
      document.querySelector('#trade-balance')!.textContent = error
        ? ''
        : `Purse after trade: ${this.store.state.inventory.coin + (buy ? -1 : 1) * quantity * quoted.price} coin. Carried after trade: ${this.store.state.inventory[quoted.resource] + (buy ? 1 : -1) * quantity * quoted.size}.`;
      return !error;
    };
    input.addEventListener('input', update);
    document.querySelector('#trade-max')!.addEventListener('click', () => {
      input.value = String(
        resourceOffer(this.store.state, offer)?.maximum ?? 0,
      );
      update();
      input.focus();
    });
    document.querySelector('#cancel-trade')!.addEventListener('click', back);
    document
      .querySelector('#quantity-form')!
      .addEventListener('submit', (event) => {
        event.preventDefault();
        if (committed || !update()) return;
        committed = true;
        confirm.disabled = true;
        const result = this.store.act({
          type: 'trade',
          offer,
          quantity: input.valueAsNumber,
        });
        if (result.ok) back();
        else {
          committed = false;
          update();
          document.querySelector('#trade-error')!.textContent = result.message;
        }
      });
    update();
    input.focus({ preventScroll: true });
    input.select();
  }
  private equipmentPreview(item: EquipmentInstance) {
    const s = this.store.state,
      def = itemDefinition(item.itemId)!;
    const values: [string, string | number][] = [];
    if (def.damage !== undefined) {
      const profile = attackProfile(
        {
          ...s,
          rightHand: 'axe',
          equipment: [item],
          equipmentSlots: { rightHand: item.uid },
        },
        'rightHand',
      );
      values.push(
        ['Base damage', def.damage],
        ['Piece damage', effectiveStat(item, 'damage')],
        ['Your attack', `${profile.damage} damage`],
        ['Stamina cost', profile.cost],
        ['Recovery', `${profile.cooldown.toFixed(2)}s`],
        ['Reach', `${profile.range} tiles`],
      );
    }
    if (def.armor !== undefined)
      values.push(
        ['Base armor', def.armor],
        ['Piece armor', effectiveStat(item, 'armor')],
      );
    if (def.primarySlot) values.push(['Slot', SLOT_LABELS[def.primarySlot]]);
    const current = s.equipment.find(
      (piece) =>
        piece.uid ===
        (def.primarySlot ? s.equipmentSlots[def.primarySlot] : undefined),
    );
    if (current && current.uid !== item.uid) {
      const stat = def.damage !== undefined ? 'damage' : 'armor';
      const difference =
        effectiveStat(item, stat) - effectiveStat(current, stat);
      values.push(
        [
          `Assigned ${def.primarySlot ? SLOT_LABELS[def.primarySlot].toLowerCase() : 'piece'}`,
          ITEM_DEFS[current.itemId].name,
        ],
        [`Piece ${stat} change`, `${difference > 0 ? '+' : ''}${difference}`],
      );
    }
    return `<dl class="equipment-preview" aria-label="Equipment combat stats">${values.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
  }
  private equipmentMarket() {
    const s = this.store.state;
    for (const piece of s.equipment)
      this.marketPieces.set(piece.uid, { ...piece });
    const unavailable =
      s.dead || s.journey.summary || s.journey.location !== 'home'
        ? 'Return home during your current life to trade.'
        : distance(s.player, trader) >= 1.7
          ? 'Move closer to Toren to trade equipment.'
          : s.relations.trust <= 0
            ? 'Rebuild trading trust at the supplies counter.'
            : '';
    const offers =
      this.marketMode === 'buy'
        ? EQUIPMENT_STOCK.map((itemId) => ({
            key: itemId,
            itemId,
            quality: 'Basic' as const,
            condition: 100,
            price: equipmentBuyPrice(s, itemId),
            equipped: '',
            sold: false,
            action: {
              type: 'buyEquipment',
              itemId,
              quantity: 1,
            } as EquipmentTradeAction,
          }))
        : [...this.marketPieces.values()].map((item) => ({
            key: item.uid,
            itemId: item.itemId,
            quality: item.quality,
            condition: item.condition,
            price: equipmentSalePrice(s, item),
            sold: !s.equipment.some((piece) => piece.uid === item.uid),
            equipped: (Object.keys(s.equipmentSlots) as Slot[])
              .filter((slot) => s.equipmentSlots[slot] === item.uid)
              .map((slot) => SLOT_LABELS[slot])
              .join(', '),
            action: {
              type: 'sellEquipment',
              uid: item.uid,
              quantity: 1,
            } as EquipmentTradeAction,
          }));
    const filtered = offers.filter((offer) =>
      `${ITEM_DEFS[offer.itemId].name} ${offer.quality} ${offer.key}`
        .toLowerCase()
        .includes(this.marketSearch.toLowerCase().trim()),
    );
    const pages = Math.max(1, Math.ceil(filtered.length / 30));
    this.marketPage = Math.min(this.marketPage, pages - 1);
    const shown = filtered.slice(
      this.marketPage * 30,
      (this.marketPage + 1) * 30,
    );
    this.show(
      'equipment-market',
      `<header class="page-heading"><h2 id="dialog-title">Toren’s equipment</h2></header>
      <div class="market-navigation"><button id="back-to-supplies" class="secondary">Supplies & resource bundles</button><span class="coin-purse">${itemIcon('coin')}<b>${s.inventory.coin}</b> coin</span></div>
      <div class="category-tabs" role="group" aria-label="Equipment trading"><button id="market-mode-buy" aria-pressed="${this.marketMode === 'buy'}">Buy equipment</button><button id="market-mode-sell" aria-pressed="${this.marketMode === 'sell'}">Sell carried equipment</button></div>
      <p class="mechanics-note">${this.marketMode === 'buy' ? 'Every purchase is one Basic piece at 100% condition. Your exact price is shown before confirmation.' : 'Sell one specific piece at a time. Quality and condition affect the quote. Equipped pieces are unequipped when sold; stored gear must be withdrawn first.'} Piece stats include quality and condition; your attack includes character bonuses.</p>
      ${unavailable ? `<p class="mechanics-warning" role="status">${esc(unavailable)}</p>` : ''}
      <label class="search-box"><input id="equipment-search" type="search" aria-label="Search equipment market" placeholder="Search equipment or piece number…" value="${esc(this.marketSearch)}"></label>
      <div class="equipment-offers">${
        shown.length
          ? shown
              .map((offer) => {
                const def = itemDefinition(offer.itemId)!;
                const reason =
                  (offer.sold
                    ? 'Sold · This piece has left your satchel.'
                    : '') ||
                  unavailable ||
                  (this.marketMode === 'buy' && s.inventory.coin < offer.price
                    ? `Need ${offer.price - s.inventory.coin} more coin.`
                    : '');
                return `<article class="equipment-offer"><div><h3>${esc(def.name)}</h3><p>${esc(offer.quality)} · ${conditionText(offer.condition)} condition · ${def.weight} lb${this.marketMode === 'sell' ? ` · Piece ${esc(offer.key.replace('equipment-', ''))}` : ''}</p>${this.equipmentPreview({ uid: offer.key, itemId: offer.itemId, quality: offer.quality, condition: offer.condition })}${offer.equipped ? `<p>Equipped · ${esc(offer.equipped)}</p>` : ''}${reason ? `<p id="offer-note-${offer.key}" class="mechanics-note">${esc(reason)}</p>` : ''}</div><button id="market-offer-${offer.key}" data-equipment-offer="${offer.key}" ${reason ? `disabled aria-describedby="offer-note-${offer.key}"` : ''}>${this.marketMode === 'buy' ? 'Buy' : 'Sell'} ${esc(def.name)}<strong>${offer.price} coin</strong></button></article>`;
              })
              .join('')
          : `<div class="empty-state"><h3>${this.marketSearch ? 'No matching equipment' : 'No carried equipment to sell'}</h3><p>${this.marketSearch ? 'Try another name, quality or piece number.' : 'Purchased or crafted equipment appears here. Withdraw stored pieces at your cottage to sell them.'}</p></div>`
      }</div>
      <div class="market-navigation"><button id="equipment-previous" ${this.marketPage === 0 ? 'disabled' : ''}>Previous</button><span>${filtered.length} pieces · Page ${this.marketPage + 1} of ${pages}</span><button id="equipment-next" ${this.marketPage + 1 >= pages ? 'disabled' : ''}>Next</button></div>`,
      true,
    );
    document
      .querySelector('#back-to-supplies')!
      .addEventListener('click', () => this.trade());
    for (const mode of ['buy', 'sell'] as const)
      document
        .querySelector(`#market-mode-${mode}`)!
        .addEventListener('click', () => {
          this.marketMode = mode;
          this.marketPage = 0;
          this.equipmentMarket();
        });
    document
      .querySelector('#equipment-search')!
      .addEventListener('input', (event) => {
        const input = event.target as HTMLInputElement,
          position = input.selectionStart;
        this.marketSearch = input.value;
        this.marketPage = 0;
        this.equipmentMarket();
        document
          .querySelector<HTMLInputElement>('#equipment-search')!
          .setSelectionRange(position, position);
      });
    for (const [id, delta] of [
      ['equipment-previous', -1],
      ['equipment-next', 1],
    ] as const)
      document.querySelector(`#${id}`)!.addEventListener('click', () => {
        this.marketPage += delta;
        this.equipmentMarket();
      });
    document
      .querySelectorAll<HTMLButtonElement>('[data-equipment-offer]')
      .forEach((button) =>
        button.addEventListener('click', () => {
          const offer = shown.find(
            (entry) => entry.key === button.dataset.equipmentOffer,
          );
          if (offer) this.confirmEquipment(offer.action, button.id);
        }),
      );
  }
  private confirmEquipment(action: EquipmentTradeAction, returnId: string) {
    const s = this.store.state;
    const previousOffers = [
      ...document.querySelectorAll<HTMLButtonElement>('[data-equipment-offer]'),
    ].map((button) => button.id);
    const previousIndex = previousOffers.indexOf(returnId);
    const previousScroll = {
      page: document.querySelector('.book-content')?.scrollTop ?? 0,
      offers: document.querySelector('.equipment-offers')?.scrollTop ?? 0,
    };
    const bought = action.type === 'buyEquipment';
    const item =
      action.type === 'buyEquipment'
        ? {
            uid: '',
            itemId: action.itemId,
            quality: 'Basic' as const,
            condition: 100,
          }
        : s.equipment.find((piece) => piece.uid === action.uid);
    if (!item) {
      this.equipmentMarket();
      this.toast('That piece is no longer in your satchel.');
      return;
    }
    const price = bought
      ? equipmentBuyPrice(s, item.itemId)
      : equipmentSalePrice(s, item);
    const equipped = Object.values(s.equipmentSlots).includes(item.uid);
    const back = () => {
      this.equipmentMarket();
      const candidates = [
        returnId,
        ...previousOffers.slice(previousIndex + 1),
        ...previousOffers.slice(0, previousIndex).reverse(),
      ];
      const remaining = [
        ...document.querySelectorAll<HTMLButtonElement>(
          '[data-equipment-offer]:not(:disabled)',
        ),
      ];
      const focus =
        candidates
          .map((id) => document.getElementById(id))
          .find(
            (element) =>
              element instanceof HTMLButtonElement && !element.disabled,
          ) ??
        remaining[Math.min(Math.max(previousIndex, 0), remaining.length - 1)] ??
        document.querySelector<HTMLInputElement>('#equipment-search');
      focus?.focus({ preventScroll: true });
      document.querySelector('.book-content')!.scrollTop = previousScroll.page;
      document.querySelector('.equipment-offers')!.scrollTop =
        previousScroll.offers;
    };
    this.show(
      'equipment-market',
      `<header class="page-heading"><h2 id="dialog-title">${bought ? 'Buy' : 'Sell'} ${esc(ITEM_DEFS[item.itemId].name)}?</h2></header>
      <p>${esc(item.quality)} · ${conditionText(item.condition)} condition${!bought ? ` · Piece ${esc(item.uid.replace('equipment-', ''))}` : ''}</p>
      ${this.equipmentPreview(item)}<p class="mechanics-note">Piece stats include quality and condition; your attack includes character bonuses.</p>
      <p class="transaction-quote">${bought ? 'Pay' : 'Receive'} <strong>${price} coin</strong> for one piece.</p>
      <p>Your purse: ${s.inventory.coin} → ${s.inventory.coin + (bought ? -price : price)} coin.</p>
      ${equipped ? '<p class="mechanics-warning">This piece is equipped. Selling it also removes it from its slot.</p>' : ''}
      ${!bought ? '<p class="mechanics-note">Toren’s stock offers fresh Basic gear; this specific piece cannot be bought back.</p>' : ''}
      <div class="menu-buttons"><button id="confirm-equipment" class="primary">Confirm ${bought ? 'purchase' : 'sale'} · ${price} coin</button><button id="cancel-equipment" class="secondary">Back to equipment</button></div>`,
      true,
    );
    this.dismissDraft = back;
    document.querySelector('.book-resume')!.innerHTML =
      'Back to equipment <kbd>ESC</kbd>';
    document
      .querySelector('#cancel-equipment')!
      .addEventListener('click', back);
    document
      .querySelector<HTMLButtonElement>('#confirm-equipment')!
      .addEventListener('click', (event) => {
        (event.currentTarget as HTMLButtonElement).disabled = true;
        this.store.act(action);
        back();
      });
  }
  mastery(skill: MasterySkill = 'combat') {
    const s = this.store.state;
    const status = masteryReadiness(s).skills[skill];
    const clone = () => ({
      mastery: { selected: [...s.mastery.selected] },
      skills: s.skills,
      dead: s.dead,
      journey: s.journey,
      player: s.player,
    });
    const safetyFailure = masterySafetyFailure(s);
    const resetPreview = respecMastery(clone());
    const reset =
      resetPreview.ok && safetyFailure
        ? { ok: false, message: safetyFailure }
        : resetPreview;
    const skills = [...new Set(PERKS.map((perk) => perk.skill))];
    const next = [20, 60].find((xp) => s.skills[skill] < xp);
    this.show(
      'mastery',
      `<header class="page-heading"><h2 id="dialog-title">Mastery choices</h2></header>
      <div class="category-tabs mastery-tabs" role="group" aria-label="Mastery skill">${skills.map((key) => `<button id="mastery-tab-${key}" data-mastery-skill="${key}" aria-pressed="${skill === key}">${key[0].toUpperCase() + key.slice(1)}</button>`).join('')}</div>
      <div class="mastery-summary"><h3>${skill[0].toUpperCase() + skill.slice(1)} · ${s.skills[skill]} XP</h3><p>${next ? `${next - s.skills[skill]} XP to the ${next}-XP tier.` : 'Both practice milestones reached.'} Choose one perk at each tier. XP is retained, never spent.</p></div>
      ${status.earned ? `<p class="perk-readiness" id="mastery-readiness">${esc(this.perkReadinessText(status))}</p>` : ''}
      ${[20, 60]
        .map(
          (tier) =>
            `<fieldset class="perk-tier"><legend>${tier} skill XP${tier === 60 && !PERKS.some((perk) => perk.skill === skill && perk.threshold === 20 && s.mastery.selected.includes(perk.id)) ? ' · Choose a first-tier perk first' : ''}</legend>${PERKS.filter(
              (perk) => perk.skill === skill && perk.threshold === tier,
            )
              .map((perk) => {
                const selected = s.mastery.selected.includes(perk.id);
                const preview = choosePerk(clone(), perk.id);
                const eligibility =
                  preview.ok && safetyFailure
                    ? { ok: false, message: safetyFailure }
                    : preview;
                return `<article id="perk-row-${perk.id}" class="perk-choice" tabindex="-1" data-selected="${selected}"><div><h3>${esc(perk.name)}</h3><p>${esc(perk.description)}</p><small id="perk-reason-${perk.id}">${selected ? 'Selected · benefit active' : eligibility.ok ? 'Available to select' : esc(eligibility.message)}</small></div><button id="perk-${perk.id}" data-perk="${perk.id}" aria-describedby="perk-reason-${perk.id}" aria-pressed="${selected}" ${selected || !eligibility.ok ? 'disabled' : ''}>${selected ? 'Selected' : 'Select ' + esc(perk.name)}</button></article>`;
              })
              .join('')}</fieldset>`,
        )
        .join('')}
      <section class="respec-row"><div><h3>Begin a different path</h3><p>Reset every selection for free at the legacy stone. XP and learned spells stay with you. Reselecting a perk does not refill vitals.</p><small id="respec-reason">${reset.ok ? 'The legacy stone is within reach.' : esc(reset.message)}</small></div><button id="respec-mastery" class="secondary" aria-describedby="respec-reason" ${reset.ok ? '' : 'disabled'}>Reset all perks · Free</button></section>
      <div class="market-navigation"><button id="mastery-journal" class="secondary">Back to journal</button><button id="mastery-magic" class="secondary">Choose hand spells</button></div>`,
      true,
    );
    document
      .querySelectorAll<HTMLButtonElement>('[data-mastery-skill]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          this.mastery(button.dataset.masterySkill as MasterySkill),
        ),
      );
    document
      .querySelectorAll<HTMLButtonElement>('[data-perk]')
      .forEach((button) =>
        button.addEventListener('click', () => {
          const perk = PERKS.find((entry) => entry.id === button.dataset.perk)!;
          this.store.act({ type: 'choosePerk', id: perk.id });
          this.mastery(skill);
          document
            .getElementById(`perk-row-${perk.id}`)
            ?.focus({ preventScroll: true });
        }),
      );
    document.querySelector('#respec-mastery')!.addEventListener('click', () => {
      this.store.act({ type: 'respecMastery' });
      this.mastery(skill);
    });
    document
      .querySelector('#mastery-journal')!
      .addEventListener('click', () => this.legacy());
    document
      .querySelector('#mastery-magic')!
      .addEventListener('click', () => this.magic());
  }
  magic() {
    const s = this.store.state;
    this.show(
      'magic',
      `<header class="page-heading"><h2 id="dialog-title">Magic in your hands</h2></header>
      <p class="mechanics-note">${s.skills.magic} magic XP. Land offensive spells or let Ward prevent a hostile hit to gain practice. Mana recovers at ${VITAL_RECOVERY.mana} per second when you are not guarding or recovering from an attack. Readying a spell keeps your physical gear assigned; the hand buttons switch back to it. Switching never resets attack recovery.</p>
      <div class="spell-readiness">${(['leftHand', 'rightHand'] as const).map((hand) => `<p><strong>${SLOT_LABELS[hand]}</strong> ${s[hand] === 'ember' ? esc(SPELLS[selectedSpell(s, hand)].name) + ' ready' : esc(itemDefinition(activeEquipment(s, hand)?.itemId ?? '')?.name ?? 'Unarmed') + ' ready'} · ${esc(SPELLS[selectedSpell(s, hand)].name)} assigned</p>`).join('')}</div>
      <div class="spell-list">${Object.values(SPELLS)
        .map((spell) => {
          const attack = attackProfile(
            {
              ...s,
              leftHand: 'ember',
              spellAssignments: { ...s.spellAssignments, leftHand: spell.id },
            },
            'leftHand',
          );
          const unlocked = s.skills.magic >= spell.requiredXp;
          const effect =
            spell.id === 'ward'
              ? `The next hostile hit within ${spell.duration + perkBonus(s, 'wardDuration')} active seconds deals 40% less damage. Consumed on that hit; cannot be stacked.`
              : spell.id === 'rime'
                ? `${attack.damage} damage; slows the target's approach and return movement by 50% for ${spell.duration + perkBonus(s, 'rimeDuration')} active seconds. Cast from a distance before the enemy commits to its attack. Charges and warnings keep their timing.`
                : `${attack.damage} direct damage. Aim at a hostile target with a clear path.`;
          return `<article class="spell-choice"><div><h3>${spell.name}</h3><p>${effect}</p><p>${attack.cost} mana · ${attack.cooldown.toFixed(2)}s recovery${attack.range ? ` · ${attack.range} tiles reach` : ' · Self'}</p><small>${unlocked ? 'Learned' : `${spell.requiredXp} magic XP required · ${spell.requiredXp - s.skills.magic} to go`}</small></div><div class="spell-hand-actions">${(
            ['leftHand', 'rightHand'] as const
          )
            .map((hand) => {
              const active =
                s[hand] === 'ember' && selectedSpell(s, hand) === spell.id;
              return `<button id="spell-${hand}-${spell.id}" data-spell="${spell.id}" data-spell-hand="${hand}" aria-pressed="${active}" ${!unlocked || active || s.dead || s.journey.summary ? 'disabled' : ''}>${active ? 'Ready' : 'Ready ' + spell.name} · ${SLOT_LABELS[hand].toLowerCase()}</button>`;
            })
            .join('')}</div></article>`;
        })
        .join(
          '',
        )}</div><div class="market-navigation"><button id="magic-journal" class="secondary">Back to journal</button><button id="magic-mastery" class="secondary">Magic mastery choices</button></div>`,
      true,
    );
    document
      .querySelectorAll<HTMLButtonElement>('[data-spell]')
      .forEach((button) =>
        button.addEventListener('click', () => {
          this.store.act({
            type: 'selectSpell',
            hand: button.dataset.spellHand as 'leftHand' | 'rightHand',
            spell: button.dataset.spell as SpellId,
          });
          this.magic();
        }),
      );
    document
      .querySelector('#magic-journal')!
      .addEventListener('click', () => this.legacy());
    document
      .querySelector('#magic-mastery')!
      .addEventListener('click', () => this.mastery('magic'));
  }
  crafting(station: string) {
    const s = this.store.state;
    const names: Record<string, string> = {
      hand: 'Handcrafting',
      forge: 'Forge & anvil',
      smelter: 'Smelter',
      tanningRack: 'Tanning rack',
      workbench: 'Workbench',
      grindstone: 'Grindstone',
    };
    const maintenance = station === 'workbench' || station === 'grindstone';
    const recipes = RECIPES.filter(
      (r) => r.station === station && recipeAvailable(r),
    );
    const gear = s.equipment.filter(
      (e) => itemDefinition(e.itemId)?.maintenanceStation === station,
    );
    const material = (id: Resource, count: number) =>
      '<div class="recipe-material">' +
      itemIcon(id) +
      '<strong>' +
      count +
      ' ' +
      esc(ITEMS[id].name.toLowerCase()) +
      '</strong><small>' +
      s.inventory[id] +
      ' carried</small></div>';
    const content = maintenance
      ? gear
          .map((e) => {
            const def = itemDefinition(e.itemId)!,
              qi = QUALITY.indexOf(e.quality);
            const repair = maintenanceFailure(s, e, 'repair'),
              improve = maintenanceFailure(s, e, 'improve');
            return (
              '<article class="recipe maintenance-recipe"><div><strong>' +
              esc(def.name) +
              ' (' +
              e.quality +
              ')</strong><p>Condition ' +
              conditionText(e.condition) +
              '</p><small>Crafting ' +
              s.skills.crafting +
              ' XP</small></div><div><p>Repair: 1 ' +
              esc(ITEMS[def.maintenanceMaterial!].name.toLowerCase()) +
              '</p><button class="primary" data-maintain="repair" data-uid="' +
              e.uid +
              '" ' +
              (repair ? 'disabled' : '') +
              '>' +
              (repair ?? 'Repair') +
              '</button></div><div><p>' +
              (qi < 6
                ? 'Improve to ' +
                  QUALITY[qi + 1] +
                  ': ' +
                  (qi + 1) +
                  ' ' +
                  esc(ITEMS[def.maintenanceMaterial!].name.toLowerCase()) +
                  ' · ' +
                  20 * (qi + 1) +
                  ' crafting XP'
                : 'Legendary') +
              '</p><button class="secondary" data-maintain="improve" data-uid="' +
              e.uid +
              '" ' +
              (improve ? 'disabled' : '') +
              '>' +
              (improve ?? 'Improve') +
              '</button></div></article>'
            );
          })
          .join('')
      : recipes
          .map((r) => {
            const def = itemDefinition(r.outputItemId)!,
              reason = recipeFailure(s, r);
            const count = def.stackable
              ? s.inventory[r.outputItemId as Resource]
              : s.equipment.filter((e) => e.itemId === r.outputItemId).length;
            return (
              '<article class="recipe"><div>' +
              r.ingredients
                .map((i) => material(i.itemId, i.quantity))
                .join('') +
              '</div><span class="recipe-arrow" aria-hidden="true">→</span><div class="recipe-material recipe-output' +
              (def.stackable ? ' with-icon' : '') +
              '">' +
              (def.stackable ? itemIcon(r.outputItemId as Resource) : '') +
              '<div><strong>' +
              r.outputQty +
              ' ' +
              esc(def.name.toLowerCase()) +
              '</strong><small>' +
              count +
              ' carried' +
              (def.stackable ? '' : ' · Basic · 100% condition') +
              '</small></div></div><button class="primary" data-recipe="' +
              r.id +
              '" ' +
              (['tanningRack', 'smelter'].includes(station)
                ? 'data-process="' + r.id + '" '
                : '') +
              (reason ? 'disabled' : '') +
              '>' +
              (reason ?? 'Create ' + esc(def.name.toLowerCase())) +
              '</button></article>'
            );
          })
          .join('');
    this.show(
      'crafting',
      this.heading('THE VILLAGE WORKSHOP', names[station] ?? 'Crafting') +
        '<div class="workshop-intro" data-station="' +
        esc(station) +
        '"><div><p>' +
        (maintenance
          ? 'Maintain the same piece of equipment. Repair and improvement each grant 2 crafting XP.'
          : 'Each recipe shows its complete inputs and output. Creation grants 5 crafting XP; tanning and smelting grant none.') +
        '</p><span class="eyebrow">' +
        (maintenance
          ? 'CRAFTING ' + s.skills.crafting + ' XP'
          : 'NO CREATION SKILL REQUIREMENT · INSTANT PROCESSING') +
        '</span></div></div><div class="recipe-list" aria-label="' +
        (maintenance ? 'Equipment maintenance' : 'Available crafting recipes') +
        '">' +
        (content || '<p>No eligible equipment.</p>') +
        '</div>',
      true,
    );
    const refresh = (selector: string) => {
      const list = document.querySelector('.recipe-list'),
        scroll = list?.scrollTop ?? 0;
      this.crafting(station);
      const next = document.querySelector('.recipe-list');
      if (next) next.scrollTop = scroll;
      const button = document.querySelector<HTMLButtonElement>(selector);
      if (button && !button.disabled) button.focus({ preventScroll: true });
    };
    document.querySelectorAll<HTMLButtonElement>('[data-recipe]').forEach((b) =>
      b.addEventListener('click', () => {
        this.store.act({ type: 'craftRecipe', recipeId: b.dataset.recipe! });
        refresh('[data-recipe="' + b.dataset.recipe + '"]');
      }),
    );
    document
      .querySelectorAll<HTMLButtonElement>('[data-maintain]')
      .forEach((b) =>
        b.addEventListener('click', () => {
          this.store.act({
            type: 'maintain',
            uid: b.dataset.uid!,
            operation: b.dataset.maintain as 'repair' | 'improve',
          });
          refresh(
            '[data-maintain="' +
              b.dataset.maintain +
              '"][data-uid="' +
              b.dataset.uid +
              '"]',
          );
        }),
      );
  }
  camp() {
    const s = this.store.state;
    this.show(
      'camp',
      this.heading('BESIDE THE HEARTH', 'Let the seasons turn') +
        '<div class="rest-layout"><div class="camp-illustration rest-art"><div><span class="eyebrow">A QUIET SEASON</span><h3>The fire burns low.</h3><p>Set down your burden. Tomorrow will come.</p></div></div><div class="rest-options"><h3>A well-earned rest</h3><p>Sleep safely until tomorrow to restore health, mana, and stamina.</p><dl class="rest-summary"><div><dt>Health now</dt><dd>' +
        Math.ceil(s.player.hp) +
        ' / ' +
        maxHp(s) +
        '</dd></div></dl><div class="menu-buttons"><button class="primary" data-rest="day">Sleep one day</button></div><p class="muted">Save before resting if you want to return to this moment.</p></div></div>',
    );
    document.querySelectorAll<HTMLButtonElement>('[data-rest]').forEach((b) =>
      b.addEventListener('click', () => {
        const result = this.store.act({ type: 'sleep' });
        if (!result.ok) {
          document.querySelector('[data-rest-feedback]')?.remove();
          const feedback = document.createElement('p');
          feedback.dataset.restFeedback = '';
          feedback.setAttribute('role', 'status');
          feedback.textContent = result.message;
          document.querySelector('.rest-options')?.append(feedback);
          return;
        }
        if (!this.store.state.dead) {
          this.close();
          this.syncGame();
        }
      }),
    );
  }
  legacy() {
    const s = this.store.state;
    const perks = masteryReadiness(s);
    const descriptions: Record<string, [string, string, Resource]> = {
      gathering: [
        'Gathering',
        'Gather timber, stone, berries, herbs, and ore.',
        'herbs',
      ],
      combat: [
        'Combat',
        'Overcome the wild boar and defend the roads.',
        'hide',
      ],
      magic: [
        'Magic',
        'Land offensive spells or prevent hostile damage with Ward.',
        'copper',
      ],
      trade: [
        'Trading',
        'Buy, sell, and share with the village trader.',
        'coin',
      ],
      crafting: [
        'Crafting',
        'Create equipment, repair it, and improve its quality.',
        'leatherSheet',
      ],
      building: [
        'Building',
        'Build, harvest fields and repair family structures.',
        'wood',
      ],
    };
    this.show(
      'legacy',
      this.heading('LEARNED THROUGH LIVING', 'Your field journal') +
        '<div class="journal-layout"><aside class="journal-character"><div class="character-preview large-preview" aria-hidden="true"></div><span class="eyebrow">' +
        esc(RACES[s.race].label) +
        ' · ' +
        esc(RACES[s.race].trait) +
        '</span><h3>' +
        esc(s.name) +
        '</h3><div class="journal-level">Level <b>' +
        level(s) +
        '</b></div><p>' +
        s.xp +
        ' total experience</p><div class="meter xp"><i style="width:' +
        ((s.xp % 30) / 30) * 100 +
        '%"></i></div><small>' +
        (30 - (s.xp % 30)) +
        ' XP to level ' +
        (level(s) + 1) +
        '</small><p class="journal-note">Level growth: +' +
        levelVitalGrowth(s.xp).hp +
        ' maximum HP, +' +
        levelVitalGrowth(s.xp).mana +
        ' maximum mana and +' +
        levelVitalGrowth(s.xp).stamina +
        ' maximum stamina. Growth caps at level 21; levels continue.</p><p>Maximum vitals with your current choices: ' +
        maxHp(s) +
        ' HP · ' +
        maxMana(s) +
        ' mana · ' +
        maxStamina(s) +
        ' stamina.</p><button id="journal-magic" class="secondary full">Choose hand spells</button></aside><section class="journal-skills"><div class="section-title"><h3>The paths you practice</h3><span>SKILL EXPERIENCE</span></div><div class="skill-list">' +
        Object.entries(s.skills)
          .map(([key, xp]) => {
            const status = perks.skills[key as MasterySkill];
            const label = status.ready ? 'Choose perk' : 'View perks';
            return (
              '<article class="skill-card" data-skill="' +
              key +
              '">' +
              itemIcon(descriptions[key][2]) +
              '<div><h4>' +
              descriptions[key][0] +
              '</h4><p>' +
              descriptions[key][1] +
              '</p>' +
              (status.earned
                ? `<p class="perk-readiness" id="perk-readiness-${key}">${esc(this.perkReadinessText(status))}</p>`
                : '') +
              '</div><strong>' +
              xp +
              '<small>XP</small></strong><button id="journal-mastery-' +
              key +
              '" data-open-mastery="' +
              key +
              '" class="secondary" ' +
              (status.earned
                ? `aria-describedby="perk-readiness-${key}" `
                : '') +
              'aria-label="' +
              label +
              ' · ' +
              descriptions[key][0] +
              '">' +
              label +
              '</button></article>'
            );
          })
          .join('') +
        '</div><p class="journal-footnote">Choose a perk at 20 and 60 XP in each skill. XP is never spent. ' +
        s.mastery.selected.length +
        ' perks selected; reset them for free at the legacy stone.</p><h3 class="chapter-title">Settlement notes</h3><div class="journal-objectives">' +
        readiness(s)
          .filter(
            (t) => !['Leave a legacy', 'Secure your lineage'].includes(t.label),
          )
          .map(
            (t) =>
              '<p><span>' +
              (t.done ? '✓' : '◇') +
              '</span><strong>' +
              esc(t.label) +
              '</strong><small>' +
              esc(t.detail) +
              '</small></p>',
          )
          .join('') +
        '</div></section></div>',
      true,
    );
    document
      .querySelector('#journal-magic')!
      .addEventListener('click', () => this.magic());
    document
      .querySelectorAll<HTMLButtonElement>('[data-open-mastery]')
      .forEach((button) =>
        button.addEventListener('click', () =>
          this.mastery(button.dataset.openMastery as MasterySkill),
        ),
      );
  }
  death() {
    const s = this.store.state;
    this.show(
      'death',
      '<div class="eyebrow">THE JOURNEY IS INTERRUPTED</div><h2 id="dialog-title">Return to your last stand.</h2><p>' +
        esc(s.deathReason) +
        '</p><p>Death does not advance history. Reload to continue this incarnation.</p>' +
        '<button id="retry-checkpoint" class="primary full" ' +
        (!this.store.hasCheckpoint() ? 'disabled' : '') +
        '>Retry encounter checkpoint</button>' +
        '<button id="load-death" class="secondary full" ' +
        (!this.hasSave() ? 'disabled' : '') +
        '>Load a previous save</button><button id="new-after-death" class="secondary full">Begin a new lineage</button>',
    );
    document
      .querySelector('#retry-checkpoint')!
      .addEventListener('click', () => {
        if (this.store.loadCheckpoint()) {
          this.close();
          this.syncGame();
        }
      });
    document
      .querySelector('#load-death')!
      .addEventListener('click', () => this.command('load'));
    document
      .querySelector('#new-after-death')!
      .addEventListener('click', () => this.startScreen());
  }
}
