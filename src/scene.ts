import Phaser from 'phaser';
import { ATLAS_GROUNDING, WORLD_SPRITES } from './world-sprites';
import { homeTerrain } from './home-terrain';
import { SpatialIndex } from './spatial-index';
import { resourceOutputFailure } from './inventory-capacity';
import { safeToSleep } from './rest-safety';
import { canRespawnWildlife, currentWorldView } from './wildlife-respawn';
import { selectConnectedHome } from './wildlife-home';
import {
  canTraverseRecoveryEdge,
  findWildlifeRecoveryPath,
  stepWildlifeRecovery,
  type WildlifeRecoveryPolicy,
} from './wildlife-recovery';
import { BOAR_DEFINITIONS, boarById } from './wildlife';
import {
  activeEquipment,
  carrySpeed,
  effectiveStat,
  gatheringTool,
} from './equipment';
import { MovementAnimation } from './movement-animation';
import { CombatAnimation } from './combat-animation';
import {
  gatherBeat,
  gatherDuration,
  gatherLabel,
  RESOURCE_KINDS,
} from './gathering';
import { DEPLETED_SPRITES, GatheringFeedback } from './gathering-feedback';
import {
  constructionDuration,
  constructionStage,
  cropStage,
} from './construction';
import { attackOutline } from './encounter-combat';
import {
  GameStore,
  maxMana,
  maxStamina,
  type BuildingKind,
  type Gatherable,
} from './model';
import {
  fixtures,
  iso,
  uniso,
  water,
  randomAt,
  distance,
  trader,
  grower,
  villagers,
  reservedCampaignSite,
  MAP_WIDTH,
  MAP_HEIGHT,
  SPAWN,
  WOODLAND_APPROACH,
  WOODLAND_ARENA,
  WORKS_SITE,
  WORKS_WARD,
  roadAt,
  roads,
  protectedSettlement,
  fixtureRadius,
  fixturesForBuildings,
  staticPlacementBlocked,
  buildingOverlapsLivingWildlife,
  BUILDING_COLLISION_RADIUS,
  terrainAt,
  wildlifeHomes,
  type Fixture,
  type Point,
} from './world';
import {
  roadPresentation,
  WAYFINDING_SIGNS,
  signVisibleAt,
  type WayfindingSign,
} from './map-presentation';
import { drawLocalMap } from './map-renderer';
import type { GameUI } from './ui';
import { FIRST_REGIONAL_BOSS } from './campaign';
import { advanceCalendar } from './journey';
import {
  attackProfile,
  attackFacesTarget,
  guardFacesAttacker,
  guardImpactCost,
  hasAttackLineOfSight,
  JUMP,
  jumpEvades,
  spendAttack,
  spellUnlocked,
  SPELLS,
  tickCombatEffects,
  tickCombatVitals,
} from './player-combat';
import { AI_SITES, AUREN_SITE } from './encounters';
import {
  newBossMotion,
  stepBoss,
  bossAttackGeometry,
  bossInArena,
  type BossMotion,
} from './regional-boss';
type Actor = {
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
};
type ActiveGather = {
  id: string;
  kind: Gatherable;
  x: number;
  y: number;
  elapsed: number;
  duration: number;
  startHp: number;
  toolUid?: string;
};
type BoarRuntime = {
  id: string;
  actor: Actor;
  pos: Point;
  rest: Point;
  attack: number;
  warn: number;
  mood: 'idle' | 'chase' | 'return';
  target: Point;
  wanderTime: number;
  hitFlashUntil: number;
  homeCache?: { key: string; home?: Point };
  recovery?: { key: string; route: Point[]; home?: Point };
  health: Phaser.GameObjects.Graphics;
  caption: Phaser.GameObjects.Text;
};
export class WorldScene extends Phaser.Scene {
  private hero!: Actor;
  private movementAnimation = new MovementAnimation();
  private combatAnimation = new CombatAnimation();
  private boars = new Map<string, BoarRuntime>();
  private regionalBoss!: Actor;
  private bossMotion!: BossMotion;
  private bossEngaged = false;
  private bossFeedback!: Phaser.GameObjects.Graphics;
  private bossCaption!: Phaser.GameObjects.Text;
  private ward!: Phaser.GameObjects.Graphics;
  private approachLabel!: Phaser.GameObjects.Text;
  private wildlife: (Actor & {
    home: (typeof wildlifeHomes)[number];
    x: number;
    y: number;
    target: { x: number; y: number };
    timer: number;
    phase: number;
  })[] = [];
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private mouseHands = { leftHand: false, rightHand: false };
  private fixtureImages = new Map<string, Phaser.GameObjects.Image>();
  private fixtureShadows = new Map<string, Phaser.GameObjects.Container>();
  private fixtureCacheKey = '';
  private effectiveFixtures = fixtures;
  private fixtureIndex = new SpatialIndex(fixtures);
  private terrain = homeTerrain([]);
  private terrainMasks = new Map<
    Phaser.GameObjects.Image,
    {
      graphics: Phaser.GameObjects.Graphics;
      mask: Phaser.Display.Masks.GeometryMask;
      key: string;
      terrain: ReturnType<typeof homeTerrain>;
      polygons: Point[][];
    }
  >();
  private built = new Map<
    string,
    Phaser.GameObjects.Container | Phaser.GameObjects.Image
  >();
  private ground!: Phaser.GameObjects.Graphics;
  private groundSurface?: Phaser.GameObjects.RenderTexture;
  private preview!: Phaser.GameObjects.Graphics;
  private fire!: Phaser.GameObjects.Graphics;
  private marker!: Phaser.GameObjects.Ellipse;
  private focusRing!: Phaser.GameObjects.Ellipse;
  private gatherIndicator!: Phaser.GameObjects.Container;
  private gatherBar!: Phaser.GameObjects.Graphics;
  private gatherLabel!: Phaser.GameObjects.Text;
  private activeGather: ActiveGather | null = null;
  private gatherFeedback!: GatheringFeedback;
  private activeConstruction: { id: string; startHp: number } | null = null;
  private builtStages = new Map<string, string>();
  private activeAmends: string | null = null;
  private taps = new Set<string>();
  private consume(name: string) {
    const yes = this.taps.has(name);
    this.taps.delete(name);
    return yes;
  }
  get isReady() {
    return this.ready;
  }
  private cooldown = 0;
  private resourceFeedbackUntil = 0;
  private pathFeedbackUntil = 0;
  private jumpTime = 0;
  private facing = { x: 1, y: 0 };
  private hudTime = 0;
  private building: BuildingKind | null = null;
  private lastEra = '';
  private lastClock = 0;
  private lastStarted = false;
  private ready = false;
  private wayfinding: {
    sign: WayfindingSign;
    post: Phaser.GameObjects.Graphics;
    panel: Phaser.GameObjects.Container;
  }[] = [];
  constructor(
    public store: GameStore,
    public ui: GameUI,
  ) {
    super('world');
  }
  private project(x: number, y: number) {
    return { ...this.terrain.project(x, y), depth: iso(x, y).y };
  }
  private maskBehindTerrain(
    actor: {
      image: Phaser.GameObjects.Image;
      shadow?: Phaser.GameObjects.Ellipse | Phaser.GameObjects.Container;
    },
    point: Point,
    flying = false,
  ) {
    const key = `${point.x},${point.y},${flying}`;
    let entry = this.terrainMasks.get(actor.image);
    if (entry?.key === key && entry.terrain === this.terrain) return;
    const p = this.project(point.x, point.y);
    const polygons = flying
      ? []
      : this.terrain
          .occludingPolygons(point)
          .filter(
            (polygon) =>
              Math.max(...polygon.map((v) => v.x)) >= p.x - 100 &&
              Math.min(...polygon.map((v) => v.x)) <= p.x + 100 &&
              Math.max(...polygon.map((v) => v.y)) >= p.y - 160 &&
              Math.min(...polygon.map((v) => v.y)) <= p.y + 40,
          );
    if (!polygons.length) {
      actor.image.clearMask();
      actor.shadow?.clearMask();
      if (actor === this.hero) this.marker?.clearMask();
      if (entry) {
        entry.key = key;
        entry.terrain = this.terrain;
      }
      return;
    }
    if (!entry) {
      const graphics = this.add.graphics().setVisible(false);
      const mask = graphics.createGeometryMask().setInvertAlpha(true);
      entry = { graphics, mask, key, terrain: this.terrain, polygons: [] };
      this.terrainMasks.set(actor.image, entry);
      // Phaser's inverse GeometryMask only supports WebGL. Preserve the same
      // occlusion when AUTO falls back to Canvas, intersecting inverse paths so
      // overlapping terrain polygons cannot cancel each other out.
      mask.preRenderCanvas = (renderer, _object, camera) => {
        const context = renderer.currentContext;
        const transform = context.getTransform();
        const matrix = (
          camera as Phaser.Cameras.Scene2D.Camera & {
            matrix: Phaser.GameObjects.Components.TransformMatrix;
          }
        ).matrix;
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        for (const polygon of this.terrainMasks.get(actor.image)?.polygons ??
          []) {
          context.beginPath();
          context.rect(0, 0, context.canvas.width, context.canvas.height);
          polygon.forEach((vertex, index) => {
            const screen = matrix.transformPoint(
              vertex.x - camera.scrollX,
              vertex.y - camera.scrollY,
            );
            if (!index) context.moveTo(screen.x, screen.y);
            else context.lineTo(screen.x, screen.y);
          });
          context.closePath();
          context.clip('evenodd');
        }
        // Canvas sprite batching may already have installed the sprite's own
        // transform before invoking the mask. Keep that transform, with clipping.
        context.setTransform(transform);
      };
    }
    entry.key = key;
    entry.terrain = this.terrain;
    entry.polygons = polygons;
    entry.graphics.clear();
    for (const polygon of polygons)
      this.poly(
        entry.graphics,
        polygon.flatMap((v) => [v.x, v.y]),
        0xffffff,
      );
    actor.image.setMask(entry.mask);
    actor.shadow?.setMask(entry.mask);
    if (actor === this.hero) this.marker?.setMask(entry.mask);
  }
  private canTraverse(from: Point, to: Point) {
    return this.terrain.canTraverse(from, to, (p) => this.blockedAt(p.x, p.y));
  }
  /** Shared edge-aware routes are also available to local actor steering. */
  findPath(from: Point, to: Point, goalRadius = 0.4) {
    return this.terrain.findPath(from, to, (p) => this.blockedAt(p.x, p.y), {
      step: 0.5,
      goalRadius,
    });
  }
  private syncTerrain() {
    const previous = this.terrain;
    this.terrain = homeTerrain(this.store.state.buildings);
    if (previous === this.terrain) return;
    this.drawGround();
    for (const fixture of fixtures) {
      const p = this.project(fixture.x, fixture.y);
      this.fixtureImages
        .get(fixture.id)
        ?.setPosition(p.x, p.y)
        .setDepth(p.depth);
      this.fixtureShadows
        .get(fixture.id)
        ?.setPosition(p.x, p.y)
        .setDepth(p.depth - 1);
      const image = this.fixtureImages.get(fixture.id);
      if (image)
        this.maskBehindTerrain(
          { image, shadow: this.fixtureShadows.get(fixture.id) },
          fixture,
        );
    }
    for (const label of this.worldLabels) {
      const offset =
        previous.heightAt(label.x, label.y) -
        this.terrain.heightAt(label.x, label.y);
      label.name.y += offset;
      label.subtitle.y += offset;
    }
    for (const { sign, post, panel } of this.wayfinding) {
      const offset =
        previous.heightAt(sign.point.x, sign.point.y) -
        this.terrain.heightAt(sign.point.x, sign.point.y);
      post.y += offset;
      panel.y += offset;
    }
  }
  preload() {
    for (const [kind, sprite] of Object.entries(DEPLETED_SPRITES))
      this.load.image(
        'depleted-' + kind,
        '/assets/world/' + sprite.file + '.png',
      );
    for (const sprite of Object.values(WORLD_SPRITES))
      this.load.image(
        'world-' + sprite.file,
        '/assets/world/' + sprite.file + '.png',
      );
    this.load.image('iron-deposit', '/assets/iron-deposit.png');
    this.load.image('wildlife', '/assets/woodland-wildlife.png');
    this.load.image('villagers', '/assets/villager-skins.png');
    this.load.image('adventurer-walk', '/assets/adventurer-walk.png');
    this.load.image('adventurer-combat', '/assets/adventurer-combat.png');
    this.load.spritesheet('painted', '/assets/painted-atlas.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }
  create() {
    this.terrain = homeTerrain(this.store.state.buildings);
    this.prepareActorFrames('wildlife', [0, 0.5, 1], 2);
    this.prepareActorFrames('adventurer-walk');
    this.prepareActorFrames('adventurer-combat');
    this.prepareActorFrames('villagers', [0, 0.54, 1], 1);
    this.ground = this.add.graphics();
    this.drawGround();
    this.preview = this.add.graphics().setDepth(9999);
    for (const fixture of fixtures) this.drawFixture(fixture);
    this.gatherFeedback = new GatheringFeedback(this);
    for (const fixture of fixtures) {
      const image = this.fixtureImages.get(fixture.id);
      if (image) {
        this.gatherFeedback.register(
          fixture,
          image,
          this.fixtureShadows.get(fixture.id),
        );
        this.maskBehindTerrain(
          { image, shadow: this.fixtureShadows.get(fixture.id) },
          fixture,
        );
      }
    }
    this.drawWayfinding();
    for (const villager of villagers) {
      const actor = this.actor(villager.x, villager.y, 4, 1);
      actor.image
        .setTexture('villagers', String(villager.skin))
        .setName(villager.id)
        .setOrigin(0.5, 1);
      actor.image.setScale(68 / actor.image.frame.realHeight);
      this.addLabel(
        villager.x,
        villager.y,
        villager.name.toUpperCase(),
        villager.role,
        -87,
      );
    }
    this.hero = this.actor(
      this.store.state.player.x,
      this.store.state.player.y,
      4,
      0.17,
    );
    this.hero.image.setName('hero');
    this.setHeroFrame(3, false);
    for (const definition of BOAR_DEFINITIONS) {
      const home = definition.home;
      this.boars.set(definition.id, {
        id: definition.id,
        actor: this.actor(home.x, home.y, 5, 0.19),
        pos: { ...home },
        rest: { ...home },
        target: { ...home },
        attack: 0,
        warn: 0,
        mood: 'idle',
        wanderTime: 0,
        hitFlashUntil: 0,
        health: this.add.graphics(),
        caption: this.add
          .text(0, 0, '', {
            fontFamily: 'Georgia',
            fontSize: '13px',
            color: '#f4e5c6',
            backgroundColor: '#152a24',
            padding: { x: 5, y: 3 },
          })
          .setOrigin(0.5, 1)
          .setResolution(2),
      });
    }
    this.regionalBoss = this.actor(
      FIRST_REGIONAL_BOSS.home.x,
      FIRST_REGIONAL_BOSS.home.y,
      5,
      0.23,
    );
    this.regionalBoss.image.setName('regional-boss').setTint(0xb3a0cf);
    this.bossMotion = newBossMotion(FIRST_REGIONAL_BOSS.home);
    this.bossFeedback = this.add.graphics();
    this.ward = this.add.graphics();
    this.bossCaption = this.add
      .text(0, 0, '', {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#fff0d0',
        backgroundColor: '#211a29e8',
        padding: { x: 6, y: 4 },
      })
      .setResolution(2)
      .setOrigin(0.5, 1);
    const approach = this.project(WOODLAND_APPROACH.x, WOODLAND_APPROACH.y);
    this.approachLabel = this.add
      .text(approach.x, approach.y - 15, 'WOODLAND APPROACH', {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#f1dfb4',
        backgroundColor: '#16261feb',
        padding: { x: 5, y: 3 },
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(approach.depth + 200);
    this.wildlife = wildlifeHomes.map((home, i) => {
      const actor = this.actor(home.x, home.y, 5, 1);
      const frame = { doe: 0, buck: 1, rabbit: 2, fox: 3 }[home.kind];
      const height = { doe: 56, buck: 76, rabbit: 23, fox: 32 }[home.kind];
      actor.image
        .setTexture('wildlife', String(frame))
        .setName(home.id)
        .setOrigin(0.5, 1);
      actor.image.setScale(height / actor.image.frame.realHeight);
      actor.shadow.setSize(
        home.kind === 'rabbit' ? 19 : home.kind === 'fox' ? 35 : 44,
        home.kind === 'rabbit' ? 8 : 15,
      );
      return {
        ...actor,
        home,
        x: home.x,
        y: home.y,
        target: { x: home.x, y: home.y },
        timer: i * 0.8,
        phase: i * 1.7,
      };
    });
    this.marker = this.add
      .ellipse(0, 0, 34, 15, 0xe7c585, 0.13)
      .setStrokeStyle(1, 0xe7c585, 0.5);
    this.focusRing = this.add
      .ellipse(0, 0, 50, 25)
      .setStrokeStyle(1.5, 0xf0d69c, 0.8)
      .setVisible(false);
    this.fire = this.add.graphics();
    this.gatherBar = this.add.graphics();
    this.gatherLabel = this.add
      .text(0, -14, '', {
        fontFamily: 'Arial',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#f5e9bf',
        stroke: '#172820',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.gatherIndicator = this.add
      .container(0, 0, [this.gatherBar, this.gatherLabel])
      .setVisible(false)
      .setDepth(20000);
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
      build: 'B',
      legacy: 'J',
      inventory: 'I',
      map: 'M',
      escape: 'ESC',
    }) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture([
      'UP',
      'DOWN',
      'LEFT',
      'RIGHT',
      'SPACE',
      'W',
      'A',
      'S',
      'D',
      'E',
      'B',
      'J',
      'M',
    ]);
    for (const [name, key] of Object.entries(this.keys))
      key.on('down', () => this.taps.add(name));
    const releaseMouse = (event: MouseEvent) => {
      if (event.button === 0) this.mouseHands.leftHand = false;
      if (event.button === 2) this.mouseHands.rightHand = false;
    };
    const leaveWorld = () => this.resetMouseHands();
    const moveMouse = (event: MouseEvent) => {
      if (
        document.elementFromPoint(event.clientX, event.clientY) !==
        this.game.canvas
      )
        this.resetMouseHands();
    };
    const loseFocus = () => this.resetKeys();
    const changeVisibility = () => {
      if (document.hidden) loseFocus();
    };
    const suppressContextMenu = (event: MouseEvent) => event.preventDefault();
    window.addEventListener('mouseup', releaseMouse);
    window.addEventListener('mousemove', moveMouse);
    window.addEventListener('blur', loseFocus);
    window.addEventListener('pagehide', loseFocus);
    document.addEventListener('visibilitychange', changeVisibility);
    this.game.canvas.addEventListener('pointerleave', leaveWorld);
    this.game.canvas.addEventListener('contextmenu', suppressContextMenu);
    this.events.once('shutdown', () => {
      for (const { mask } of this.terrainMasks.values()) mask.destroy();
      this.terrainMasks.clear();
      window.removeEventListener('mouseup', releaseMouse);
      window.removeEventListener('mousemove', moveMouse);
      window.removeEventListener('blur', loseFocus);
      window.removeEventListener('pagehide', loseFocus);
      document.removeEventListener('visibilitychange', changeVisibility);
      this.game.canvas.removeEventListener('pointerleave', leaveWorld);
      this.game.canvas.removeEventListener('contextmenu', suppressContextMenu);
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (
        pointer.event.target !== this.game.canvas ||
        !this.store.state.started ||
        this.store.state.dead ||
        this.ui.blocked
      )
        return;
      if (!this.building) {
        const hand =
          pointer.button === 0
            ? 'leftHand'
            : pointer.button === 2
              ? 'rightHand'
              : undefined;
        if (hand) {
          this.mouseHands[hand] = true;
          this.taps.add(hand);
        }
        return;
      }
      if (pointer.button === 2) {
        this.building = null;
        this.preview.clear();
        this.resetMouseHands();
        return;
      }
      if (pointer.button !== 0) return;
      pointer.updateWorldPoint(this.cameras.main);
      const point = this.terrain.pick(pointer.worldX, pointer.worldY);
      if (!point) {
        this.ui.toast('Choose level ground, away from cliffs and stairs.');
        return;
      }
      const x = Math.round(point.x),
        y = Math.round(point.y);
      if (!this.validSite(x, y)) {
        this.ui.toast(
          'Choose an open site away from people and existing objects.',
        );
        return;
      }
      const result = this.store.act({
        type: 'build',
        kind: this.building,
        x,
        y,
      });
      if (result.ok) {
        this.building = null;
        this.preview.clear();
        this.syncBuildings();
      }
    });
    this.scale.on('resize', () => this.resize());
    this.cameras.main.setBounds(
      -MAP_HEIGHT * 40 - 250,
      -200,
      (MAP_WIDTH + MAP_HEIGHT) * 40 + 500,
      (MAP_WIDTH + MAP_HEIGHT) * 20 + 550,
    );
    this.resize();
    this.ready = true;
    this.sync();
    this.ui.setReady();
    this.store.listeners.add(() => {
      if (this.ready) this.syncBuildings();
    });
    this.events.once('shutdown', () => {
      this.ready = false;
      this.gatherFeedback.clear();
    });
    this.events.on('sleep', () => {
      this.cancelGathering();
      this.gatherFeedback.clear();
    });
  }
  resetKeys() {
    this.cancelConstruction();
    this.cancelGathering();
    this.taps.clear();
    this.resetMouseHands();
    if (this.keys) Object.values(this.keys).forEach((k) => k.reset());
  }
  private resetMouseHands() {
    this.mouseHands.leftHand = false;
    this.mouseHands.rightHand = false;
    this.taps.delete('leftHand');
    this.taps.delete('rightHand');
  }
  private aimAtPointer() {
    const pointer = this.input.activePointer;
    pointer.updateWorldPoint(this.cameras.main);
    const player = this.project(
      this.store.state.player.x,
      this.store.state.player.y,
    );
    const dx = pointer.worldX - player.x;
    const dy = pointer.worldY - (player.y - 24);
    const length = Math.hypot(dx, dy);
    if (length > 4) this.facing = { x: dx / length, y: dy / length };
  }
  resize() {
    this.cameras.main.setZoom(
      Math.max(
        0.65,
        Math.min(1.15, this.scale.width / 1440, this.scale.height / 850),
      ),
    );
    if (this.hero)
      this.cameras.main.centerOn(this.hero.image.x, this.hero.image.y);
  }
  sync() {
    if (!this.ready) return;
    this.syncTerrain();
    this.lastStarted = this.store.state.started;
    this.lastClock = this.store.state.clock;
    this.activeAmends = null;
    const p = this.store.state.player,
      point = this.project(p.x, p.y);
    this.hero.image.setPosition(point.x, point.y);
    this.hero.shadow.setPosition(point.x, point.y);
    this.maskBehindTerrain(this.hero, p, this.store.state.journey.ascended);
    const savedBoss = this.store.state.campaign.regionalBoss;
    this.bossMotion = newBossMotion(FIRST_REGIONAL_BOSS.home);
    // Resolve a safe home independently of the saved position on every reload.
    // A grandfathered cottage must not trap the return path forever.
    if (this.blockedAt(this.bossMotion.home.x, this.bossMotion.home.y)) {
      for (
        let x = WOODLAND_ARENA.minX + 0.5;
        x <= WOODLAND_ARENA.maxX - 0.5;
        x += 0.5
      ) {
        for (
          let y = WOODLAND_ARENA.minY + 0.5;
          y <= WOODLAND_ARENA.maxY - 0.5;
          y += 0.5
        ) {
          if (!this.blockedAt(x, y)) {
            this.bossMotion = newBossMotion({ x, y });
            break;
          }
        }
        if (!this.blockedAt(this.bossMotion.x, this.bossMotion.y)) break;
      }
    }
    if (!this.blockedAt(savedBoss.x, savedBoss.y)) {
      this.bossMotion.x = savedBoss.x;
      this.bossMotion.y = savedBoss.y;
    }
    Object.assign(savedBoss, { x: this.bossMotion.x, y: this.bossMotion.y });
    this.bossEngaged = false;
    this.drawRegionalBoss();
    for (const runtime of this.boars.values()) {
      const saved = boarById(this.store.state, runtime.id)!;
      runtime.pos = { x: saved.x, y: saved.y };
      runtime.warn = runtime.attack = runtime.wanderTime = 0;
      runtime.hitFlashUntil = 0;
      runtime.mood = 'idle';
      runtime.recovery = undefined;
      const home = this.safeBoarHome(runtime);
      runtime.rest = home ?? { ...saved.home };
      runtime.target = { ...runtime.rest };
      runtime.actor.image.clearTint();
      // Load exactly where the animal was saved. Any living property overlap
      // will attempt a walking recovery after simulation resumes.
      if (saved.hp > 0 && !this.boarCanOccupy(runtime, saved.x, saved.y))
        runtime.mood = 'return';
      this.drawBoar(runtime, false);
    }
    for (const animal of this.wildlife) {
      const home = this.safeWildlifeHome(animal.home);
      animal.x = home.x;
      animal.y = home.y;
      animal.target = { x: animal.x, y: animal.y };
      animal.timer = animal.phase;
      const q = this.project(animal.x, animal.y);
      animal.image.setPosition(q.x, q.y).setDepth(q.depth);
      animal.shadow.setPosition(q.x, q.y).setDepth(q.depth - 0.5);
    }
    this.jumpTime = 0;
    this.movementAnimation.reset();
    this.combatAnimation.reset();
    this.cooldown = 0;
    this.facing = { x: 1, y: 0 };
    this.setHeroFrame(3, false);

    this.cameras.main.centerOn(point.x, point.y);
    this.building = null;
    this.cancelGathering();
    this.gatherFeedback.clear();
    this.gatherFeedback.sync(
      this.store.state.resources,
      this.store.state.clock,
    );
    this.preview.clear();
    this.syncBuildings();
    this.updateWayfinding();
    this.drawMinimap();
    this.resetKeys();
    if (this.lastEra !== this.store.state.era) {
      this.lastEra = this.store.state.era;
      this.drawGround();
    }
  }
  /** Register alpha-trimmed cells without altering the generated source image. */
  private prepareActorFrames(
    key: string,
    columnStops = [0, 0.25, 0.5, 0.75, 1],
    rows = 4,
  ) {
    const texture = this.textures.get(key);
    const source = texture.getSourceImage() as HTMLImageElement;
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d', { willReadFrequently: true })!;
    context.drawImage(source, 0, 0);
    const pixels = context.getImageData(0, 0, source.width, source.height).data;
    const columns = columnStops.length - 1;
    for (let i = 0; i < columns * rows; i++) {
      const x = Math.round(columnStops[i % columns] * source.width);
      const y = Math.round((Math.floor(i / columns) * source.height) / rows);
      const endX = Math.round(columnStops[(i % columns) + 1] * source.width);
      const endY = Math.round(
        ((Math.floor(i / columns) + 1) * source.height) / rows,
      );
      let minX = endX,
        minY = endY,
        maxX = x,
        maxY = y;
      for (let py = y; py < endY; py++) {
        for (let px = x; px < endX; px++) {
          if (pixels[(py * source.width + px) * 4 + 3] > 32) {
            minX = Math.min(minX, px);
            minY = Math.min(minY, py);
            maxX = Math.max(maxX, px);
            maxY = Math.max(maxY, py);
          }
        }
      }
      texture.add(String(i), 0, minX, minY, maxX - minX + 1, maxY - minY + 1);
    }
  }
  private setHeroFrame(
    frame: number,
    flipX: boolean,
    texture = 'adventurer-walk',
  ) {
    const image = this.hero.image;
    image.setTexture(texture, String(frame));
    image
      .setOrigin(0.5, 1)
      .setScale(72 / image.frame.realHeight)
      .setFlipX(flipX);
  }
  private actor(
    x: number,
    y: number,
    frame: number,
    scale: number,
    tint?: number,
  ): Actor {
    const p = this.project(x, y),
      shadow = this.add
        .ellipse(
          p.x,
          p.y,
          frame === 5 ? 55 : 28,
          frame === 5 ? 22 : 12,
          0x071411,
          0.42,
        )
        .setDepth(p.depth - 0.5);
    const image = this.add
      .image(p.x, p.y, 'painted', frame)
      .setOrigin(0.5, frame === 5 ? 0.88 : 0.87)
      .setScale(scale)
      .setDepth(p.depth);
    if (tint) image.setTint(tint);
    return { image, shadow };
  }
  private poly(
    g: Phaser.GameObjects.Graphics,
    points: number[],
    color: number,
    alpha = 1,
  ) {
    g.fillStyle(color, alpha);
    g.beginPath();
    g.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2)
      g.lineTo(points[i], points[i + 1]);
    g.closePath();
    g.fillPath();
  }
  private drawGround() {
    const g = this.ground;
    g.setVisible(true);
    g.clear();
    g.fillGradientStyle(0x213d3b, 0x1e3735, 0x132526, 0x142828, 1);
    g.fillRect(
      -MAP_HEIGHT * 50,
      -300,
      (MAP_WIDTH + MAP_HEIGHT) * 50,
      (MAP_WIDTH + MAP_HEIGHT) * 20 + 800,
    );
    for (let x = 0; x < MAP_WIDTH; x++)
      for (let y = 0; y < MAP_HEIGHT; y++) {
        const p = this.project(x, y),
          r = randomAt(x, y);
        if (water(x, y)) {
          g.lineStyle(1, 0x6a9690, 0.14);
          g.lineBetween(p.x - 22, p.y + 6, p.x + 9, p.y + 6);
          if (r > 0.55) g.lineBetween(p.x + 8, p.y + 14, p.x + 24, p.y + 14);
          continue;
        }
        const shore =
          water(x - 1, y) ||
          water(x + 1, y) ||
          water(x, y - 1) ||
          water(x, y + 1);
        const path = roadAt(x, y);
        const terrain = terrainAt(x, y);
        const base = shore
          ? [0x65725a, 0x737b61, 0x69745a]
          : terrain === 'meadow'
            ? [0x65764a, 0x6d7d50, 0x718052, 0x64764c]
            : terrain === 'upland'
              ? [0x727464, 0x6b705e, 0x7b7c6a, 0x6a715c]
              : terrain === 'wetland'
                ? [0x455e50, 0x526c59, 0x56725a]
                : [0x435c40, 0x496246, 0x4e6647, 0x536b49, 0x465d42];
        this.poly(
          g,
          this.terrain
            .tileCorners(x, y)
            .flatMap(({ screen }) => [screen.x, screen.y]),
          base[Math.floor(r * base.length)],
        );
        if (shore) {
          g.lineStyle(2, 0xa6a57a, 0.3);
          g.lineBetween(p.x - 40, p.y, p.x, p.y + 20);
        }
        const corners = this.terrain.tileCorners(x, y);
        g.lineStyle(1, 0x172f24, 0.13);
        g.lineBetween(
          corners[2].screen.x,
          corners[2].screen.y,
          corners[1].screen.x,
          corners[1].screen.y,
        );
        if (this.terrain.cellAt(x, y)?.stair) continue;
        for (let n = 0; n < 6; n++) {
          const dx = (randomAt(x + n * 7, y + 3) - 0.5) * 54,
            dy = (randomAt(x + 7, y + n * 5) - 0.5) * 20;
          g.fillStyle(path ? 0xb0a17b : 0x9aa96a, 0.18);
          g.fillEllipse(p.x + dx, p.y + dy, 2 + r * 4, 1.1);
          if (!path && n < 2) {
            g.lineStyle(1, 0x93a168, 0.4);
            g.lineBetween(p.x + dx, p.y + dy, p.x + dx + 1, p.y + dy - 4);
          }
          if (!path && terrain === 'meadow' && r > 0.73 && n < 3) {
            g.fillStyle(n % 2 ? 0xc4b5cb : 0xded7a0, 0.8);
            g.fillCircle(p.x + dx, p.y + dy - 3, 1.7);
          }
          if (!path && terrain === 'upland' && n < 2) {
            g.fillStyle(0xa2a18a, 0.45);
            g.fillEllipse(p.x + dx, p.y + dy, 7, 3);
          }
          if (shore && terrain === 'wetland' && n < 3) {
            g.lineStyle(1.5, 0xa8aa70, 0.7);
            g.lineBetween(p.x + dx, p.y + dy, p.x + dx - 2, p.y + dy - 11);
          }
        }
      }
    for (const face of this.terrain.cliffFaces()) {
      this.poly(
        g,
        face.screen.flatMap((p) => [p.x, p.y]),
        face.a.x === face.b.x ? 0x4b5343 : 0x62634e,
      );
      g.lineStyle(1, 0xb2aa87, 0.6);
      g.lineBetween(
        face.screen[0].x,
        face.screen[0].y,
        face.screen[1].x,
        face.screen[1].y,
      );
      g.lineStyle(1, 0x29372d, 0.4);
      const left = face.screen[3],
        right = face.screen[2];
      g.lineBetween(left.x, left.y, right.x, right.y);
    }
    // Working ground is distinct from the surrounding grass, without adding
    // barriers, new parcels or moving any saved world identity.
    for (const patch of [
      {
        points: [
          [18.8, 11.6],
          [22.6, 11.6],
          [22.6, 15],
          [18.8, 15],
        ],
        color: 0x7c7859,
        alpha: 0.72,
      },
      {
        points: [
          [26, 10],
          [33.8, 9.5],
          [34.3, 18.3],
          [26, 18.5],
        ],
        color: 0x77745b,
        alpha: 0.62,
      },
    ])
      this.poly(
        g,
        patch.points.flatMap(([x, y]) => {
          const p = this.project(x, y);
          return [p.x, p.y];
        }),
        patch.color,
        patch.alpha,
      );
    // Continuous world-space strips preserve readable hierarchy at every zoom.
    for (const road of roads) {
      const style = roadPresentation(road);
      for (const edge of [true, false]) {
        const radius = style.radius + (edge ? 0.09 : 0);
        const color = edge ? style.edge : style.color;
        for (let i = 1; i < road.points.length; i++) {
          const start = road.points[i - 1],
            end = road.points[i];
          const length = distance(start, end),
            nx = (-(end.y - start.y) / length) * radius,
            ny = ((end.x - start.x) / length) * radius;
          const steps = Math.ceil(length * 4);
          for (let step = 0; step < steps; step++) {
            const a = {
              x: start.x + ((end.x - start.x) * step) / steps,
              y: start.y + ((end.y - start.y) * step) / steps,
            };
            const b = {
              x: start.x + ((end.x - start.x) * (step + 1)) / steps,
              y: start.y + ((end.y - start.y) * (step + 1)) / steps,
            };
            this.poly(
              g,
              [
                [a.x + nx, a.y + ny],
                [b.x + nx, b.y + ny],
                [b.x - nx, b.y - ny],
                [a.x - nx, a.y - ny],
              ].flatMap(([x, y]) => {
                const p = this.project(x, y);
                return [p.x, p.y];
              }),
              color,
            );
          }
        }
        for (const entry of road.points) {
          const p = this.project(entry.x, entry.y);
          g.fillStyle(color, 1);
          g.fillEllipse(p.x, p.y, radius * 113.14, radius * 56.57);
        }
      }
      // Subtle cart-wheel seams only on the inhabited lanes; trails stay quiet.
      if (style.kind === 'village') {
        g.lineStyle(1, 0xd3c293, 0.18);
        for (let i = 1; i < road.points.length; i++) {
          const a = this.project(road.points[i - 1].x, road.points[i - 1].y),
            b = this.project(road.points[i].x, road.points[i].y);
          g.lineBetween(a.x, a.y, b.x, b.y);
        }
      }
    }
    // Step edges follow the same continuous ramp used for movement and picking.
    for (let x = 35.5; x <= 37.5; x += 0.25) {
      if (!this.terrain.cellAt(36, 10)?.stair) break;
      const a = this.project(x, 8.51),
        b = this.project(x, 12.49);
      g.lineStyle(2, 0x363f34, 0.8);
      g.lineBetween(a.x, a.y + 1, b.x, b.y + 1);
      g.lineStyle(1, 0xc2b48f, 0.85);
      g.lineBetween(a.x, a.y, b.x, b.y);
    }
    const hearth = fixtures.find((f) => f.kind === 'camp')!;
    const center = this.project(hearth.x, hearth.y);
    g.lineStyle(1, 0xc1af78, 0.25);
    g.strokeEllipse(center.x, center.y, 125, 62);
    g.setDepth(-10000);
    // Rasterize static terrain once instead of submitting thousands of grass
    // and road commands again on every moving frame.
    const left = -MAP_HEIGHT * 40 - 80,
      top = -300;
    this.groundSurface?.destroy();
    this.groundSurface = this.add
      .renderTexture(
        left,
        top,
        (MAP_WIDTH + MAP_HEIGHT) * 40 + 160,
        (MAP_WIDTH + MAP_HEIGHT) * 20 + 800,
      )
      .setOrigin(0, 0)
      .setDepth(-10000);
    this.groundSurface.draw(g, -left, -top);
    g.setVisible(false);
  }
  private groundShadow(
    x: number,
    y: number,
    width: number,
    height: number,
    depth = y,
  ) {
    return this.add
      .container(x, y, [
        this.add.ellipse(0, 0, width, height, 0x11221a, 0.13),
        this.add.ellipse(0, 0, width * 0.72, height * 0.72, 0x11221a, 0.1),
      ])
      .setDepth(depth - 1);
  }
  private drawWayfinding() {
    this.wayfinding = WAYFINDING_SIGNS.map((sign) => {
      const p = this.project(sign.point.x, sign.point.y);
      const post = this.add.graphics().setPosition(p.x, p.y).setDepth(p.depth);
      post.fillStyle(0x17251b, 0.25);
      post.fillEllipse(1, 1, 25, 10);
      post.fillStyle(0x5f452c, 1);
      post.fillRect(-3, -37, 6, 37);
      post.fillStyle(0x9b794d, 1);
      post.fillRoundedRect(-20, -40, 40, 14, 2);
      post.lineStyle(1, 0xd0ae70, 0.7);
      post.strokeRoundedRect(-20, -40, 40, 14, 2);
      const height = sign.entries.length * 24 + 18;
      const board = this.add.graphics();
      board.fillStyle(0x14291f, 0.97);
      board.fillRoundedRect(-122, -height, 244, height, 3);
      board.lineStyle(1, 0xab9565, 0.9);
      board.strokeRoundedRect(-122, -height, 244, height, 3);
      const texts = sign.entries.map((entry, index) => {
        const a = this.project(sign.junction.x, sign.junction.y),
          b = this.project(entry.next.x, entry.next.y);
        const len = Math.hypot(b.x - a.x, b.y - a.y),
          dx = (b.x - a.x) / len,
          dy = (b.y - a.y) / len;
        const cx = -106,
          cy = -height + 21 + index * 24;
        board.lineStyle(2, 0xe5cca0, 1);
        board.lineBetween(cx - dx * 7, cy - dy * 7, cx + dx * 7, cy + dy * 7);
        board.lineBetween(
          cx + dx * 7,
          cy + dy * 7,
          cx + dx * 2 - dy * 4,
          cy + dy * 2 + dx * 4,
        );
        board.lineBetween(
          cx + dx * 7,
          cy + dy * 7,
          cx + dx * 2 + dy * 4,
          cy + dy * 2 - dx * 4,
        );
        return this.add
          .text(-89, cy, entry.label, {
            fontFamily: 'Georgia',
            fontSize: '13px',
            color: '#f1e4c6',
          })
          .setResolution(2)
          .setOrigin(0, 0.5);
      });
      const panel = this.add
        .container(p.x, p.y - 46, [board, ...texts])
        .setDepth(p.depth + 490)
        .setVisible(false)
        .setName('sign-' + sign.id);
      return { sign, post, panel };
    });
  }
  private updateWayfinding() {
    const s = this.store.state;
    const nearest = [...this.wayfinding]
      .filter(({ sign }) => signVisibleAt(sign, s.buildings))
      .sort(
        (a, b) =>
          distance(a.sign.point, s.player) - distance(b.sign.point, s.player),
      )[0];
    for (const entry of this.wayfinding) {
      const visible = signVisibleAt(entry.sign, s.buildings);
      entry.post.setVisible(visible);
      const ground = this.project(entry.sign.point.x, entry.sign.point.y);
      entry.panel
        .setPosition(ground.x, ground.y - 46)
        .setScale(1 / this.cameras.main.zoom)
        .setVisible(
          visible &&
            entry === nearest &&
            distance(entry.sign.point, s.player) < 3.7 &&
            !this.ui.blocked,
        );
      if (entry.panel.visible) {
        const heroBounds = this.hero.image.getBounds();
        const gap = 10 / this.cameras.main.zoom;
        const clearance = new Phaser.Geom.Rectangle(
          heroBounds.x - gap,
          heroBounds.y - gap,
          heroBounds.width + gap * 2,
          heroBounds.height + gap * 2,
        );
        // Container.getBounds() sees text, but not the drawn Graphics board.
        const boardHeight = entry.sign.entries.length * 24 + 18;
        const boardBounds = new Phaser.Geom.Rectangle(
          entry.panel.x - 122 * entry.panel.scaleX,
          entry.panel.y - boardHeight * entry.panel.scaleY,
          244 * entry.panel.scaleX,
          boardHeight * entry.panel.scaleY,
        );
        if (Phaser.Geom.Intersects.RectangleToRectangle(boardBounds, clearance))
          entry.panel.y = Math.min(entry.panel.y, clearance.top);
      }
    }
  }
  private drawFixture(f: Fixture) {
    const p = this.project(f.x, f.y);
    if (f.kind === 'iron') {
      this.fixtureShadows.set(
        f.id,
        this.groundShadow(p.x, p.y, 76, 32, p.depth),
      );
      this.fixtureImages.set(
        f.id,
        this.add
          .image(p.x, p.y, 'iron-deposit')
          .setDisplaySize(96, 96)
          .setOrigin(0.5, 0.71)
          .setDepth(p.depth)
          .setName('fixture-' + f.id),
      );
      return;
    }
    const sprite = WORLD_SPRITES[f.kind];
    if (sprite) {
      if (sprite.groundShadow) {
        const [width, height] = sprite.groundShadow;
        this.fixtureShadows.set(
          f.id,
          this.groundShadow(p.x, p.y, width, height, p.depth),
        );
      }
      const image = this.add
        .image(p.x, p.y, 'world-' + sprite.file)
        .setOrigin(sprite.originX ?? 0.5, sprite.originY)
        .setDepth(p.depth)
        .setName('fixture-' + f.id);
      image.setScale(sprite.width / image.frame.realWidth);
      this.fixtureImages.set(f.id, image);
      if (sprite.label)
        this.addLabel(
          f.x,
          f.y,
          sprite.label[0],
          sprite.label[1],
          sprite.labelOffset ?? -80,
          f.id,
        );
      return;
    }
    const frame =
      f.kind === 'tree'
        ? 0
        : f.kind === 'rock'
          ? 1
          : f.kind === 'cottage'
            ? 2
            : 3;
    const grounding = ATLAS_GROUNDING[frame];
    const width = 512 * f.scale;
    this.fixtureShadows.set(
      f.id,
      this.groundShadow(
        p.x,
        p.y,
        width * grounding.shadow[0],
        width * grounding.shadow[1],
        p.depth,
      ),
    );
    this.fixtureImages.set(
      f.id,
      this.add
        .image(p.x, p.y, 'painted', frame)
        .setOrigin(grounding.originX, grounding.originY)
        .setScale(f.scale)
        .setDepth(p.depth)
        .setName('fixture-' + f.id),
    );
  }
  private worldLabels: {
    owner?: string;
    x: number;
    y: number;
    name: Phaser.GameObjects.Text;
    subtitle: Phaser.GameObjects.Text;
  }[] = [];
  private addLabel(
    x: number,
    y: number,
    name: string,
    subtitle: string,
    offset: number,
    owner?: string,
  ) {
    const p = this.project(x, y);
    const heading = this.add
      .text(p.x, p.y + offset, name, {
        fontFamily: 'Georgia',
        fontSize: '14px',
        color: '#f3e8c9',
        backgroundColor: '#16261feb',
        padding: { x: 6, y: 4 },
        align: 'center',
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(p.depth + 500)
      .setVisible(false);
    const detail = this.add
      .text(p.x, p.y + offset + 23, subtitle, {
        fontFamily: 'Arial',
        fontSize: '12px',
        color: '#d4dfbe',
        backgroundColor: '#16261feb',
        padding: { x: 5, y: 3 },
      })
      .setResolution(2)
      .setOrigin(0.5)
      .setDepth(p.depth + 500)
      .setVisible(false);
    this.worldLabels.push({ x, y, name: heading, subtitle: detail, owner });
  }
  private updateWorldLabels() {
    const p = this.store.state.player;
    const target = this.nearest();
    const inverseZoom = 1 / this.cameras.main.zoom;
    const visible: Phaser.Geom.Rectangle[] = [];
    const nearby = [...this.worldLabels].sort(
      (a, b) =>
        Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y),
    );
    for (const label of nearby) {
      label.name.setScale(inverseZoom);
      label.subtitle.setScale(inverseZoom);
      label.subtitle.y =
        label.name.y +
        (label.name.displayHeight + label.subtitle.displayHeight) / 2 +
        2 * inverseZoom;
      label.name.setVisible(false);
      label.subtitle.setVisible(false);
      if (label.owner && !this.fixtureImages.get(label.owner)?.visible)
        continue;
      const distance = Math.hypot(label.x - p.x, label.y - p.y);
      if (distance > 4.5 || visible.length >= 3) continue;
      const bounds = Phaser.Geom.Rectangle.Clone(label.name.getBounds());
      Phaser.Geom.Rectangle.Inflate(bounds, 10 * inverseZoom, 20 * inverseZoom);
      if (
        visible.some((other) =>
          Phaser.Geom.Intersects.RectangleToRectangle(bounds, other),
        )
      )
        continue;
      label.name.setVisible(true);
      label.subtitle.setVisible(
        !!target && Math.hypot(label.x - target.x, label.y - target.y) < 0.1,
      );
      visible.push(bounds);
    }
  }
  private syncBuildings() {
    const s = this.store.state;
    const active = new Set(this.mapFixtures().map((f) => f.id));
    for (const [id, image] of this.fixtureImages) {
      image.setVisible(active.has(id));
      this.fixtureShadows.get(id)?.setVisible(active.has(id));
    }
    for (const [id, obj] of this.built)
      if (!s.buildings.some((b) => b.id === id)) {
        obj.destroy();
        this.built.delete(id);
      }
    for (const b of s.buildings) {
      let obj = this.built.get(b.id);
      const stage = b.kind === 'field' ? cropStage(s, b) : constructionStage(b);
      if (obj && this.builtStages.get(b.id) !== stage) {
        obj.destroy();
        this.built.delete(b.id);
        obj = undefined;
      }
      const p = this.project(b.x, b.y);
      if (!obj) {
        if (b.kind === 'cottage' && b.construction) {
          const g = this.add.graphics();
          this.poly(g, [0, -25, 50, 0, 0, 25, -50, 0], 0x76624d);
          g.lineStyle(4, 0xb3a184);
          g.strokePoints(
            [
              { x: 0, y: -25 },
              { x: 50, y: 0 },
              { x: 0, y: 25 },
              { x: -50, y: 0 },
            ],
            true,
          );
          if (stage !== 'foundation') {
            g.lineStyle(5, 0x96704c);
            for (const [x, y] of [
              [0, -25],
              [50, 0],
              [0, 25],
              [-50, 0],
            ])
              g.lineBetween(x, y, x, y - 48);
            g.strokePoints(
              [
                { x: 0, y: -73 },
                { x: 50, y: -48 },
                { x: 0, y: -23 },
                { x: -50, y: -48 },
              ],
              true,
            );
          }
          if (stage === 'walls' || stage === 'roof') {
            this.poly(g, [-48, -2, -48, -37, 0, -13, 0, 23], 0xb4a080);
            this.poly(g, [0, 23, 0, -13, 48, -37, 48, -2], 0x95856b);
            g.fillStyle(0x493c30);
            g.fillRect(13, -4, 15, 20);
          }
          if (stage === 'roof') {
            this.poly(g, [-55, -46, 0, -84, 55, -46, 0, -18], 0xa48d53);
            g.lineStyle(3, 0xd1bc86);
            for (let i = 0; i < 3; i++) {
              g.lineBetween(-56 + i * 7, 12 - i * 3, -56 + i * 7, -54 - i * 3);
              g.lineBetween(-56, -i * 15, -37, -10 - i * 15);
            }
          }
          obj = this.add.container(p.x, p.y, [g]).setDepth(p.depth);
        } else if (b.kind === 'cottage') {
          const grounding = ATLAS_GROUNDING[2];
          const width = 512 * 0.35;
          const shadow = this.groundShadow(
            0,
            0,
            width * grounding.shadow[0],
            width * grounding.shadow[1],
          );
          const cottage = this.add
            .image(0, 0, 'painted', 2)
            .setScale(0.35)
            .setOrigin(grounding.originX, grounding.originY);
          obj = this.add
            .container(p.x, p.y, [shadow, cottage])
            .setDepth(p.depth);
        } else {
          const g = this.add.graphics();
          if (b.kind === 'field') {
            this.poly(g, [0, -26, 52, 0, 0, 26, -52, 0], 0x5e462c);
            for (let i = -2; i <= 2 && stage !== 'soil'; i++)
              for (let j = -2; j <= 2; j++) {
                const k = iso(i * 0.23, j * 0.23);
                const height = stage === 'sprouts' ? 4 : 12;
                g.lineStyle(2, stage === 'ripe' ? 0xb8a85d : 0x759b52);
                g.lineBetween(k.x, k.y, k.x, k.y - height);
                g.fillStyle(stage === 'ripe' ? 0xd9c779 : 0x91b66d);
                g.fillEllipse(
                  k.x,
                  k.y - height + 2,
                  4,
                  stage === 'sprouts' ? 3 : 8,
                );
              }
          } else {
            this.poly(g, [-25, 0, 0, -13, 26, 0, 0, 15], 0x77736a);
            g.fillStyle(0x7f7161);
            g.fillRoundedRect(-15, -43, 30, 40, 5);
            g.fillStyle(0x322e29);
            g.fillEllipse(0, -22, 19, 20);
            g.fillStyle(0xfa9f43);
            g.fillEllipse(0, -19, 11, 15);
            g.lineStyle(3, 0xb79d71);
            g.lineBetween(-23, -6, 23, -6);
          }
          obj = this.add.container(p.x, p.y, [g]).setDepth(p.depth);
        }
        this.built.set(b.id, obj);
        this.builtStages.set(b.id, stage);
      }
      obj.setPosition(p.x, p.y).setDepth(p.depth);
      obj.setAlpha(0.6 + b.condition * 0.004);
    }
  }
  beginBuild(kind: BuildingKind) {
    this.cancelConstruction();
    this.resetMouseHands();
    this.building = kind;
  }
  private mapFixtures() {
    const key = JSON.stringify(
      this.store.state.buildings.map(({ id, x, y }) => [id, x, y]),
    );
    if (key !== this.fixtureCacheKey) {
      this.fixtureCacheKey = key;
      this.effectiveFixtures = fixturesForBuildings(this.store.state.buildings);
      this.fixtureIndex = new SpatialIndex(this.effectiveFixtures);
    }
    return this.effectiveFixtures;
  }
  private blockedAt(x: number, y: number, ignore?: string) {
    if (water(x, y)) return true;
    if (this.wardBlocks(x, y)) return true;
    this.mapFixtures();
    if (
      this.fixtureIndex
        .query(x, y, 0.8)
        .some(
          (f) =>
            f.id !== ignore &&
            f.kind !== 'camp' &&
            distance({ x, y }, f) < fixtureRadius(f),
        )
    )
      return true;
    return this.store.state.buildings.some(
      (b) =>
        b.kind !== 'field' && distance({ x, y }, b) < BUILDING_COLLISION_RADIUS,
    );
  }
  private validSite(x: number, y: number) {
    return (
      !staticPlacementBlocked(x, y, this.store.state.buildings) &&
      (!this.building ||
        !buildingOverlapsLivingWildlife(
          this.building,
          { x, y },
          this.store.state.boars,
        )) &&
      distance({ x, y }, this.store.state.player) > 1
    );
  }
  private nearest() {
    const p = this.store.state.player;
    // If a saved property shares a remains position, collect usable loot first.
    // A full satchel must still allow opening the cottage to make room.
    const remainsHaveRoom = !resourceOutputFailure(this.store.state.inventory, {
      meat: 3,
      hide: 2,
    });
    return [
      ...this.mapFixtures().map((f) => ({ ...f, type: f.kind })),
      ...this.store.state.buildings.map((b) => ({ ...b, type: b.kind })),
      { id: 'woodland-approach', type: 'bossApproach', ...WOODLAND_APPROACH },
      { id: 'mountain-works', type: 'worksApproach', ...WORKS_SITE },
      { id: 'trader', kind: 'stall', type: 'trader', ...trader, scale: 1 },
      { id: 'grower', kind: 'cottage', type: 'grower', ...grower, scale: 1 },
      ...this.store.state.boars
        .filter((boar) => boar.hp <= 0 && !boar.looted)
        .map((boar) => ({
          id: boar.id,
          kind: 'boarRemains',
          type: 'boarRemains',
          x: boar.x,
          y: boar.y,
          scale: 1,
        })),
    ]
      .filter(
        (t) =>
          distance(t, p) <
            ('construction' in t && t.construction ? 2.001 : 1.7) &&
          this.terrain.canTraverse(p, t),
      )
      .sort(
        (a, b) =>
          distance(a, p) - distance(b, p) ||
          Number(remainsHaveRoom && b.type === 'boarRemains') -
            Number(remainsHaveRoom && a.type === 'boarRemains'),
      )[0];
  }
  private startGather(
    target: { id: string; x: number; y: number },
    kind: Gatherable,
  ) {
    if (this.activeGather?.id === target.id) return;
    this.cancelConstruction();
    if ((this.store.state.resources[target.id] ?? 0) > this.store.state.clock) {
      this.ui.toast('This resource needs time to recover.');
      return;
    }
    this.activeGather = {
      id: target.id,
      kind,
      x: target.x,
      y: target.y,
      elapsed: 0,
      duration: gatherDuration(this.store.state, kind),
      startHp: this.store.state.player.hp,
      toolUid: gatheringTool(this.store.state, kind)?.uid,
    };
    const p = this.project(
      this.store.state.player.x,
      this.store.state.player.y,
    );
    const t = this.project(target.x, target.y);
    const length = Math.hypot(t.x - p.x, t.y - p.y);
    if (length)
      this.facing = { x: (t.x - p.x) / length, y: (t.y - p.y) / length };
    this.ui.toast(
      'Gathering ' +
        (kind === 'wood' ? 'timber' : kind) +
        '. Stay close to finish.',
    );
  }
  private cancelGathering(message?: string) {
    if (!this.activeGather) return;
    this.activeGather = null;
    this.hero?.image.setAngle(0);
    this.gatherIndicator?.setVisible(false);
    if (message) this.ui.toast(message);
  }
  private updateGathering(dt: number) {
    const work = this.activeGather;
    if (!work) return;
    const s = this.store.state;
    if (
      distance(s.player, work) > 1.7 ||
      !this.terrain.canTraverse(s.player, work) ||
      s.player.hp < work.startHp ||
      gatheringTool(s, work.kind)?.uid !== work.toolUid ||
      s.dead ||
      this.ui.blocked ||
      this.jumpTime > 0
    ) {
      this.cancelGathering('Gathering interrupted.');
      return;
    }
    const beat = gatherBeat(work.kind);
    const previousBeat = Math.floor(work.elapsed / beat);
    work.elapsed = Math.min(work.duration, work.elapsed + dt);
    const p = this.project(work.x, work.y);
    const currentBeat = Math.floor(work.elapsed / beat);
    if (currentBeat > previousBeat)
      this.gatherFeedback.burst(
        work.kind,
        p.x,
        p.y,
        currentBeat,
        false,
        p.depth,
      );
    const lean = Math.sin((work.elapsed / beat) * Math.PI * 2);
    const direction = this.facing.x < 0 ? -1 : 1;
    this.hero.image.setAngle(direction * (2 + lean * 3));
    this.hero.image.y += (1 + lean) * 1.5;
    const ratio = work.elapsed / work.duration;
    this.gatherIndicator
      .setPosition(p.x, p.y - 62)
      .setScale(1 / this.cameras.main.zoom)
      .setVisible(true);
    this.gatherBar.clear();
    this.gatherBar.fillStyle(0x172820, 0.9);
    this.gatherBar.fillRoundedRect(-34, -4, 68, 8, 3);
    this.gatherBar.fillStyle(0xd8bd6d, 1);
    this.gatherBar.fillRoundedRect(-32, -2, 64 * ratio, 4, 2);
    this.gatherLabel.setText(
      gatherLabel(work.kind) +
        ' ' +
        Math.ceil(Math.max(0, work.duration - work.elapsed)) +
        's',
    );
    if (work.elapsed < work.duration) return;
    const result = this.store.act({
      type: 'gather',
      kind: work.kind,
      id: work.id,
    });
    this.activeGather = null;
    this.hero.image.setAngle(0);
    this.gatherIndicator.setVisible(false);
    if (!result.ok) return;
    if (work.kind === 'wood')
      this.gatherFeedback.finishTree(
        work.id,
        this.project(s.player.x, s.player.y).x,
      );
    this.gatherFeedback.burst(
      work.kind,
      p.x,
      p.y,
      currentBeat + 1,
      true,
      p.depth,
    );
    this.gatherFeedback.sync(result.state.resources, result.state.clock);
    this.floatText(
      work.x,
      work.y,
      '+ ' + (work.kind === 'wood' ? 'timber' : work.kind),
      0xe2d197,
    );
  }
  private cancelConstruction(message?: string) {
    if (!this.activeConstruction) return;
    this.activeConstruction = null;
    this.gatherIndicator?.setVisible(false);
    if (message) this.ui.toast(message);
  }
  private updateConstruction(dt: number) {
    const work = this.activeConstruction;
    if (!work) return;
    const s = this.store.state;
    const site = s.buildings.find((b) => b.id === work.id);
    if (
      !site?.construction ||
      s.dead ||
      this.ui.blocked ||
      s.player.hp < work.startHp ||
      this.jumpTime > 0 ||
      distance(s.player, site) > 2
    ) {
      this.cancelConstruction(
        'Construction paused. Press E near the site to resume.',
      );
      return;
    }
    const result = this.store.act({
      type: 'workConstruction',
      id: site.id,
      seconds: dt,
    });
    const project = result.state.buildings.find(
      (b) => b.id === work.id,
    )?.construction;
    if (!result.ok || !project) {
      this.cancelConstruction();
      return;
    }
    const p = this.project(site.x, site.y);
    const duration = constructionDuration(site.kind);
    this.gatherIndicator
      .setPosition(p.x, p.y - (site.kind === 'cottage' ? 110 : 62))
      .setScale(1 / this.cameras.main.zoom)
      .setVisible(true);
    this.gatherBar.clear();
    this.gatherBar.fillStyle(0x172820, 0.9);
    this.gatherBar.fillRoundedRect(-34, -4, 68, 8, 3);
    this.gatherBar.fillStyle(0xd8bd6d, 1);
    this.gatherBar.fillRoundedRect(
      -32,
      -2,
      (64 * project.workSeconds) / duration,
      4,
      2,
    );
    this.gatherLabel.setText(
      'Building ' +
        site.kind +
        ' · ' +
        Math.ceil(duration - project.workSeconds) +
        's',
    );
  }
  interact() {
    if (this.ui.blocked || this.store.state.dead || this.building) return;
    const target = this.nearest();
    const state = this.store.state;
    if (
      state.campaign.age === 'intelligence' &&
      ((state.campaign.finalThreshold &&
        distance(state.player, AUREN_SITE) < 2) ||
        (!state.campaign.finalThreshold &&
          AI_SITES.some((site) => distance(state.player, site) < 2)))
    ) {
      this.ui.campaignMenu();
      return;
    }
    if (!target) {
      this.ui.toast('Move closer to a resource, trader, field, or hearth.');
      return;
    }
    const construction = state.buildings.find(
      (b) => b.id === target.id && b.construction,
    );
    if (construction) {
      this.cancelGathering();
      this.activeAmends = null;
      this.activeConstruction = {
        id: construction.id,
        startHp: state.player.hp,
      };
      this.ui.toast(
        'Building ' +
          construction.kind +
          '. Stay still to work; E resumes after interruption.',
      );
      return;
    }
    if (target.type === 'bossApproach') {
      if (this.store.state.campaign.regionalBoss.hp <= 0) {
        this.ui.toast(
          'The woodland approach is free. Your family retains the stamina boon.',
        );
      } else if (!bossInArena(state.player)) {
        this.ui.toast(
          'Step into the woodland clearing to challenge the Veyr-bound boar.',
        );
      } else this.beginRegionalEncounter();
      return;
    }
    if (target.type === 'worksApproach') {
      if (this.store.state.campaign.regionalBoss.hp <= 0)
        this.ui.campaignMenu();
      else
        this.ui.toast(
          'Veyr’s woodland anchor seals this approach. Defeat the Veyr-bound boar.',
        );
      return;
    }
    const resource = RESOURCE_KINDS[target.type];
    if (resource) this.startGather(target, resource);
    else if (target.type === 'trader' || target.id === 'market')
      this.ui.trade();
    else if (target.type === 'grower') {
      this.ui.toast(
        this.store.state.relations.trust <= 0
          ? 'Mira: We look after one another here. Make amends with Toren before asking for help.'
          : 'Mira: Buy grain from Toren, plant a field with B, then return with E when the crop is ready.',
      );
    } else if (target.type === 'camp') {
      if (this.safe()) this.ui.camp();
      else this.ui.toast('The boar is too close. Find safety before resting.');
    } else if (target.type === 'field')
      this.store.act({ type: 'harvest', id: target.id });
    else if (target.type === 'boarRemains')
      this.store.act({ type: 'harvestRemains', id: target.id });
    else if (
      ['forge', 'smelter', 'tanningRack', 'workbench', 'grindstone'].includes(
        target.type,
      )
    )
      this.ui.crafting(target.type);
    else if (target.type === 'ruin') this.ui.campaignMenu();
    else if (target.type === 'cottage') {
      if (
        this.store.state.buildings.some(
          (b) => b.id === target.id && b.kind === 'cottage',
        )
      )
        this.ui.storage(target.id);
      else
        this.ui.toast(
          'This cottage belongs to villagers. Press B to build your own cottage for storage.',
        );
    } else
      this.ui.toast(
        target.type === 'forge'
          ? 'The hearth burns. Metalworking is part of your legacy.'
          : 'A shelter against the years. Your family belongs here.',
      );
  }
  private floatText(x: number, y: number, message: string, color: number) {
    const p = this.project(x, y),
      text = this.add
        .text(p.x, p.y - 40, message, {
          fontFamily: 'Arial',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#' + color.toString(16),
          stroke: '#172820',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(20000);
    this.tweens.add({
      targets: text,
      y: text.y - 40,
      alpha: 0,
      duration: 1100,
      onComplete: () => text.destroy(),
    });
  }
  safe() {
    return safeToSleep(this.store.state.player, [
      ...this.store.state.boars,
      { ...this.bossMotion, hp: this.store.state.campaign.regionalBoss.hp },
    ]);
  }
  beginAmends(id: string) {
    this.activeAmends = id;
    this.ui.toast(
      'Stay beside the affected household while helping with recovery. Moving interrupts the work.',
    );
  }
  private attack(hand: 'rightHand' | 'leftHand' = 'rightHand') {
    const s = this.store.state;
    if (this.cooldown > 0) return;
    const profile = attackProfile(s, hand);
    const { magic, range, damage } = profile;
    if (this.activeGather) this.cancelGathering('Gathering interrupted.');
    if (profile.spell === 'ward') {
      const unavailable =
        s.combatEffects.ward > 0 ||
        !spellUnlocked(s, 'ward') ||
        s.player.mana < profile.cost;
      if (unavailable && this.time.now < this.resourceFeedbackUntil) return;
      const result = this.store.act({ type: 'castWard', hand });
      if (result.ok) {
        this.cooldown = profile.cooldown;
        this.floatText(s.player.x, s.player.y, 'Ward ready', 0x9adbea);
      } else this.resourceFeedbackUntil = this.time.now + 1200;
      return;
    }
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
    const ahead = (target: { x: number; y: number }) =>
      attackFacesTarget(s.player, this.facing, target, profile, (p) =>
        this.project(p.x, p.y),
      );
    const targetsBoss =
      s.campaign.regionalBoss.hp > 0 &&
      bossInArena(s.player) &&
      distance(s.player, this.bossMotion) < range &&
      ahead(this.bossMotion);
    const targetsBoar = [...this.boars.values()]
      .filter(
        (runtime) =>
          boarById(s, runtime.id)!.hp > 0 &&
          distance(s.player, runtime.pos) < range &&
          ahead(runtime.pos),
      )
      .sort(
        (a, b) =>
          distance(s.player, a.pos) - distance(s.player, b.pos) ||
          a.id.localeCompare(b.id),
      )[0];
    const npcTarget = villagers
      .filter((npc) => distance(s.player, npc) < range && ahead(npc))
      .sort((a, b) => distance(s.player, a) - distance(s.player, b))[0];
    const target = targetsBoss
      ? this.bossMotion
      : targetsBoar
        ? targetsBoar.pos
        : npcTarget;
    const pathBlocked =
      target && !hasAttackLineOfSight(s.player, target, s.buildings);
    if (
      targetsBoss &&
      !pathBlocked &&
      !this.bossEngaged &&
      !this.beginRegionalEncounter()
    )
      return;
    if (!spendAttack(s, profile)) return;
    this.cooldown = profile.cooldown;
    const direction = this.movementAnimation.sample(
      0,
      0,
      this.facing.x,
      this.facing.y,
      false,
    );
    this.combatAnimation.start(
      magic,
      direction.frame >= 8,
      direction.flipX,
      profile.cooldown,
    );
    const p = this.project(s.player.x, s.player.y),
      effect = this.add.graphics().setDepth(p.depth + 300);
    if (magic) {
      effect.fillStyle(0xffb34f, 0.15);
      effect.fillCircle(p.x, p.y - 24, 44);
      effect.lineStyle(3, 0xf5c178, 0.8);
      effect.strokeCircle(p.x, p.y - 24, 26);
    } else {
      const a = Math.atan2(this.facing.y, this.facing.x);
      effect.lineStyle(4, 0xf3deb1, 0.85);
      effect.beginPath();
      effect.arc(p.x, p.y - 18, 42, a - 0.9, a + 0.9);
      effect.strokePath();
    }
    this.tweens.add({
      targets: effect,
      alpha: 0,
      duration: 250,
      onComplete: () => effect.destroy(),
    });
    if (pathBlocked) {
      if (this.time.now >= this.pathFeedbackUntil) {
        this.ui.toast('Path blocked. Find a clear line to your target.');
        this.pathFeedbackUntil = this.time.now + 1200;
      }
      this.store.emit();
      return;
    }
    if (targetsBoss) {
      const result = this.store.act({
        type: 'damageRegionalBoss',
        amount: damage,
        magic,
        spell: profile.spell,
      });
      if (result.ok) {
        this.floatText(
          this.bossMotion.x,
          this.bossMotion.y,
          String(damage),
          magic ? 0xffba5d : 0xf2e4c3,
        );
        if (result.state.campaign.regionalBoss.hp <= 0) {
          this.bossEngaged = false;
          const saved = this.store.save();
          this.ui.toast(
            saved
              ? 'Woodland liberated! +10 maximum stamina · +20 coin · +4 timber · +2 iron ore. Progress saved.'
              : `Woodland liberated. ${this.store.message} Keep this session open and retry Save.`,
          );
        }
        this.drawRegionalBoss();
      }
    } else if (targetsBoar) {
      const result = this.store.act({
        type: 'damageBoar',
        id: targetsBoar.id,
        amount: damage,
        magic,
        spell: profile.spell,
      });
      if (!result.ok) return;
      this.floatText(
        targetsBoar.pos.x,
        targetsBoar.pos.y,
        String(damage),
        magic ? 0xffba5d : 0xf2e4c3,
      );
      targetsBoar.hitFlashUntil = this.time.now + 100;
      this.drawBoar(targetsBoar, false);
    } else {
      if (npcTarget) {
        const result = this.store.act({
          type: 'harmNpc',
          name: npcTarget.name,
        });
        if (result.ok)
          this.floatText(
            npcTarget.x,
            npcTarget.y,
            'Injury recorded · Trust −30',
            0xf2a497,
          );
      }
    }
    this.store.emit();
  }
  private wardBlocks(x: number, y: number) {
    const s = this.store.state;
    return (
      s.campaign.regionalBoss.hp > 0 &&
      x >= WORKS_WARD.minX &&
      x <= WORKS_WARD.maxX &&
      y >= WORKS_WARD.minY &&
      y <= WORKS_WARD.maxY
    );
  }
  private beginRegionalEncounter() {
    if (this.bossEngaged) return true;
    if (!this.store.saveCheckpoint()) {
      this.ui.toast(this.store.message);
      return false;
    }
    this.bossEngaged = true;
    this.ui.toast(
      'Veyr-bound boar: step aside from its charge and strike during recovery. Checkpoint saved.',
    );
    return true;
  }
  private updateRegionalBoss(
    dt: number,
    guard: boolean,
    shieldHand?: 'leftHand' | 'rightHand',
  ) {
    const s = this.store.state;
    if (s.campaign.regionalBoss.hp > 0 && this.bossEngaged) {
      const next = stepBoss(
        this.bossMotion,
        s.player,
        dt,
        (x, y) => !this.blockedAt(x, y),
        s.combatEffects.regionalSlow > 0 ? 0.5 : 1,
      );
      this.bossMotion = next.motion;
      Object.assign(s.campaign.regionalBoss, {
        x: next.motion.x,
        y: next.motion.y,
      });
      if (next.damage > 0 && !jumpEvades(this.jumpTime)) {
        this.cancelGathering('Gathering interrupted.');
        const blocked =
          guard &&
          this.cooldown <= 0 &&
          guardFacesAttacker(
            s.player,
            this.facing,
            next.hitOrigins[0] ?? this.bossMotion,
            (p) => this.project(p.x, p.y),
          );
        const absorbed =
          blocked && s.player.stamina >= guardImpactCost(next.damage, s);
        const hpBefore = s.player.hp;
        const impact = this.store.act({
          type: 'damage',
          amount: next.damage,
          hostile: true,
          blocked,
          shieldHand,
        });
        this.floatText(
          s.player.x,
          s.player.y,
          `${absorbed ? 'Blocked' : blocked ? 'Guard broken' : 'Hit'} · −${Math.ceil(hpBefore - impact.state.player.hp)} HP`,
          0xf2a497,
        );
      }
    }
    this.drawRegionalBoss();
  }
  private drawRegionalBoss() {
    if (!this.regionalBoss) return;
    const s = this.store.state,
      boss = s.campaign.regionalBoss;
    const alive = boss.hp > 0,
      p = this.project(this.bossMotion.x, this.bossMotion.y);
    this.regionalBoss.image
      .setPosition(p.x, p.y)
      .setDepth(p.depth)
      .setVisible(alive);
    this.regionalBoss.shadow
      .setPosition(p.x, p.y)
      .setDepth(p.depth - 0.5)
      .setVisible(alive);
    const labels: Record<string, string> = {
      idle: 'E at the approach to challenge',
      approach: 'Closing in',
      chargeWarning: 'CHARGE — step aside',
      charge: 'CHARGING',
      sweepWarning: 'SWEEP — move back',
      sweep: 'SWEEP',
      recover: 'RECOVERING — strike',
      return: 'Returning to the clearing',
    };
    this.bossCaption
      .setPosition(p.x, p.y - 92)
      .setDepth(p.depth + 500)
      .setVisible(alive && distance(s.player, this.bossMotion) < 6)
      .setText(
        `VEYR-BOUND BOAR · ${Math.ceil(boss.hp)} / ${FIRST_REGIONAL_BOSS.maxHp} HP\n${labels[this.bossMotion.phase] ?? ''}`,
      );
    this.regionalBoss.image.setTint(
      this.bossMotion.phase.includes('Warning') ? 0xffb36f : 0xb3a0cf,
    );
    this.bossFeedback.clear().setDepth(p.depth - 0.2);
    if (alive && this.bossEngaged) {
      this.bossFeedback.lineStyle(3, 0xedaf65, 0.9);
      const shape = bossAttackGeometry(
        this.bossMotion,
        (x, y) => !this.blockedAt(x, y),
      );
      if (shape) {
        const points = attackOutline(shape).map((point) =>
          this.project(point.x, point.y),
        );
        this.bossFeedback.fillStyle(0xedaf65, 0.18);
        this.bossFeedback.fillPoints(points, true);
        this.bossFeedback.strokePoints(points, true);
      }
    }
    this.ward.clear();
    const closed = this.wardBlocks(WORKS_SITE.x, WORKS_SITE.y);
    const corners = [
      [WORKS_WARD.minX, WORKS_WARD.minY],
      [WORKS_WARD.maxX, WORKS_WARD.minY],
      [WORKS_WARD.maxX, WORKS_WARD.maxY],
      [WORKS_WARD.minX, WORKS_WARD.maxY],
    ].flatMap(([x, y]) => {
      const q = this.project(x, y);
      return [q.x, q.y];
    });
    this.poly(
      this.ward,
      corners,
      closed ? 0x71437f : 0xc7b67e,
      closed ? 0.5 : 0.15,
    );
    this.ward.setDepth(this.project(WORKS_SITE.x, WORKS_WARD.minY).depth - 2);
    this.approachLabel.setText(
      alive
        ? 'WOODLAND APPROACH · E TO CHALLENGE'
        : 'WOODLAND APPROACH · LIBERATED',
    );
  }
  update(_time: number, delta: number) {
    if (!this.ready) return;
    if (this.store.state.journey.location !== 'home') {
      this.cancelGathering();
      this.gatherFeedback.clear();
      this.cancelConstruction();
      this.ui.syncGame();
      return;
    }
    const dt = Math.min(delta / 1000, 0.05),
      s = this.store.state;
    const active = s.started && !this.ui.blocked && !s.dead;
    if (!active || this.building) this.resetMouseHands();
    if (!active && this.activeGather) this.cancelGathering();
    if (!active && this.activeConstruction) this.cancelConstruction();
    if (this.consume('escape')) {
      if (this.activeConstruction)
        this.cancelConstruction('Construction paused. Your work is retained.');
      else if (this.activeGather) this.cancelGathering('Gathering canceled.');
      else if (this.building) {
        this.building = null;
        this.preview.clear();
      } else if (this.ui.modal === 'start' || this.ui.modal === 'death') {
        /* These dialogs require an explicit choice. */
      } else if (this.ui.blocked) this.ui.close();
      else this.ui.menu();
    }
    if (s.started !== this.lastStarted || s.clock < this.lastClock) {
      this.lastStarted = s.started;
      this.sync();
    }
    this.lastClock = s.clock;
    if (active) {
      s.clock += dt;
      tickCombatEffects(s, dt);
      advanceCalendar(s, dt);
      if (s.dead) {
        this.store.emit();
        return;
      }
      this.cooldown = Math.max(0, this.cooldown - dt);
      this.combatAnimation.advance(dt);

      if (this.consume('build')) this.ui.build();
      if (this.consume('legacy')) this.ui.legacy();
      if (this.consume('inventory')) this.ui.inventory();
      if (this.consume('map')) this.ui.mapMenu();
      if (this.consume('interact')) this.interact();
      if (
        this.consume('jump') &&
        this.jumpTime <= 0 &&
        s.player.stamina >= JUMP.cost
      ) {
        this.cancelConstruction('Construction paused. Your work is retained.');
        if (this.activeGather) this.cancelGathering('Gathering interrupted.');
        this.jumpTime = JUMP.duration;
        s.player.stamina -= JUMP.cost;
      }
      if (this.ui.blocked) {
        this.cancelGathering();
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
        this.cancelConstruction('Construction paused. Your work is retained.');
        if (this.activeAmends) {
          this.activeAmends = null;
          this.ui.toast(
            'Recovery work interrupted. Your completed work is retained.',
          );
        }
        if (this.activeGather) this.cancelGathering('Gathering interrupted.');
        sx /= len;
        sy /= len;
        this.facing = { x: sx, y: sy };
      }
      const rightTap = this.consume('rightHand');
      const leftTap = this.consume('leftHand');
      if (
        rightTap ||
        leftTap ||
        this.mouseHands.rightHand ||
        this.mouseHands.leftHand
      )
        this.cancelConstruction('Construction paused. Your work is retained.');
      const shieldHand =
        effectiveStat(activeEquipment(s, 'leftHand'), 'armor') > 0 &&
        (this.mouseHands.leftHand || leftTap)
          ? 'leftHand'
          : effectiveStat(activeEquipment(s, 'rightHand'), 'armor') > 0 &&
              (this.mouseHands.rightHand || rightTap)
            ? 'rightHand'
            : undefined;
      const guard = !!shieldHand && this.cooldown <= 0;
      tickCombatVitals(s, dt, {
        guarding: guard,
        recovering: this.cooldown > 0,
        manaMax: maxMana(s),
        staminaMax: maxStamina(s),
      });
      const speed =
          145 *
          (s.race === 'beastkin' ? 1.15 : 1) *
          carrySpeed(s) *
          (s.journey.ascended ? 1.65 : 1) *
          (guard ? 0.6 : 1),
        movement = uniso(sx * speed * dt, sy * speed * dt);
      const previous = iso(s.player.x, s.player.y);
      const from = { x: s.player.x, y: s.player.y };
      const nx = s.player.x + movement.x,
        ny = s.player.y + movement.y;
      const canWalk = (x: number, y: number) =>
        s.journey.ascended
          ? x >= 0.5 &&
            x <= MAP_WIDTH - 0.5 &&
            y >= 0.5 &&
            y <= MAP_HEIGHT - 0.5
          : this.canTraverse(from, { x, y });
      if (canWalk(nx, ny)) {
        s.player.x = nx;
        s.player.y = ny;
      } else if (canWalk(nx, from.y)) s.player.x = nx;
      else if (canWalk(from.x, ny)) s.player.y = ny;
      if (
        rightTap ||
        leftTap ||
        this.mouseHands.rightHand ||
        this.mouseHands.leftHand
      )
        this.aimAtPointer();
      if ((rightTap || this.mouseHands.rightHand) && shieldHand !== 'rightHand')
        this.attack();
      if (shieldHand !== 'leftHand' && (leftTap || this.mouseHands.leftHand))
        this.attack('leftHand');
      this.jumpTime = Math.max(0, this.jumpTime - dt);
      const jump =
          Math.sin((this.jumpTime / JUMP.duration) * Math.PI) * 33 +
          (s.journey.ascended ? 12 : 0),
        p = this.project(s.player.x, s.player.y);
      const pose = this.movementAnimation.sample(
        p.x - previous.x,
        p.depth - previous.y,
        this.facing.x,
        this.facing.y,
        this.jumpTime > 0,
      );
      const combat = this.combatAnimation.pose;
      if (combat)
        this.setHeroFrame(combat.frame, combat.flipX, 'adventurer-combat');
      else this.setHeroFrame(pose.frame, pose.flipX);
      this.hero.image
        .setPosition(p.x, p.y - jump)
        .setDepth(p.depth)
        .setAngle(0);
      this.hero.shadow
        .setPosition(p.x, p.y)
        .setDepth(p.depth - 0.5)
        .setScale(1 - jump / 100);
      this.marker
        .setPosition(p.x, p.y)
        .setDepth(p.depth - 1)
        .setStrokeStyle(
          guard ? 2 : 1,
          guard ? 0x95cfc6 : 0xe7c585,
          guard ? 0.9 : 0.45,
        );
      this.marker.setSize(guard ? 48 : 34, guard ? 25 : 15);
      this.maskBehindTerrain(this.hero, s.player, s.journey.ascended);
      const current = this.cameras.main.midPoint;
      this.cameras.main.centerOn(
        Phaser.Math.Linear(current.x, p.x, 0.07),
        Phaser.Math.Linear(current.y, p.y - 20, 0.07),
      );
      for (const runtime of this.boars.values()) {
        if (this.store.state.dead) break;
        this.updateBoar(runtime, dt, guard, shieldHand);
      }
      if (!this.store.state.dead)
        this.updateRegionalBoss(dt, guard, shieldHand);
      this.updateGathering(dt);
      this.gatherFeedback.update(dt);
      this.gatherFeedback.sync(
        this.store.state.resources,
        this.store.state.clock,
      );
      this.updateConstruction(dt);
      if (this.activeAmends) {
        const result = this.store.act({
          type: 'workAmends',
          id: this.activeAmends,
          seconds: dt,
        });
        if (
          !result.ok ||
          result.state.journey.obligations.find(
            (o) => o.id === this.activeAmends,
          )?.resolved
        ) {
          this.activeAmends = null;
          if (result.ok) this.store.save();
        }
      }
      this.updateWildlife(dt);
      const focus = this.nearest();
      const focusedSprite =
        focus && WORLD_SPRITES[focus.type as Fixture['kind']]
          ? this.fixtureImages.get(focus.id)
          : undefined;
      const focusedBounds = focusedSprite?.getBounds();
      for (const [id, image] of this.fixtureImages) {
        const obscuresFocus =
          id.startsWith('tree-') &&
          !image.getData('depleted') &&
          focusedSprite &&
          focusedBounds &&
          image.depth >= focusedSprite.depth &&
          Phaser.Geom.Intersects.RectangleToRectangle(
            image.getBounds(),
            focusedBounds,
          );
        image.setAlpha(obscuresFocus ? 0.18 : 1);
      }
      if (this.building) {
        const pointer = this.input.activePointer;
        pointer.updateWorldPoint(this.cameras.main);
        const q = this.terrain.pick(pointer.worldX, pointer.worldY);
        this.preview.clear();
        if (q) {
          const x = Math.round(q.x),
            y = Math.round(q.y),
            v = this.project(x, y);
          this.poly(
            this.preview,
            [v.x, v.y - 25, v.x + 50, v.y, v.x, v.y + 25, v.x - 50, v.y],
            this.validSite(x, y) ? 0xc6dca8 : 0xd87566,
            0.5,
          );
        }
        this.ui.context(
          '<kbd>CLICK</kbd> Place ' +
            this.building +
            ' <span>· Right-click / Escape cancels</span>',
        );
      } else if (this.activeConstruction) {
        this.ui.context(
          '<kbd>ESC</kbd> Pause construction · completed work is retained',
        );
      } else if (this.activeGather) {
        const work = this.activeGather,
          targetPoint = this.project(work.x, work.y);
        this.ui.context('<kbd>ESC</kbd> Cancel gathering');
        this.focusRing
          .setVisible(true)
          .setPosition(targetPoint.x, targetPoint.y)
          .setDepth(targetPoint.depth - 1);
      } else {
        const target = this.nearest(),
          names: Record<string, string> = {
            tree: 'Gather timber',
            rock: 'Gather stone',
            berries: 'Gather berries',
            herbs: 'Gather herbs',
            iron: 'Mine iron ore',
            trader: 'Trade with Toren',
            grower: 'Talk to Mira',
            stall: 'Trade with Toren',
            camp: 'Rest by the hearth',
            field: 'Harvest grain',
            ruin: 'Remember your legacy',
            cottage: 'Inspect cottage',
            forge: 'Use forge',
            smelter: 'Use smelter',
            tanningRack: 'Use tanning rack',
            workbench: 'Use workbench',
            grindstone: 'Use grindstone',
            boarRemains: 'Harvest boar remains',
            bossApproach:
              s.campaign.regionalBoss.hp > 0
                ? 'Challenge the woodland anchor'
                : 'Inspect liberated approach',
            worksApproach: 'Inspect mountain works approach',
          };
        const harvestReadyAt =
          target?.type === 'field'
            ? (this.store.state.resources['harvest:' + target.id] ?? 0)
            : 0;
        const resourceReadyAt =
          target && RESOURCE_KINDS[target.type]
            ? (this.store.state.resources[target.id] ?? 0)
            : 0;
        const project = this.store.state.buildings.find(
          (b) => b.id === target?.id && b.construction,
        );
        this.ui.context(
          target
            ? project?.construction
              ? '<kbd>E</kbd> ' +
                (project.construction.workSeconds > 0 ? 'Resume ' : 'Begin ') +
                project.kind +
                ' · ' +
                Math.ceil(
                  constructionDuration(project.kind) -
                    project.construction.workSeconds,
                ) +
                's work left'
              : resourceReadyAt > this.store.state.clock
                ? 'Recovering · ready in ' +
                  Math.ceil(resourceReadyAt - this.store.state.clock) +
                  's'
                : harvestReadyAt > s.clock
                  ? 'Grain growing · ' +
                    Math.ceil(harvestReadyAt - s.clock) +
                    's'
                  : '<kbd>E</kbd> ' +
                    (target.type === 'cottage' &&
                    s.buildings.some(
                      (b) => b.id === target.id && b.kind === 'cottage',
                    )
                      ? 'Open cottage storage'
                      : names[target.type])
            : '',
        );
        this.focusRing.setVisible(!!target);
        if (target) {
          const t = this.project(target.x, target.y);
          this.focusRing.setPosition(t.x, t.y).setDepth(t.depth - 1);
        }
      }
      this.hudTime += dt;
      if (this.hudTime > 0.2) {
        this.syncBuildings();
        this.hudTime = 0;
        this.ui.render();
        this.updateWorldLabels();
        this.updateWayfinding();
        this.drawMinimap();
      }
    } else {
      this.focusRing.setVisible(false);
      if (!s.started) {
        const p = this.project(SPAWN.x, SPAWN.y);
        this.cameras.main.centerOn(p.x, p.y - 20);
      }
    }
    const hearth = fixtures.find((f) => f.kind === 'camp')!;
    const fp = this.project(hearth.x, hearth.y);
    this.fire.clear();
    this.fire.setDepth(fp.depth - 1);
    // A soft flickering pool of light sits beneath the painted fire ring.
    this.fire.fillStyle(0xffa747, 0.07 + Math.sin(_time * 0.009) * 0.02);
    this.fire.fillEllipse(fp.x, fp.y, 86, 38);
  }
  private boarProtected(x: number, y: number) {
    return (
      protectedSettlement(x, y) ||
      reservedCampaignSite(x, y) ||
      roadAt(x, y) ||
      this.store.state.buildings.some((b) => distance({ x, y }, b) < 2)
    );
  }
  private boarCanOccupy(runtime: BoarRuntime, x: number, y: number) {
    return (
      distance({ x, y }, boarById(this.store.state, runtime.id)!.home) <= 5 &&
      !this.boarProtected(x, y) &&
      !this.blockedAt(x, y)
    );
  }
  private safeBoarHome(runtime: BoarRuntime) {
    const boarHome = boarById(this.store.state, runtime.id)!.home;
    const s = this.store.state;
    const key = JSON.stringify([
      s.buildings.map((b) => [b.id, b.kind, b.x, b.y]),
      s.campaign.defeatedBosses,
    ]);
    if (runtime.homeCache?.key === key) return runtime.homeCache.home;
    const candidates: { x: number; y: number }[] = [];
    for (let x = boarHome.x - 4; x <= boarHome.x + 4; x += 0.5)
      for (let y = boarHome.y - 4; y <= boarHome.y + 4; y += 0.5)
        if (this.boarCanOccupy(runtime, x, y)) candidates.push({ x, y });
    const home = selectConnectedHome(candidates, boarHome, (from, to) =>
      this.terrain.canTraverse(
        from,
        to,
        (p) => !this.boarCanOccupy(runtime, p.x, p.y),
      ),
    );
    runtime.homeCache = { key, home };
    return home;
  }
  private boarRespawnBounds(runtime: BoarRuntime, home: Point) {
    const projected = this.project(home.x, home.y);
    const body = runtime.actor.image.getBounds();
    const shadow = runtime.actor.shadow.getBounds();
    // Translate each object's actual footprint independently; hidden actors
    // may still be parked at their previous death or load position.
    body.x += projected.x - runtime.actor.image.x;
    body.y += projected.y - runtime.actor.image.y;
    shadow.x += projected.x - runtime.actor.shadow.x;
    shadow.y += projected.y - runtime.actor.shadow.y;
    return Phaser.Geom.Rectangle.Union(body, shadow);
  }
  private boarRecoveryPolicy(runtime: BoarRuntime): WildlifeRecoveryPolicy {
    return {
      anchor: boarById(this.store.state, runtime.id)!.home,
      territoryRadius: 5,
      propertyBuffer: 2,
      properties: this.store.state.buildings,
      terrain: this.terrain,
      blocked: (point) =>
        protectedSettlement(point.x, point.y) ||
        reservedCampaignSite(point.x, point.y) ||
        roadAt(point.x, point.y) ||
        this.blockedAt(point.x, point.y),
    };
  }
  private updateBoarRecovery(runtime: BoarRuntime, dt: number) {
    const saved = boarById(this.store.state, runtime.id)!;
    const home = this.safeBoarHome(runtime);
    const key = runtime.homeCache!.key;
    const policy = this.boarRecoveryPolicy(runtime);
    const canTraverse = (from: Point, to: Point) =>
      canTraverseRecoveryEdge(from, to, policy);
    runtime.warn = 0;
    runtime.mood = 'return';
    if (!runtime.recovery || runtime.recovery.key !== key) {
      runtime.recovery = {
        key,
        home,
        route: findWildlifeRecoveryPath(
          runtime.pos,
          home,
          (point) => this.boarCanOccupy(runtime, point.x, point.y),
          canTraverse,
        ),
      };
    }
    if (!home || !runtime.recovery.route.length) {
      // An unavailable route is never permission to teleport or attack.
      // Retry when property/campaign geometry changes, or on explicit load.
      this.drawBoar(runtime, false);
      return;
    }
    runtime.rest = { ...home };
    runtime.target = { ...home };
    const before = this.project(runtime.pos.x, runtime.pos.y);
    const step = stepWildlifeRecovery(
      runtime.pos,
      runtime.recovery.route,
      1.25 * (saved.slow > 0 ? 0.5 : 1) * dt,
      canTraverse,
    );
    runtime.pos = { ...step.position };
    runtime.recovery.route = step.blocked ? [] : step.route;
    const after = this.project(runtime.pos.x, runtime.pos.y);
    if (Math.abs(after.x - before.x) > 0.01)
      runtime.actor.image.setFlipX(after.x > before.x);
    Object.assign(saved, runtime.pos);
    if (step.complete && this.boarCanOccupy(runtime, saved.x, saved.y)) {
      runtime.recovery = undefined;
      runtime.mood = 'idle';
      runtime.wanderTime = 2;
    }
    this.drawBoar(runtime, step.moved);
  }
  private moveBoarToward(
    runtime: BoarRuntime,
    target: { x: number; y: number },
    speed: number,
    dt: number,
  ) {
    const d = distance(runtime.pos, target);
    if (d < 0.12) return false;
    const step = Math.min(d, speed * dt);
    const heading = Math.atan2(
      target.y - runtime.pos.y,
      target.x - runtime.pos.x,
    );
    // Try a small detour around trees and rocks without crossing their collision.
    for (const turn of [
      0,
      Math.PI / 4,
      -Math.PI / 4,
      Math.PI / 2,
      -Math.PI / 2,
    ]) {
      const x = runtime.pos.x + Math.cos(heading + turn) * step;
      const y = runtime.pos.y + Math.sin(heading + turn) * step;
      if (
        !this.boarCanOccupy(runtime, x, y) ||
        !this.canTraverse(runtime.pos, { x, y })
      )
        continue;
      const before = this.project(runtime.pos.x, runtime.pos.y);
      runtime.pos = { x, y };
      const after = this.project(x, y);
      if (Math.abs(after.x - before.x) > 0.01)
        runtime.actor.image.setFlipX(after.x > before.x);
      return true;
    }
    return false;
  }
  private updateBoar(
    runtime: BoarRuntime,
    dt: number,
    guard: boolean,
    shieldHand?: 'leftHand' | 'rightHand',
  ) {
    const s = this.store.state;
    const saved = boarById(s, runtime.id)!;
    runtime.attack = Math.max(0, runtime.attack - dt);
    if (saved.hp <= 0) {
      runtime.recovery = undefined;
      // Expiring a timer does not consume remains or guarantee a safe spawn.
      if (!saved.looted || s.clock - saved.defeatedAt < 35) {
        this.drawBoar(runtime, false);
        return;
      }
      const home = this.safeBoarHome(runtime);
      const camera = this.cameras.main;
      if (
        home &&
        canRespawnWildlife({
          now: s.clock,
          defeatedAt: saved.defeatedAt,
          delay: 35,
          hp: saved.hp,
          looted: saved.looted,
          home,
          player: s.player,
          minPlayerDistance: 5,
          homeValid: this.boarCanOccupy(runtime, home.x, home.y),
          spawnBounds: this.boarRespawnBounds(runtime, home),
          view: currentWorldView({
            scrollX: camera.scrollX,
            scrollY: camera.scrollY,
            width: camera.width,
            height: camera.height,
            zoom: camera.zoom,
          }),
        })
      ) {
        saved.hp = 50;
        saved.slow = 0;
        runtime.rest = home;
        runtime.pos = { ...home };
        runtime.actor.image.setVisible(true);
        runtime.actor.shadow.setVisible(true);
        runtime.mood = 'idle';
        runtime.warn = 0;
        runtime.attack = 0;
        runtime.wanderTime = 0;
        saved.looted = false;
      } else {
        this.drawBoar(runtime, false);
        return;
      }
    }
    if (!this.boarCanOccupy(runtime, runtime.rest.x, runtime.rest.y)) {
      const home = this.safeBoarHome(runtime);
      if (home) runtime.rest = home;
    }

    if (
      runtime.recovery ||
      !this.boarCanOccupy(runtime, runtime.pos.x, runtime.pos.y)
    ) {
      this.updateBoarRecovery(runtime, dt);
      return;
    }

    const playerInTerritory =
      distance(s.player, saved.home) < 5 &&
      !this.boarProtected(s.player.x, s.player.y);
    let d = distance(s.player, runtime.pos);
    if (runtime.mood === 'chase' && (!playerInTerritory || d > 4.5)) {
      runtime.mood = 'return';
      runtime.warn = 0;
      runtime.actor.image.clearTint();
    }
    if (
      runtime.mood === 'return' &&
      distance(runtime.pos, runtime.rest) < 0.2
    ) {
      runtime.mood = 'idle';
      runtime.wanderTime = 2;
      runtime.target = { ...runtime.rest };
    }
    if (runtime.mood === 'idle' && playerInTerritory && d < 3) {
      runtime.mood = 'chase';
      this.floatText(runtime.pos.x, runtime.pos.y, '!', 0xf9bd60);
    }
    let moved = false;
    if (runtime.mood === 'return') {
      moved = this.moveBoarToward(
        runtime,
        runtime.rest,
        1.25 * (saved.slow > 0 ? 0.5 : 1),
        dt,
      );
    } else if (runtime.mood === 'chase') {
      if (
        runtime.warn <= 0 &&
        (d > 1 || !hasAttackLineOfSight(runtime.pos, s.player, s.buildings))
      )
        moved = this.moveBoarToward(
          runtime,
          s.player,
          1.35 * (saved.slow > 0 ? 0.5 : 1),
          dt,
        );
    } else {
      runtime.wanderTime -= dt;
      if (runtime.wanderTime <= 0) {
        const angle =
          randomAt(
            Math.floor(s.clock),
            73 + BOAR_DEFINITIONS.findIndex((d) => d.id === runtime.id) * 31,
          ) *
          Math.PI *
          2;
        runtime.target = {
          x: runtime.rest.x + Math.cos(angle) * 1.2,
          y: runtime.rest.y + Math.sin(angle) * 1.2,
        };
        runtime.wanderTime = 5;
      }
      moved = this.moveBoarToward(runtime, runtime.target, 0.35, dt);
    }
    d = distance(s.player, runtime.pos);
    if (runtime.warn > 0) {
      runtime.warn -= dt;
      runtime.actor.image.setTint(0xe39468);
      if (runtime.warn <= 0) {
        runtime.actor.image.clearTint();
        runtime.attack = 1.6;
        if (
          d < 1.35 &&
          !jumpEvades(this.jumpTime) &&
          hasAttackLineOfSight(runtime.pos, s.player, s.buildings)
        ) {
          const hpBefore = this.store.state.player.hp;
          const blocked =
            guard &&
            this.cooldown <= 0 &&
            guardFacesAttacker(s.player, this.facing, runtime.pos, (p) =>
              this.project(p.x, p.y),
            );
          const absorbed =
            blocked && s.player.stamina >= guardImpactCost(14, s);
          this.store.act({
            type: 'damage',
            amount: 14,
            hostile: true,
            blocked,
            shieldHand,
            physicalOrigin: { ...runtime.pos },
          });
          const damage = Math.ceil(hpBefore - this.store.state.player.hp);
          this.floatText(
            s.player.x,
            s.player.y,
            `${absorbed ? 'Blocked' : blocked ? 'Guard broken' : 'Hit'} · −${damage} HP`,
            absorbed ? 0xaed8cd : 0xec9f8f,
          );
          this.cameras.main.shake(80, 0.002);
        }
      }
    } else if (
      runtime.mood === 'chase' &&
      d < 1.15 &&
      runtime.attack <= 0 &&
      hasAttackLineOfSight(runtime.pos, s.player, s.buildings)
    ) {
      runtime.warn = 0.65;
      this.floatText(runtime.pos.x, runtime.pos.y, '!', 0xf9bd60);
    }
    Object.assign(boarById(this.store.state, runtime.id)!, runtime.pos);
    this.drawBoar(runtime, moved);
  }
  private drawBoar(runtime: BoarRuntime, moved: boolean) {
    const s = this.store.state;
    const saved = boarById(s, runtime.id)!;
    const alive = saved.hp > 0;
    const visible = alive || !saved.looted;
    const p = this.project(runtime.pos.x, runtime.pos.y);
    runtime.actor.image
      .setVisible(visible)
      .setAlpha(alive ? 1 : 0.6)
      .setPosition(
        p.x,
        p.y +
          (alive
            ? Math.sin(s.clock * (moved ? 14 : 4)) * (moved ? 2 : 0.5)
            : 0),
      )
      .setDepth(p.depth);
    if (!alive) runtime.actor.image.setTint(0x8b8271);
    else if (this.time.now < runtime.hitFlashUntil)
      runtime.actor.image.setTint(0xffb198);
    else if (runtime.warn > 0) runtime.actor.image.setTint(0xe39468);
    else runtime.actor.image.clearTint();
    if (alive && runtime.mood === 'chase')
      runtime.actor.image.setFlipX(
        this.project(s.player.x, s.player.y).x > p.x,
      );
    runtime.actor.shadow
      .setVisible(visible)
      .setPosition(p.x, p.y)
      .setDepth(p.depth - 0.5);
    this.maskBehindTerrain(runtime.actor, runtime.pos);
    const near = visible && distance(s.player, runtime.pos) <= 5;
    const labelScale = 1 / this.cameras.main.zoom;
    const top = runtime.actor.image.getBounds().top - 7 * labelScale;
    runtime.health
      .clear()
      .setPosition(p.x, top)
      .setScale(labelScale)
      .setVisible(near && alive)
      .setDepth(p.depth + 30);
    runtime.caption
      .setVisible(near)
      .setPosition(p.x, top - 7 * labelScale)
      .setScale(labelScale)
      .setDepth(p.depth + 30);
    if (near) {
      const label = BOAR_DEFINITIONS.find((d) => d.id === runtime.id)!.label;
      runtime.caption.setText(
        label + (alive ? ' · ' + Math.ceil(saved.hp) + '/50' : ' · Remains'),
      );
      if (alive) {
        runtime.health
          .fillStyle(0x132820, 0.95)
          .fillRoundedRect(-27, -5, 54, 6, 2);
        runtime.health
          .fillStyle(0xd59e6d, 1)
          .fillRoundedRect(-26, -4, (52 * saved.hp) / 50, 4, 1);
      }
    }
  }
  private wildlifeCanOccupy(
    home: { x: number; y: number },
    x: number,
    y: number,
  ) {
    return (
      distance(home, { x, y }) <= 4.5 &&
      !protectedSettlement(x, y) &&
      !this.blockedAt(x, y) &&
      this.store.state.buildings.every((b) => distance(b, { x, y }) >= 1.5)
    );
  }
  private safeWildlifeHome(home: { x: number; y: number }) {
    const clear = (x: number, y: number) =>
      [
        [0, 0],
        [0.35, 0],
        [-0.35, 0],
        [0, 0.35],
        [0, -0.35],
      ].every(([dx, dy]) => this.wildlifeCanOccupy(home, x + dx, y + dy));
    if (clear(home.x, home.y)) return home;
    const candidates: { x: number; y: number }[] = [];
    for (let x = home.x - 4; x <= home.x + 4; x += 0.5)
      for (let y = home.y - 4; y <= home.y + 4; y += 0.5)
        if (clear(x, y)) candidates.push({ x, y });
    return (
      candidates.sort((a, b) => distance(a, home) - distance(b, home))[0] ??
      home
    );
  }
  private updateWildlife(dt: number) {
    const s = this.store.state;
    for (const animal of this.wildlife) {
      if (!this.wildlifeCanOccupy(animal.home, animal.x, animal.y)) {
        const home = this.safeWildlifeHome(animal.home);
        Object.assign(animal, home);
        animal.target = { ...home };
        animal.timer = 0;
      }
      animal.timer -= dt;
      const near =
        distance(animal, s.player) < (animal.home.kind === 'rabbit' ? 2.4 : 3);
      if (near) {
        const dx = animal.x - s.player.x;
        const dy = animal.y - s.player.y;
        const length = Math.hypot(dx, dy) || 1;
        animal.target = {
          x: animal.x + (dx / length) * 2,
          y: animal.y + (dy / length) * 2,
        };
        animal.timer = 1.5;
      } else if (animal.timer <= 0) {
        const angle = randomAt(Math.floor(s.clock), animal.phase) * Math.PI * 2;
        const radius = 0.7 + randomAt(animal.phase, Math.floor(s.clock)) * 1.6;
        animal.target = {
          x: animal.home.x + Math.cos(angle) * radius,
          y: animal.home.y + Math.sin(angle) * radius,
        };
        animal.timer = 4 + randomAt(s.clock, animal.phase) * 4;
      }
      const d = distance(animal, animal.target);
      let moved = false;
      if (d > 0.12) {
        const speed = near ? (animal.home.kind === 'rabbit' ? 2.7 : 2.2) : 0.35;
        const step = Math.min(d, dt * speed);
        const dx = ((animal.target.x - animal.x) / d) * step;
        const dy = ((animal.target.y - animal.y) / d) * step;
        const before = this.project(animal.x, animal.y);
        const canMove = (x: number, y: number) =>
          this.wildlifeCanOccupy(animal.home, x, y) &&
          this.canTraverse(animal, { x, y });
        if (canMove(animal.x + dx, animal.y + dy)) {
          animal.x += dx;
          animal.y += dy;
          moved = true;
        } else if (canMove(animal.x + dx, animal.y)) {
          animal.x += dx;
          moved = true;
        } else if (canMove(animal.x, animal.y + dy)) {
          animal.y += dy;
          moved = true;
        }
        const after = this.project(animal.x, animal.y);
        if (Math.abs(after.x - before.x) > 0.01)
          animal.image.setFlipX(after.x < before.x);
        if (!moved) animal.timer = 0;
      }
      const p = this.project(animal.x, animal.y);
      const hop = moved
        ? Math.abs(Math.sin(s.clock * (near ? 15 : 6) + animal.phase)) *
          (animal.home.kind === 'rabbit' ? 3 : 1.3)
        : 0;
      animal.image.setPosition(p.x, p.y - hop).setDepth(p.depth);
      animal.shadow.setPosition(p.x, p.y).setDepth(p.depth - 0.5);
      this.maskBehindTerrain(animal, animal);
    }
  }
  private drawMinimap() {
    const canvas = document.querySelector<HTMLCanvasElement>('#minimap');
    if (canvas)
      drawLocalMap(
        canvas,
        this.store.state,
        this.ui.trackedDestination,
        false,
        {
          ordinary: [...this.boars.values()].map((b) => ({
            id: b.id,
            ...b.pos,
          })),
          regional: this.bossMotion,
        },
      );
  }
}
