import {
  GameStore,
  RACES,
  readiness,
  canAdvance,
  maxHp,
  maxMana,
  level,
  heir,
  COSTS,
  SAVE_KEY,
  RESOURCES,
  type Action,
  type Race,
  type BuildingKind,
  type Resource,
} from './model';
import type { WorldScene } from './scene';
const esc = (value: unknown) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  );
const title = (kind: BuildingKind) =>
  ({ field: 'Grain field', cottage: 'Family cottage', forge: 'Copper hearth' })[
    kind
  ];
const icon = (name: string) =>
  '<span class="glyph" aria-hidden="true">' +
  ({
    wood: '♧',
    stone: '◆',
    grain: '♧',
    berries: '●',
    herbs: '❧',
    copper: '⬡',
    coin: '◉',
  }[name] ?? '◇') +
  '</span>';
export class GameUI {
  scene?: WorldScene;
  modal: string | null = 'start';
  noticeTimer = 0;
  private selected: Race = 'human';
  private lastGeneration = 1;
  constructor(public store: GameStore) {
    document.querySelector<HTMLDivElement>('#app')!.innerHTML = `
      <main id="game-shell" aria-label="Ascension game">
      <div id="game-canvas" tabindex="0" aria-label="Isometric game world. Arrow keys move. E interacts. F and D use your hands."></div>
      <div id="hud" class="hud hidden">
        <header class="topbar">
          <div class="brand"><span class="brand-mark">Λ</span><span>ASCENSION<small>A FAMILY THROUGH THE AGES</small></span></div>
          <div class="resources" aria-label="Inventory">${RESOURCES.map((r) => `<div class="resource" data-resource="${r}">${icon(r)}<span><strong id="res-${r}">0</strong><small>${r === 'wood' ? 'TIMBER' : r.toUpperCase()}</small></span></div>`).join('')}</div>
          <div class="top-actions"><button data-command="save" title="Save your current game">Save</button><button data-command="menu" aria-label="Open game menu">☰</button></div>
        </header>
        <section class="character-panel panel" aria-label="Character status">
          <div class="character-heading"><div class="portrait"></div><div><small id="character-race">HUMAN · GENERATION I</small><h2 id="character-name">Alden</h2><span id="character-age">18 years · Level 1</span></div><span class="level-seal" id="level">1</span></div>
          <div class="vital"><span>Health</span><span id="health-value"></span></div><div class="meter"><i id="health-bar"></i></div>
          <div class="sub-vitals"><div><span>Mana</span><div class="meter mana"><i id="mana-bar"></i></div></div><div><span>Stamina</span><div class="meter stamina"><i id="stamina-bar"></i></div></div></div>
          <div class="trait-line"><span class="gold">◇</span><span id="character-trait"></span></div>
        </section>
        <aside class="quest-panel panel" aria-label="Journey objectives">
          <div class="eyebrow"><span class="gold">◇</span> THE FIRST CHAPTER</div><h2 id="quest-title">A place to call home</h2>
          <p id="quest-copy">Gather what the land offers. Leave something that lasts.</p>
          <div class="greatness-label"><span>Greatness</span><strong id="greatness-value">0 / 40</strong></div>
          <div class="meter gold-meter"><i id="greatness-bar"></i></div><ul id="objectives"></ul>
          <button class="text-button" data-command="legacy">View your legacy <span>↗</span></button>
        </aside>
        <div class="location"><span class="location-line"></span><small id="era-label">STONE & SETTLEMENT</small><h1>Ember Glen</h1><p id="day-label">Day 1 · A new beginning</p></div>
        <div id="event-log" class="event-log" aria-label="Recent events"></div>
        <div class="minimap-wrap"><canvas id="minimap" width="144" height="112" aria-label="Settlement minimap"></canvas><small>N <span>EMBER GLEN</span></small></div>
        <div id="context" class="context hidden"></div>
        <nav class="actionbar" aria-label="Game actions">
          <button data-command="left" class="hand-slot"><kbd>D</kbd><span class="action-symbol">◈</span><span><strong id="left-name">Woven guard</strong><small>LEFT HAND</small></span><span class="cycle">↻</span></button>
          <button data-command="right" class="hand-slot"><kbd>F</kbd><span class="action-symbol">⚒</span><span><strong id="right-name">Rough stone</strong><small>RIGHT HAND</small></span><span class="cycle">↻</span></button>
          <span class="action-divider"></span>
          <button data-command="interact"><kbd>E</kbd><span>Interact</span></button>
          <button data-command="build"><kbd>B</kbd><span>Build & craft</span></button>
          <button data-command="legacy"><kbd>J</kbd><span>Legacy</span></button>
        </nav>
        <div class="movement-hint"><span>↑ ↓ ← →</span> Move <span>SPACE</span> Jump <span>ESC</span> Pause</div>
      </div>
      <div id="toast" role="status" aria-live="polite"></div>
      <div id="modal-root"></div>
      <div class="small-screen">Ascension is designed for a desktop. Widen your window to at least 900 pixels and use a keyboard.</div>
      </main>`;
    document.querySelector('#hud')!.addEventListener('click', (e) => {
      const button = (e.target as HTMLElement).closest<HTMLButtonElement>(
        '[data-command]',
      );
      if (button) this.command(button.dataset.command!);
    });
    store.listeners.add(() => this.render());
    this.startScreen();
    this.render();
  }
  get blocked() {
    return this.modal !== null;
  }
  setReady() {
    document
      .querySelectorAll<HTMLButtonElement>('#begin,#continue')
      .forEach((b) => (b.disabled = false));
  }
  toast(message: string) {
    if (!message) return;
    const el = document.querySelector<HTMLElement>('#toast')!;
    el.textContent = message;
    el.classList.add('visible');
    window.clearTimeout(this.noticeTimer);
    this.noticeTimer = window.setTimeout(
      () => el.classList.remove('visible'),
      3800,
    );
  }
  command(command: string) {
    if (!this.store.state.started && command !== 'load') return;
    if (command === 'save') {
      this.store.save();
      return;
    }
    if (command === 'load') {
      const loaded = this.store.load();
      if (loaded && this.store.state.started) {
        this.close();
        this.scene?.sync();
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
    if (command === 'interact') {
      this.scene?.interact();
      return;
    }
    if (command === 'build') {
      this.build();
      return;
    }
    if (command === 'legacy') {
      this.legacy();
      return;
    }
    if (command === 'menu') {
      this.menu();
      return;
    }
  }
  render() {
    const s = this.store.state;
    document.querySelector('#hud')!.classList.toggle('hidden', !s.started);
    for (const r of RESOURCES) this.text('res-' + r, s.inventory[r]);
    this.text(
      'character-race',
      RACES[s.race].label.toUpperCase() + ' · GENERATION ' + s.generation,
    );
    this.text('character-name', s.name);
    this.text('character-age', s.age + ' years · Level ' + level(s));
    this.text('level', level(s));
    this.text(
      'character-trait',
      RACES[s.race].trait +
        (s.blessing ? ' · Ancestral blessing +' + s.blessing : ''),
    );
    this.text('health-value', Math.ceil(s.player.hp) + ' / ' + maxHp(s));
    this.bar('health-bar', s.player.hp / maxHp(s));
    this.bar('mana-bar', s.player.mana / maxMana(s));
    this.bar('stamina-bar', s.player.stamina / 100);
    this.text('greatness-value', s.greatness + ' / 40');
    this.bar('greatness-bar', s.greatness / 40);
    this.text(
      'left-name',
      s.leftHand === 'shield' ? 'Woven guard' : 'Ember spell',
    );
    this.text(
      'right-name',
      s.rightHand === 'ember'
        ? 'Ember spell'
        : s.axe
          ? 'Stone axe'
          : 'Rough stone',
    );
    this.text(
      'era-label',
      s.era === 'stone' ? 'STONE & SETTLEMENT' : 'BRONZE & CITIES',
    );
    this.text(
      'day-label',
      'Day ' +
        s.day +
        ' · ' +
        (s.era === 'bronze' ? 'A new age unfolds' : 'The world remembers'),
    );
    const tasks = readiness(s);
    document.querySelector('#objectives')!.innerHTML = tasks
      .map(
        (t) =>
          '<li class="' +
          (t.done ? 'complete' : '') +
          '"><span>' +
          (t.done ? '✓' : '○') +
          '</span><div>' +
          esc(t.label) +
          '<small>' +
          esc(t.detail) +
          '</small></div></li>',
      )
      .join('');
    this.text(
      'quest-title',
      s.era === 'bronze'
        ? 'The age of bronze'
        : canAdvance(s)
          ? 'A legacy worth carrying'
          : 'A place to call home',
    );
    this.text(
      'quest-copy',
      s.era === 'bronze'
        ? 'Your descendants inherit a changed world. Keep building their story.'
        : canAdvance(s)
          ? 'Your civilization is ready. At succession, a new age awaits.'
          : !s.axe
            ? 'Gather timber and stone. Craft your first axe with B.'
            : !s.buildings.some((b) => b.kind === 'field')
              ? 'Trade with Toren for grain, then plant your first field.'
              : 'Build a home, share your harvest, and discover metalworking.',
    );
    document.querySelector('#event-log')!.innerHTML = s.log
      .slice(0, 3)
      .map(
        (m, i) =>
          '<p style="opacity:' +
          (1 - i * 0.22) +
          '"><span>◇</span>' +
          esc(m) +
          '</p>',
      )
      .join('');
    if (this.store.message) {
      this.toast(this.store.message);
      this.store.message = '';
    }
    if (s.dead && this.modal !== 'death') this.death();
    if (s.generation !== this.lastGeneration) {
      this.lastGeneration = s.generation;
      this.scene?.sync();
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
    this.modal = null;
    document.querySelector('#modal-root')!.innerHTML = '';
    this.scene?.resetKeys();
    document
      .querySelector<HTMLElement>('#game-canvas')!
      .focus({ preventScroll: true });
    if (this.store.state.dead) this.death();
  }
  show(kind: string, content: string, wide = false) {
    this.modal = kind;
    this.scene?.resetKeys();
    this.context('');
    document.querySelector('#modal-root')!.innerHTML =
      '<div class="modal-backdrop"><section class="dialog ' +
      (wide ? 'wide' : '') +
      '" role="dialog" aria-modal="true" aria-labelledby="dialog-title">' +
      content +
      '</section></div>';
    document
      .querySelector<HTMLElement>('#modal-root button, #modal-root input')
      ?.focus();
    document
      .querySelector('#modal-root')!
      .removeEventListener('keydown', this.trapFocus);
    document
      .querySelector('#modal-root')!
      .addEventListener('keydown', this.trapFocus);
    document
      .querySelector('[data-close]')
      ?.addEventListener('click', () => this.close());
  }
  trapFocus = (event: Event) => {
    const e = event as KeyboardEvent;
    if (e.key === 'Tab') {
      const controls = Array.from(
        document.querySelectorAll<HTMLElement>(
          '#modal-root button:not(:disabled), #modal-root input',
        ),
      );
      const first = controls[0],
        last = controls.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
    document
      .querySelector('#modal-root')!
      .removeEventListener('keydown', this.trapFocus);
    document
      .querySelector('#modal-root')!
      .addEventListener('keydown', this.trapFocus);
  };
  heading(eyebrow: string, title: string) {
    return (
      '<button class="close" data-close aria-label="Close dialog">×</button><div class="eyebrow">' +
      eyebrow +
      '</div><h2 id="dialog-title">' +
      title +
      '</h2>'
    );
  }
  startScreen() {
    let saved = false;
    try {
      saved = !!localStorage.getItem(SAVE_KEY);
    } catch {
      /* Storage may be unavailable. */
    }
    this.show(
      'start',
      `<div class="start-art"><div class="start-wordmark">Λ<span>ASCENSION</span></div><div class="start-art-caption">EMBER GLEN<small>The first chapter</small></div></div>
      <div class="start-content"><div class="eyebrow">STONE & SETTLEMENT</div><h2 id="dialog-title">A life begins.</h2><p class="intro">A few stones. An unfamiliar village.<br>A family story waiting to be written.</p>
      <label class="name-label" for="lineage-name">YOUR NAME</label><input id="lineage-name" maxlength="24" value="Alden" autocomplete="off">
      <div class="name-label">CHOOSE YOUR ANCESTRY</div><div class="race-grid">${Object.entries(
        RACES,
      )
        .map(
          ([key, r]) =>
            '<button class="race ' +
            (key === this.selected ? 'selected' : '') +
            '" data-race="' +
            key +
            '" aria-pressed="' +
            (key === this.selected) +
            '">' +
            r.label +
            '</button>',
        )
        .join('')}</div>
      <div class="race-detail"><strong id="race-trait">${RACES[this.selected].trait}</strong><p id="race-detail">${RACES[this.selected].detail}</p></div>
      <button id="begin" class="primary full" ${!this.scene?.isReady ? 'disabled' : ''}>Begin your story <span>→</span></button>${saved ? '<button id="continue" class="secondary full">Continue saved lineage</button>' : ''}
      <p class="start-note">Single-player · Keyboard controls · Saves stay in this browser</p></div>`,
      true,
    );
    document.querySelector('.dialog')!.classList.add('start-dialog');
    const continueButton =
      document.querySelector<HTMLButtonElement>('#continue');
    if (continueButton) continueButton.disabled = !this.scene?.isReady;
    document.querySelectorAll<HTMLButtonElement>('[data-race]').forEach((btn) =>
      btn.addEventListener('click', () => {
        this.selected = btn.dataset.race as Race;
        document.querySelectorAll('[data-race]').forEach((b) => {
          const on = (b as HTMLElement).dataset.race === this.selected;
          b.classList.toggle('selected', on);
          b.setAttribute('aria-pressed', String(on));
        });
        this.text('race-trait', RACES[this.selected].trait);
        this.text('race-detail', RACES[this.selected].detail);
      }),
    );
    document
      .querySelector('#lineage-name')!
      .addEventListener('keydown', (e) => {
        if (!['Tab', 'Escape'].includes((e as KeyboardEvent).key))
          e.stopPropagation();
      });
    document.querySelector('#begin')!.addEventListener('click', () => {
      this.store.start(
        this.selected,
        document.querySelector<HTMLInputElement>('#lineage-name')!.value,
      );
      this.close();
      this.scene?.sync();
      this.toast(
        'Welcome to Ember Glen. Move with arrow keys. Press E near resources.',
      );
    });
    document
      .querySelector('#continue')
      ?.addEventListener('click', () => this.command('load'));
  }
  menu() {
    this.show(
      'menu',
      this.heading('TAKE A BREATH', 'Your story is paused') +
        `
      <p>Manual saves preserve the whole world, including your family. You can load an earlier save to undo death.</p>
      <div class="menu-buttons"><button class="primary" id="save-menu">Save game</button><button class="secondary" id="load-menu">Load game</button><button class="secondary" data-close-extra>Return to the world</button><button class="danger-text" id="new-lineage">Begin a new lineage</button></div>
      <div class="controls-grid"><span>Arrow keys</span><strong>Move</strong><span>Space</span><strong>Jump</strong><span>D / F</span><strong>Left / right hand</strong><span>E</span><strong>Interact nearby</strong><span>B / J</span><strong>Build / legacy</strong><span>Esc</span><strong>Pause / close</strong></div>`,
    );
    document
      .querySelector('#save-menu')!
      .addEventListener('click', () => this.store.save());
    document
      .querySelector('#load-menu')!
      .addEventListener('click', () => this.command('load'));
    document
      .querySelector('[data-close-extra]')!
      .addEventListener('click', () => this.close());
    document.querySelector('#new-lineage')!.addEventListener('click', () => {
      this.show(
        'confirm',
        this.heading('A NEW BEGINNING', 'Leave this life behind?') +
          '<p>Unsaved progress will be lost. Your existing manual save stays available until you save over it.</p><button class="primary full" id="confirm-new">Choose a new lineage</button>',
      );
      document.querySelector('#confirm-new')!.addEventListener('click', () => {
        this.startScreen();
      });
    });
  }
  build() {
    const s = this.store.state;
    this.show(
      'build',
      this.heading('SHAPE YOUR SETTLEMENT', 'Something that lasts') +
        '<p>Craft better tools, then choose a clear spot near the village for your improvements.</p><div class="build-list">' +
        '<button class="build-option" id="craft-axe" ' +
        (s.axe ? 'disabled' : '') +
        '><span class="build-icon">⚒</span><span><strong>Stone axe</strong><small>' +
        (s.axe ? 'Already crafted' : '3 timber · 3 stone · stronger attacks') +
        '</small></span><span>→</span></button>' +
        (['field', 'cottage', 'forge'] as BuildingKind[])
          .map(
            (kind) =>
              '<button class="build-option" data-build="' +
              kind +
              '" ' +
              (s.buildings.some((b) => b.kind === kind) ? 'disabled' : '') +
              '><span class="build-icon">' +
              { field: '♧', cottage: '⌂', forge: '♨' }[kind] +
              '</span><span><strong>' +
              title(kind) +
              '</strong><small>' +
              Object.entries(COSTS[kind])
                .map(([r, n]) => n + ' ' + (r === 'wood' ? 'timber' : r))
                .join(' · ') +
              '</small></span><span>' +
              (s.buildings.some((b) => b.kind === kind) ? '✓' : '→') +
              '</span></button>',
          )
          .join('') +
        '</div>',
    );
    document.querySelector('#craft-axe')!.addEventListener('click', () => {
      this.store.act({ type: 'craft' });
      this.build();
    });
    document.querySelectorAll<HTMLButtonElement>('[data-build]').forEach((b) =>
      b.addEventListener('click', () => {
        const kind = b.dataset.build as BuildingKind;
        if (
          Object.entries(COSTS[kind]).some(
            ([r, n]) => this.store.state.inventory[r as Resource] < n!,
          )
        ) {
          this.toast('Gather the listed materials before choosing a site.');
          return;
        }
        this.close();
        this.scene?.beginBuild(kind);
        this.toast(
          'Click a clear site to place your ' +
            title(kind).toLowerCase() +
            '. Escape cancels.',
        );
      }),
    );
  }
  trade() {
    const s = this.store.state;
    this.show(
      'trade',
      this.heading('TOREN · VILLAGE TRADER', 'A fair exchange') +
        '<p>' +
        (s.relations.trust <= 0
          ? '“After what happened, you need to make things right.”'
          : '“Bring what the forest gives you. We all have something to offer.”') +
        '</p><div class="relationship-tags"><span>Trust <b>' +
        s.relations.trust +
        '</b></span><span>Affection <b>' +
        s.relations.affection +
        '</b></span><span>Fear <b>' +
        s.relations.fear +
        '</b></span></div><div class="trade-list">' +
        [
          [
            'wood',
            'Sell 3 timber',
            'Receive ' + (s.race === 'halfling' ? 5 : 4) + ' coin',
          ],
          [
            'stone',
            'Sell 3 stone',
            'Receive ' + (s.race === 'halfling' ? 5 : 4) + ' coin',
          ],
          ['grain', 'Buy 3 grain', 'Pay 3 coin'],
          [
            'berries',
            'Sell 3 berries',
            'Receive ' + (s.race === 'halfling' ? 4 : 3) + ' coin',
          ],
          [
            'herbs',
            'Sell 3 herbs',
            'Receive ' + (s.race === 'halfling' ? 5 : 4) + ' coin',
          ],
          [
            'copper',
            'Sell 3 copper',
            'Receive ' + (s.race === 'halfling' ? 7 : 6) + ' coin',
          ],
          ['donate', 'Share 3 grain', 'Feed the village · earn greatness'],
          ['restitution', 'Make amends', 'Pay 5 coin · restore trust'],
        ]
          .map(
            ([offer, label, detail]) =>
              '<button data-offer="' +
              offer +
              '"><span><strong>' +
              label +
              '</strong><small>' +
              detail +
              '</small></span><span>→</span></button>',
          )
          .join('') +
        '</div>',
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
  camp() {
    this.show(
      'camp',
      this.heading('THE HEARTH', 'Let the seasons turn') +
        '<p>Rest restores health, mana, and stamina. These peaceful years age you and your children. Life ends by age 100.</p><div class="menu-buttons"><button class="primary" data-rest="1">Live one peaceful year</button><button class="secondary" data-rest="10">Live ten peaceful years</button></div><p class="muted">Time passes only while you play or choose to rest.</p>',
    );
    document.querySelectorAll<HTMLButtonElement>('[data-rest]').forEach((b) =>
      b.addEventListener('click', () => {
        this.store.act({ type: 'rest', years: Number(b.dataset.rest) });
        if (!this.store.state.dead) {
          this.close();
          this.scene?.sync();
        }
      }),
    );
  }
  legacy() {
    const s = this.store.state,
      child = heir(s);
    this.show(
      'legacy',
      this.heading('THE THINGS WE LEAVE BEHIND', 'Your family, your world') +
        `
      <div class="legacy-family"><div class="family-node"><span>GENERATION ${s.generation}</span><strong>${esc(s.name)}</strong><small>${s.age} years · ${esc(RACES[s.race].label)}</small></div><span class="family-link">—</span><div class="family-node"><span>PARTNER</span><strong>${esc(s.spouse ?? 'A future together')}</strong><small>${s.spouse ? 'Your family takes root' : 'Marriage at 12 greatness'}</small></div></div>
      <div class="heir-node"><span>↓</span><strong>${esc(child?.name ?? 'A story still unwritten')}</strong><small>${child ? child.age + ' years · ' + child.sex + ' · next to inherit' : 'A child arrives at 24 greatness'}</small></div>
      <div class="legacy-stats"><div><small>PROSPERITY</small><strong>${s.civ.prosperity}</strong></div><div><small>ORGANIZATION</small><strong>${s.civ.organization}</strong></div><div><small>FOOD STORES</small><strong>${s.civ.food}</strong></div><div><small>SAFETY</small><strong>${s.civ.safety}</strong></div></div>
      <h3>Learned through living</h3><div class="skills">${Object.entries(
        s.skills,
      )
        .map(([k, v]) => '<span>' + esc(k) + '<b>' + v + ' XP</b></span>')
        .join('')}</div>
      <p class="legacy-status">${s.era === 'bronze' ? 'Your family has crossed into the Bronze Age.' : canAdvance(s) ? 'Your civilization is ready for the Bronze Age. The choice awaits at succession.' : 'Greatness and a healthy civilization unlock the next age. Death alone does not.'}</p>
      ${s.history.length ? '<h3>Remembered lives</h3><p>' + s.history.map(esc).join('<br>') + '</p>' : ''}
      <p class="muted">Blessing priority: eldest surviving son, otherwise eldest surviving child.</p>`,
      true,
    );
  }
  death() {
    const s = this.store.state,
      child = heir(s);
    this.show(
      'death',
      '<div class="eyebrow">THE END OF A LIFE</div><h2 id="dialog-title">' +
        (child ? 'A name becomes a legacy.' : 'The last of your line.') +
        '</h2><p>' +
        esc(s.deathReason) +
        '</p><div class="memorial"><strong>' +
        esc(s.name) +
        '</strong><span>' +
        s.age +
        ' years · ' +
        s.greatness +
        ' greatness · generation ' +
        s.generation +
        '</span></div>' +
        (child
          ? '<p>' +
            esc(child.name) +
            ' will receive your blessing. ' +
            (child.age < 18
              ? 'Time will pass until your heir reaches adulthood.'
              : 'Your heir is ready.') +
            '</p><button id="same-age" class="primary full">Continue as ' +
            esc(child.name) +
            '</button><button id="advance-age" class="secondary full" ' +
            (!canAdvance(s) ? 'disabled' : '') +
            '>Enter the Bronze Age</button><p class="muted">' +
            (canAdvance(s)
              ? 'A later descendant begins again with a small blessing and what remains of your property.'
              : 'Complete the village objectives to unlock age advancement.') +
            '</p>'
          : '<p>No surviving children remain. This family’s story has ended.</p>') +
        '<button id="load-death" class="text-button">Load a previous save</button><button id="new-after-death" class="text-button full">Begin a new lineage</button>',
    );
    document.querySelector('#same-age')?.addEventListener('click', () => {
      this.store.act({ type: 'succeed', advance: false });
      this.close();
      this.scene?.sync();
    });
    document.querySelector('#advance-age')?.addEventListener('click', () => {
      this.store.act({ type: 'succeed', advance: true });
      this.close();
      this.scene?.sync();
    });
    document
      .querySelector('#load-death')!
      .addEventListener('click', () => this.command('load'));
    document
      .querySelector('#new-after-death')!
      .addEventListener('click', () => this.startScreen());
  }
}
