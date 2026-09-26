import Phaser from 'phaser';
import { GameStore, maxMana, maxStamina } from './model';
import type { GameUI } from './ui';
import {
  ARENA,
  REFUGE_SITES,
  encounterDefinition,
  encounterCombatProfile,
} from './encounters';
import {
  newEncounterMotion,
  stepEncounter,
  encounterAttackGeometry,
  attackOutline,
  type EncounterMotion,
} from './encounter-combat';
import { activeEquipment, carrySpeed, effectiveStat } from './equipment';
import { advanceCalendar } from './journey';
import {
  attackProfile,
  attackFacesTarget,
  guardFacesAttacker,
  guardImpactCost,
  JUMP,
  jumpEvades,
  spendAttack,
  spellUnlocked,
  SPELLS,
  tickCombatEffects,
  tickCombatVitals,
} from './player-combat';
import { iso, uniso, distance } from './world';
import { MovementAnimation } from './movement-animation';
import { CombatAnimation } from './combat-animation';

export class CampaignScene extends Phaser.Scene {
  private hero!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Ellipse;
  private boss!: Phaser.GameObjects.Image;
  private ground!: Phaser.GameObjects.Graphics;
  private warning!: Phaser.GameObjects.Graphics;
  private caption!: Phaser.GameObjects.Text;
  private signs: Phaser.GameObjects.Text[] = [];
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {};
  private taps = new Set<string>();
  private held = { left: false, right: false };
  private motion: EncounterMotion = newEncounterMotion();
  private encounterId = '';
  private cooldown = 0;
  private resourceFeedbackUntil = 0;
  private jump = 0;
  private lastRender = 0;
  private ready = false;
  private facing = { x: 0, y: -1 };
  private movement = new MovementAnimation();
  private combat = new CombatAnimation();
  constructor(
    public store: GameStore,
    public ui: GameUI,
  ) {
    super('campaign');
  }
  create() {
    this.ground = this.add.graphics();
    this.warning = this.add.graphics();
    this.shadow = this.add.ellipse(0, 0, 34, 15, 0, 0.3);
    this.hero = this.add
      .image(0, 0, 'adventurer-walk', '3')
      .setOrigin(0.5, 1)
      .setName('campaign-hero');
    this.hero.setScale(72 / this.hero.frame.realHeight);
    this.boss = this.add
      .image(0, 0, 'painted', 4)
      .setOrigin(0.5, 0.85)
      .setScale(0.25)
      .setName('campaign-boss');
    this.caption = this.add
      .text(0, 0, '', {
        fontFamily: 'Arial',
        fontSize: '15px',
        color: '#fff0d0',
        backgroundColor: '#201a29',
        padding: { x: 10, y: 6 },
        align: 'center',
      })
      .setOrigin(0.5, 1)
      .setDepth(5000);
    this.keys = this.input.keyboard!.addKeys({
      up: 'W',
      down: 'S',
      left: 'A',
      right: 'D',
      arrowUp: 'UP',
      arrowDown: 'DOWN',
      arrowLeft: 'LEFT',
      arrowRight: 'RIGHT',
      jump: 'SPACE',
      interact: 'E',
      inventory: 'I',
      map: 'M',
      journal: 'J',
      escape: 'ESC',
    }) as Record<string, Phaser.Input.Keyboard.Key>;
    for (const [name, key] of Object.entries(this.keys))
      key.on('down', () => this.taps.add(name));
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (
        p.event.target !== this.game.canvas ||
        this.ui.blocked ||
        this.store.state.dead
      )
        return;
      if (p.button === 0) {
        this.held.left = true;
        this.taps.add('leftHand');
      }
      if (p.button === 2) {
        this.held.right = true;
        this.taps.add('rightHand');
      }
    });
    const release = (e: MouseEvent) => {
      if (e.button === 0) this.held.left = false;
      if (e.button === 2) this.held.right = false;
    };
    const move = (e: MouseEvent) => {
      if (document.elementFromPoint(e.clientX, e.clientY) !== this.game.canvas)
        this.resetHands();
    };
    const reset = () => this.resetKeys();
    window.addEventListener('mouseup', release);
    window.addEventListener('mousemove', move);
    window.addEventListener('blur', reset);
    this.events.once('destroy', () => {
      window.removeEventListener('mouseup', release);
      window.removeEventListener('mousemove', move);
      window.removeEventListener('blur', reset);
    });
    this.events.on('wake', () => this.sync());
    this.scale.on('resize', () => this.resize());
    this.ready = true;
    this.sync();
  }
  resetHands() {
    this.held = { left: false, right: false };
    this.taps.delete('leftHand');
    this.taps.delete('rightHand');
  }
  resetKeys() {
    this.resetHands();
    this.taps.clear();
    Object.values(this.keys).forEach((k) => k.reset());
  }
  private take(key: string) {
    const yes = this.taps.has(key);
    this.taps.delete(key);
    return yes;
  }
  private atHome() {
    return this.store.state.journey.location === 'home';
  }
  sync() {
    if (!this.ready) return;
    const f = this.store.state.journey.encounter;
    this.motion = newEncounterMotion(f ? { x: f.x, y: f.y } : ARENA.boss);
    this.encounterId = f?.id ?? '';
    this.cooldown = 0;
    this.resourceFeedbackUntil = 0;
    this.jump = 0;
    this.combat.reset();
    this.movement.reset();
    this.resetKeys();
    this.resize();
    this.drawGround();
    this.draw();
    if (this.input.keyboard) this.input.keyboard.enabled = !this.ui.blocked;
  }
  private resize() {
    const p = iso(15, 15);
    this.cameras.main.setZoom(
      Math.max(
        0.6,
        Math.min(1.05, this.scale.width / 1440, this.scale.height / 900),
      ),
    );
    this.cameras.main.centerOn(p.x, p.y - 30);
  }
  private drawGround() {
    const j = this.store.state.journey;
    this.ground.clear();
    this.signs.forEach((s) => s.destroy());
    this.signs = [];
    for (let x = 10; x < 20; x++)
      for (let y = 10; y < 20; y++) {
        const p = iso(x + 0.5, y + 0.5);
        this.ground.fillStyle(
          j.location === 'refuge'
            ? (x + y) % 2
              ? 0x242738
              : 0x2e3045
            : (x + y) % 2
              ? 0x465952
              : 0x50625a,
        );
        this.ground.fillPoints(
          [
            { x: p.x, y: p.y - 20 },
            { x: p.x + 40, y: p.y },
            { x: p.x, y: p.y + 20 },
            { x: p.x - 40, y: p.y },
          ],
          true,
        );
      }
    if (j.refuge === 2 && j.location === 'refuge') {
      for (let y = 11; y < 19; y++) {
        const p = iso(15, y);
        this.ground.fillStyle(0x0b1220);
        this.ground.fillEllipse(p.x, p.y, 65, 38);
      }
    }
    const label = (point: { x: number; y: number }, text: string) => {
      const p = iso(point.x, point.y);
      this.signs.push(
        this.add
          .text(p.x, p.y - 25, text, {
            fontFamily: 'Arial',
            fontSize: '13px',
            color: '#f4d997',
            backgroundColor: '#18242ddd',
            padding: { x: 6, y: 4 },
            align: 'center',
          })
          .setOrigin(0.5)
          .setDepth(p.y + 200),
      );
    };
    if (j.location === 'refuge' && !j.encounter) {
      if (j.refuge === 2) {
        label(
          REFUGE_SITES.escape,
          j.escapeDestroyed ? 'ESCAPE ROUTE · DESTROYED' : 'ESCAPE ANCHOR · E',
        );
        label(
          REFUGE_SITES.forward,
          j.forwardOpen ? 'DORMANT RIFT · REOPENED' : 'DORMANT RIFT · E',
        );
      }
      label(
        REFUGE_SITES.portal,
        j.victory ? 'AUREN · E TO RETURN HOME' : 'FORWARD RIFT · E',
      );
    }
  }
  interact() {
    const s = this.store.state,
      j = s.journey;
    if (j.encounter) {
      this.ui.campaignMenu();
      return;
    }
    if (j.location !== 'refuge') return;
    const target =
      j.refuge === 2 &&
      !j.escapeDestroyed &&
      distance(s.player, REFUGE_SITES.escape) < 1.8
        ? 'escape'
        : j.refuge === 2 &&
            !j.forwardOpen &&
            distance(s.player, REFUGE_SITES.forward) < 1.8
          ? 'forward'
          : j.victory
            ? 'restore'
            : 'next';
    const result = this.store.act({ type: 'rift', target });
    if (result.ok) {
      const saved = this.store.save();
      this.ui.close();
      this.ui.syncGame();
      this.sync();
      if (!saved)
        this.ui.toast(
          'Progress remains in this session. Retry Save before leaving.',
        );
    }
  }
  private attack(hand: 'leftHand' | 'rightHand') {
    const s = this.store.state,
      f = s.journey.encounter;
    if (this.cooldown > 0) return;
    const profile = attackProfile(s, hand);
    const { magic, damage } = profile;
    if (profile.spell === 'ward') {
      const unavailable =
        s.combatEffects.ward > 0 ||
        !spellUnlocked(s, 'ward') ||
        s.player.mana < profile.cost;
      if (unavailable && this.time.now < this.resourceFeedbackUntil) return;
      const result = this.store.act({ type: 'castWard', hand });
      if (result.ok) {
        this.cooldown = profile.cooldown;
        this.impactFeedback('Ward ready', true);
      } else this.resourceFeedbackUntil = this.time.now + 1200;
      return;
    }
    if (!f) return;
    if (profile.spell && !spellUnlocked(s, profile.spell)) {
      if (this.time.now >= this.resourceFeedbackUntil) {
        this.ui.toast(
          `${SPELLS[profile.spell].name} requires ${SPELLS[profile.spell].requiredXp} magic XP.`,
        );
        this.resourceFeedbackUntil = this.time.now + 1200;
      }
      return;
    }
    if (s.player[profile.vital] < profile.cost) {
      if (this.time.now >= this.resourceFeedbackUntil) {
        this.ui.toast(
          magic
            ? 'Not enough mana. Lower your guard and recover.'
            : 'Catch your breath. Lower your guard to recover stamina.',
        );
        this.resourceFeedbackUntil = this.time.now + 1200;
      }
      return;
    }
    const pointer = this.input.activePointer;
    pointer.updateWorldPoint(this.cameras.main);
    const p = iso(s.player.x, s.player.y),
      dx = pointer.worldX - p.x,
      dy = pointer.worldY - (p.y - 24),
      len = Math.hypot(dx, dy);
    if (len > 2) this.facing = { x: dx / len, y: dy / len };
    const pose = this.movement.sample(
      0,
      0,
      this.facing.x,
      this.facing.y,
      false,
    );
    this.combat.start(magic, pose.frame >= 8, pose.flipX, profile.cooldown);
    if (!spendAttack(s, profile)) return;
    this.cooldown = profile.cooldown;
    if (
      distance(s.player, f) < profile.range &&
      attackFacesTarget(s.player, this.facing, f, profile)
    ) {
      const result = this.store.act({
        type: 'damageEncounter',
        amount: damage,
        magic,
        spell: profile.spell,
      });
      if (result.ok && !result.state.journey.encounter) {
        const saved = this.store.save();
        this.resetKeys();
        this.ui.syncGame();
        this.drawGround();
        if (!saved)
          this.ui.toast(
            'Victory recorded in this session. Retry Save before leaving.',
          );
      }
    }
  }
  update(_time: number, delta: number) {
    if (!this.ready) return;
    if (this.atHome()) {
      this.ui.syncGame();
      return;
    }
    if (this.ui.blocked || this.store.state.dead) {
      this.resetHands();
      return;
    }
    const dt = Math.min(delta / 1000, 0.05);
    const s = this.store.state,
      j = s.journey;
    tickCombatEffects(s, dt);
    if ((j.encounter?.id ?? '') !== this.encounterId) this.sync();
    if (this.take('escape')) {
      this.ui.menu();
      return;
    }
    if (this.take('inventory')) {
      this.ui.inventory();
      return;
    }
    if (this.take('map')) {
      this.ui.mapMenu();
      return;
    }
    if (this.take('journal')) {
      this.ui.legacy();
      return;
    }
    if (this.take('interact')) {
      this.interact();
      return;
    }
    let sx =
        Number(this.keys.right.isDown || this.keys.arrowRight.isDown) -
        Number(this.keys.left.isDown || this.keys.arrowLeft.isDown),
      sy =
        Number(this.keys.down.isDown || this.keys.arrowDown.isDown) -
        Number(this.keys.up.isDown || this.keys.arrowUp.isDown);
    const len = Math.hypot(sx, sy);
    if (len) {
      sx /= len;
      sy /= len;
      this.facing = { x: sx, y: sy };
    }
    const left = this.take('leftHand') || this.held.left,
      right = this.take('rightHand') || this.held.right;
    const shield =
      left && effectiveStat(activeEquipment(s, 'leftHand'), 'armor') > 0
        ? 'leftHand'
        : right && effectiveStat(activeEquipment(s, 'rightHand'), 'armor') > 0
          ? 'rightHand'
          : undefined;
    this.cooldown = Math.max(0, this.cooldown - dt);
    const guard = !!shield && this.cooldown <= 0;
    this.combat.advance(dt);
    tickCombatVitals(s, dt, {
      guarding: guard,
      recovering: this.cooldown > 0,
      manaMax: maxMana(s),
      staminaMax: maxStamina(s),
    });
    if (left || right) {
      const pointer = this.input.activePointer;
      pointer.updateWorldPoint(this.cameras.main);
      const p = iso(s.player.x, s.player.y),
        dx = pointer.worldX - p.x,
        dy = pointer.worldY - (p.y - 24),
        aimLength = Math.hypot(dx, dy);
      if (aimLength > 2) this.facing = { x: dx / aimLength, y: dy / aimLength };
    }
    if (this.take('jump') && this.jump <= 0 && s.player.stamina >= JUMP.cost) {
      this.jump = JUMP.duration;
      s.player.stamina -= JUMP.cost;
    }
    this.jump = Math.max(0, this.jump - dt);
    const speed =
      145 *
      carrySpeed(s) *
      (s.race === 'beastkin' ? 1.15 : 1) *
      (j.ascended ? 1.65 : 1) *
      (guard ? 0.6 : 1);
    const move = uniso(sx * speed * dt, sy * speed * dt),
      old = iso(s.player.x, s.player.y),
      previousPosition = { x: s.player.x, y: s.player.y };
    s.player.x = Math.max(
      ARENA.min + 0.15,
      Math.min(ARENA.max - 0.15, s.player.x + move.x),
    );
    s.player.y = Math.max(
      ARENA.min + 0.15,
      Math.min(ARENA.max - 0.15, s.player.y + move.y),
    );
    const p = iso(s.player.x, s.player.y),
      pose = this.movement.sample(
        p.x - old.x,
        p.y - old.y,
        this.facing.x,
        this.facing.y,
        this.jump > 0,
      );
    if (left && shield !== 'leftHand') this.attack('leftHand');
    if (right && shield !== 'rightHand') this.attack('rightHand');
    if (this.ui.blocked || this.store.state.journey.location === 'home') return;
    const current = this.store.state,
      f = current.journey.encounter;
    if (f) {
      const def = encounterDefinition(f.id)!;
      const next = stepEncounter(
        this.motion,
        current.player,
        dt,
        f.hp < def.hp / 2,
        f.id,
        {
          x: (current.player.x - previousPosition.x) / dt,
          y: (current.player.y - previousPosition.y) / dt,
        },
        current.combatEffects.encounterSlow > 0 ? 0.5 : 1,
      );
      this.motion = next.motion;
      Object.assign(f, { x: next.motion.x, y: next.motion.y });
      if (next.hits && !jumpEvades(this.jump)) {
        for (const origin of next.hitOrigins) {
          const before = this.store.state;
          const blocked =
            guard &&
            this.cooldown <= 0 &&
            guardFacesAttacker(before.player, this.facing, origin);
          const absorbed =
            blocked &&
            before.player.stamina >= guardImpactCost(def.damage, before);
          const result = this.store.act({
            type: 'damage',
            amount: def.damage,
            hostile: true,
            blocked,
            shieldHand: shield,
          });
          if (result.ok)
            this.impactFeedback(
              `${absorbed ? 'Blocked' : blocked ? 'Guard broken' : 'Hit'} · −${Math.ceil(before.player.hp - result.state.player.hp)} HP`,
              absorbed,
            );
        }
      }
    }
    if (j.location !== 'refuge') {
      this.store.state.clock += dt;
      advanceCalendar(this.store.state, dt);
    }
    const combat = this.combat.pose;
    this.hero
      .setTexture(
        combat ? 'adventurer-combat' : 'adventurer-walk',
        String(combat?.frame ?? pose.frame),
      )
      .setFlipX(combat?.flipX ?? pose.flipX);
    this.hero.setScale(72 / this.hero.frame.realHeight);
    this.draw();
    this.lastRender += dt;
    if (this.lastRender > 0.15) {
      this.lastRender = 0;
      this.ui.render();
    }
  }
  private impactFeedback(message: string, blocked: boolean) {
    const p = iso(this.store.state.player.x, this.store.state.player.y);
    const text = this.add
      .text(p.x, p.y - 45, message, {
        fontFamily: 'Arial',
        fontSize: '14px',
        fontStyle: 'bold',
        color: blocked ? '#aed8cd' : '#ec9f8f',
        stroke: '#172820',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(20000);
    this.tweens.add({
      targets: text,
      y: text.y - 35,
      alpha: 0,
      duration: 1100,
      onComplete: () => text.destroy(),
    });
  }
  private draw() {
    const s = this.store.state,
      j = s.journey,
      p = iso(s.player.x, s.player.y),
      f = j.encounter;
    const lift =
      (j.ascended ? 12 : 0) +
      Math.sin((this.jump / JUMP.duration) * Math.PI) * 33;
    this.hero.setPosition(p.x, p.y - lift).setDepth(p.y);
    this.shadow.setPosition(p.x, p.y).setDepth(p.y - 0.5);
    this.warning.clear().setDepth(200);
    this.boss.setVisible(!!f);
    this.caption.setVisible(!!f);
    if (f) {
      const q = iso(f.x, f.y),
        def = encounterDefinition(f.id)!;
      this.boss
        .setPosition(q.x, q.y)
        .setDepth(q.y)
        .setTint(def.role === 'pursuit' ? 0x645282 : 0x93a9a6);
      const m = this.motion;
      const profile = encounterCombatProfile(f.id);
      const label =
        m.phase === 'lineWarning'
          ? 'Line strike — step aside'
          : m.phase === 'blastWarning'
            ? profile.blastTarget === 'self'
              ? 'Discharge — leave the ring'
              : profile.blastTarget === 'lead'
                ? 'Predicted ground — change direction'
                : 'Marked ground — move away'
            : m.phase === 'recover'
              ? 'Recovering — strike now'
              : '';
      this.caption
        .setPosition(q.x, q.y - 120)
        .setText(
          `${def.name}\n${Math.ceil(f.hp)} / ${def.hp} HP${label ? '\n' + label : ''}`,
        );
      this.warning.lineStyle(4, 0xf2ad6a, 0.9);
      const shape = encounterAttackGeometry(m, f.id);
      if (shape) {
        const points = attackOutline(shape).map((point) =>
          iso(point.x, point.y),
        );
        this.warning.fillStyle(0xf2ad6a, 0.18);
        this.warning.fillPoints(points, true);
        this.warning.strokePoints(points, true);
      }
      this.ui.context('<kbd>SPACE</kbd> Dodge · Strike during recovery');
    } else
      this.ui.context(
        '<kbd>E</kbd> Use the nearby rift or anchor · <kbd>J</kbd> Campaign',
      );
    const map = document
      .querySelector<HTMLCanvasElement>('#minimap')
      ?.getContext('2d');
    if (map) {
      map.clearRect(0, 0, 144, 112);
      map.fillStyle = '#283a3a';
      map.fillRect(12, 10, 120, 92);
      map.fillStyle = '#f4d997';
      map.fillRect(
        12 + (s.player.x - 10) * 12,
        10 + (s.player.y - 10) * 9.2,
        4,
        4,
      );
    }
  }
}
