import {
  GameStore,
  RACES,
  readiness,
  maxHp,
  maxMana,
  maxStamina,
  level,
  COSTS,
  findSaveKey,
  RESOURCES,
  TRADE_RECEIPTS,
  type Action,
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
  carrySpeed,
  compatibleSlots,
  conditionText,
  effectiveStat,
  maintenanceFailure,
  recipeAvailable,
  recipeFailure,
  SLOT_LABELS,
} from './equipment';
import type { WorldScene } from './scene';
import { FOODS, storageAccessible } from './possessions';
import { journeyObjective } from './journey';
import { openCampaign, transitionDialog } from './campaign-ui';
import type { CampaignScene } from './campaign-scene';
import { attackProfile } from './player-combat';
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
  constructor(public store: GameStore) {
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
<main id="game-shell" aria-label="Ascension game"><div id="game-canvas" tabindex="0" aria-label="Game world. WASD or arrow keys move. E interacts. Left and right mouse buttons use the matching hands. I opens inventory."></div>
<div id="hud" class="hud hidden">
<header class="topbar"><div class="brand"><span class="brand-mark">Λ</span><span>ASCENSION<small>EMBER GLEN</small></span></div><nav class="top-actions" aria-label="Main menus"><button data-command="inventory"><kbd>I</kbd> Inventory</button><button data-command="legacy"><kbd>J</kbd> Journal</button><button data-command="save">Save</button><button data-command="menu" aria-label="Open game menu">☰ Menu</button></nav></header>
<section class="character-panel panel hud-frame" aria-label="Character status"><div class="character-heading"><div class="portrait" aria-hidden="true"></div><div><small id="character-race"></small><h2 id="character-name"></h2><span id="character-age"></span></div><span class="level-seal" id="level"></span></div>
<div class="vital"><span>Health</span><span id="health-value"></span></div><div class="meter"><i id="health-bar"></i></div><div class="sub-vitals"><div><span>Mana <b id="mana-value"></b></span><div class="meter mana"><i id="mana-bar"></i></div></div><div><span>Stamina <b id="stamina-value"></b></span><div class="meter stamina"><i id="stamina-bar"></i></div></div></div><div class="vital xp-label"><span>Experience</span><span id="xp-value"></span></div><div class="meter xp"><i id="xp-bar"></i></div><span id="character-trait" class="hidden"></span></section>
<aside class="quest-panel panel hud-frame" aria-label="Journey objectives"><div class="eyebrow">YOUR NEXT STEP</div><h2 id="quest-title"></h2><p id="quest-copy"></p><ul id="objectives"></ul><button class="text-button" data-command="campaign">Open journal <span>→</span></button></aside>
<div class="location"><small id="era-label"></small><h1 id="location-name">Ember Glen</h1><p id="day-label"></p></div><div id="event-log" class="event-log" aria-label="Recent events"></div><div class="minimap-wrap hud-frame"><canvas id="minimap" width="144" height="112" aria-label="Settlement minimap"></canvas><small>N <span>EMBER GLEN</span></small></div><div id="context" class="context hud-frame hidden"></div>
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
    this.text(
      'left-name',
      s.leftHand === 'ember'
        ? 'Ember spell'
        : (itemDefinition(activeEquipment(s, 'leftHand')?.itemId ?? '')?.name ??
            'Unarmed'),
    );
    this.text(
      'right-name',
      s.rightHand === 'ember'
        ? 'Ember spell'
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
        : `Click to cycle. Use this hand in the world: ${attack.damage} damage, ${attack.cost} ${attack.vital}, ${attack.cooldown}s recovery.`;
    }
    this.text('era-label', s.campaign.age.toUpperCase());
    this.text('day-label', 'Day ' + s.day);
    const objective = journeyObjective(s);
    this.text('quest-title', objective.title);
    this.text('quest-copy', objective.detail);
    document.querySelector('#objectives')!.innerHTML =
      '<li>' + esc(objective.direction) + '</li>';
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
    if (this.store.state.journey.summary) {
      transitionDialog(this);
      return;
    }
    this.modal = null;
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
    const previous = this.modal,
      scroll =
        previous === kind
          ? (document.querySelector('.book-content')?.scrollTop ?? 0)
          : 0;
    const subScroll =
      previous === kind
        ? ['.trade-list', '.market-buy'].map((selector) => ({
            selector,
            top: document.querySelector(selector)?.scrollTop ?? 0,
          }))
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
      '<div class="start-art"><div class="start-wordmark"><span class="crest">Λ</span><span>ASCENSION</span><small>A WORLD WORTH DISCOVERING</small></div><div class="start-character"><div class="character-preview" role="img" aria-label="Original human adventurer in a teal cloak"></div><span>THE ADVENTURER</span></div><div class="start-art-caption"><span class="eyebrow">THE FIRST CHAPTER</span><h1 id="location-name">Ember Glen</h1><p>Every great story starts with a small beginning.</p></div></div><div class="start-content"><div class="eyebrow">WELCOME, TRAVELER</div><h2 id="dialog-title">Make this life<br>your own.</h2><p class="intro">Gather from the wild. Learn a craft.<br>Find your place in a changing world.</p><label class="name-label" for="lineage-name">YOUR NAME</label><input id="lineage-name" maxlength="24" value="Alden" autocomplete="off" spellcheck="false"><div class="ancestry-card"><div><span class="eyebrow">HUMAN</span><h3>Adaptable by nature</h3><p>' +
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
        ' / 100 lb · Damage ' +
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
              (this.store.state.race === 'halfling' ? 1 : 0)) +
            ' coin</dd></div>'
          : '') +
        '</dl><div class="item-use"><span class="eyebrow">USE & CRAFT</span><p>' +
        ITEMS[r].use +
        '</p></div>' +
        (FOODS.includes(r)
          ? '<button id="eat-food" class="primary full" ' +
            (s.player.stamina >= maxStamina(s) ? 'disabled' : '') +
            '>Eat · Restore up to 15 stamina</button>' +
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
        ' / 100 lb · Cottage storage is unlimited. Withdrawn equipment returns to your satchel.</p><div class="storage-layout">' +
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
            const built = s.buildings.some((b) => b.kind === kind),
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
                  'Plant a harvest to sustain the village through the seasons.',
                cottage:
                  'A home of your own. A place for your family to take root.',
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
                ? 'Already built'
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
      locked = s.relations.trust <= 0,
      sellable = RESOURCES.filter(
        (r) => TRADE_RECEIPTS[r] && s.inventory[r] > 0,
      );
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
        '</b> coin</span></div><div class="market-layout"><section><h3>Your goods <small>Sold in bundles of 3</small></h3><div class="trade-list">' +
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
                  (s.inventory[r] < 3 ? ' · Need 3 to sell' : '') +
                  '</small></span><b>+' +
                  ((TRADE_RECEIPTS[r] ?? 0) + (s.race === 'halfling' ? 1 : 0)) +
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
    document.querySelectorAll<HTMLButtonElement>('[data-offer]').forEach((b) =>
      b.addEventListener('click', () => {
        this.store.act({
          type: 'trade',
          offer: b.dataset.offer as Extract<Action, { type: 'trade' }>['offer'],
        });
        this.trade();
      }),
    );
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
        this.store.act({ type: 'sleep' });
        if (!this.store.state.dead) {
          this.close();
          this.syncGame();
        }
      }),
    );
  }
  legacy() {
    const s = this.store.state;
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
        'Land Ember on hostile targets to earn magic and general XP.',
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
      building: ['Building', 'Add buildings to the settlement.', 'wood'],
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
        '</small><p class="journal-note">Experience comes from doing. Practice your craft and explore the world.</p></aside><section class="journal-skills"><div class="section-title"><h3>The paths you practice</h3><span>SKILL EXPERIENCE</span></div><div class="skill-list">' +
        Object.entries(s.skills)
          .map(
            ([key, xp]) =>
              '<article class="skill-card" data-skill="' +
              key +
              '">' +
              itemIcon(descriptions[key][2]) +
              '<div><h4>' +
              descriptions[key][0] +
              '</h4><p>' +
              descriptions[key][1] +
              '</p></div><strong>' +
              xp +
              '<small>XP</small></strong></article>',
          )
          .join('') +
        '</div><p class="journal-footnote">Skill XP tracks your practice. Spendable perks and skill unlocks are not available in this build yet.</p><h3 class="chapter-title">Settlement notes</h3><div class="journal-objectives">' +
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
