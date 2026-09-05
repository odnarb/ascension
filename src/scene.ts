import Phaser from 'phaser';
import { MovementAnimation } from './movement-animation';
import { CombatAnimation } from './combat-animation';
import {
  GameStore,
  maxMana,
  clamp,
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
  boarHome,
  MAP_SIZE,
  terrainAt,
  wildlifeHomes,
  type Fixture,
} from './world';
import type { GameUI } from './ui';
type Actor = {
  image: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
};
export class WorldScene extends Phaser.Scene {
  private hero!: Actor;
  private movementAnimation = new MovementAnimation();
  private combatAnimation = new CombatAnimation();
  private boar!: Actor;
  private wildlife: (Actor & {
    home: (typeof wildlifeHomes)[number];
    x: number;
    y: number;
    target: { x: number; y: number };
    timer: number;
    phase: number;
  })[] = [];
  private keys!: Record<string, Phaser.Input.Keyboard.Key>;
  private fixtureImages = new Map<string, Phaser.GameObjects.Image>();
  private built = new Map<
    string,
    Phaser.GameObjects.Container | Phaser.GameObjects.Image
  >();
  private ground!: Phaser.GameObjects.Graphics;
  private preview!: Phaser.GameObjects.Graphics;
  private fire!: Phaser.GameObjects.Graphics;
  private marker!: Phaser.GameObjects.Ellipse;
  private focusRing!: Phaser.GameObjects.Ellipse;
  private boarPos = { ...boarHome };
  private boarHp = 50;
  private boarAttack = 0;
  private boarWarn = 0;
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
  private jumpTime = 0;
  private facing = { x: 1, y: 0 };
  private hudTime = 0;
  private building: BuildingKind | null = null;
  private lastEra = '';
  private lastClock = 0;
  private lastStarted = false;
  private ready = false;
  constructor(
    public store: GameStore,
    public ui: GameUI,
  ) {
    super('world');
  }
  preload() {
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
    this.prepareActorFrames('wildlife', [0, 0.5, 1], 2);
    this.prepareActorFrames('adventurer-walk');
    this.prepareActorFrames('adventurer-combat');
    this.prepareActorFrames('villagers', [0, 0.54, 1], 1);
    this.ground = this.add.graphics();
    this.drawGround();
    this.preview = this.add.graphics().setDepth(9999);
    for (const fixture of fixtures) this.drawFixture(fixture);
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
    this.boar = this.actor(boarHome.x, boarHome.y, 5, 0.19);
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
    this.keys = this.input.keyboard!.addKeys({
      up: 'UP',
      down: 'DOWN',
      left: 'LEFT',
      right: 'RIGHT',
      jump: 'SPACE',
      leftHand: 'D',
      rightHand: 'F',
      interact: 'E',
      build: 'B',
      legacy: 'J',
      escape: 'ESC',
    }) as Record<string, Phaser.Input.Keyboard.Key>;
    this.input.keyboard!.addCapture([
      'UP',
      'DOWN',
      'LEFT',
      'RIGHT',
      'SPACE',
      'F',
      'D',
      'E',
      'B',
      'J',
    ]);
    for (const [name, key] of Object.entries(this.keys))
      key.on('down', () => this.taps.add(name));
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.building || this.ui.blocked) return;
      const point = uniso(pointer.worldX, pointer.worldY),
        x = Math.round(point.x),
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
      -MAP_SIZE * 40 - 250,
      -200,
      MAP_SIZE * 80 + 500,
      MAP_SIZE * 40 + 550,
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
    });
  }
  resetKeys() {
    this.taps.clear();
    if (this.keys) Object.values(this.keys).forEach((k) => k.reset());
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
    this.lastStarted = this.store.state.started;
    this.lastClock = this.store.state.clock;
    const p = this.store.state.player,
      point = iso(p.x, p.y);
    this.hero.image.setPosition(point.x, point.y);
    this.hero.shadow.setPosition(point.x, point.y);
    this.boarPos = {
      x: this.store.state.monster.x,
      y: this.store.state.monster.y,
    };
    this.boarHp = this.store.state.monster.hp;
    this.boarWarn = 0;
    for (const animal of this.wildlife) {
      animal.x = animal.home.x;
      animal.y = animal.home.y;
      animal.target = { x: animal.x, y: animal.y };
      animal.timer = animal.phase;
      const q = iso(animal.x, animal.y);
      animal.image.setPosition(q.x, q.y).setDepth(q.y);
      animal.shadow.setPosition(q.x, q.y).setDepth(q.y - 0.5);
    }
    this.jumpTime = 0;
    this.movementAnimation.reset();
    this.combatAnimation.reset();
    this.cooldown = 0;
    this.facing = { x: 1, y: 0 };
    this.setHeroFrame(3, false);
    this.boar.image.setVisible(
      this.store.state.monster.hp > 0 &&
        this.store.state.clock - this.store.state.monsterDefeatedAt >= 35,
    );
    this.boar.shadow.setVisible(this.boar.image.visible);
    this.cameras.main.centerOn(point.x, point.y);
    this.building = null;
    this.preview.clear();
    this.syncBuildings();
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
    const p = iso(x, y),
      shadow = this.add
        .ellipse(
          p.x,
          p.y,
          frame === 5 ? 55 : 28,
          frame === 5 ? 22 : 12,
          0x071411,
          0.42,
        )
        .setDepth(p.y - 0.5);
    const image = this.add
      .image(p.x, p.y, 'painted', frame)
      .setOrigin(0.5, frame === 5 ? 0.88 : 0.87)
      .setScale(scale)
      .setDepth(p.y);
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
    g.clear();
    g.fillGradientStyle(0x213d3b, 0x1e3735, 0x132526, 0x142828, 1);
    g.fillRect(-MAP_SIZE * 50, -300, MAP_SIZE * 100, MAP_SIZE * 40 + 800);
    for (let x = 0; x < MAP_SIZE; x++)
      for (let y = 0; y < MAP_SIZE; y++) {
        const p = iso(x, y),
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
        const path =
          (Math.abs(x - 10) < 0.6 && y >= 6 && y <= 17) ||
          (Math.abs(y - 10) < 0.6 && x >= 7 && x <= 17) ||
          (x === 12 && y >= 17 && y <= 23) ||
          (y === 12 && x >= 17 && x <= 25) ||
          (x >= 11 && x <= 13 && y >= 9 && y <= 11);
        const terrain = terrainAt(x, y);
        const base = shore
          ? [0x65725a, 0x737b61, 0x69745a]
          : path
            ? [0x8b8564, 0x918765, 0x827e5e]
            : terrain === 'meadow'
              ? [0x65764a, 0x6d7d50, 0x718052, 0x64764c]
              : terrain === 'upland'
                ? [0x727464, 0x6b705e, 0x7b7c6a, 0x6a715c]
                : terrain === 'wetland'
                  ? [0x455e50, 0x526c59, 0x56725a]
                  : [0x435c40, 0x496246, 0x4e6647, 0x536b49, 0x465d42];
        this.poly(
          g,
          [p.x, p.y - 20, p.x + 40, p.y, p.x, p.y + 20, p.x - 40, p.y],
          base[Math.floor(r * base.length)],
        );
        if (shore) {
          g.lineStyle(2, 0xa6a57a, 0.3);
          g.lineBetween(p.x - 40, p.y, p.x, p.y + 20);
        }
        g.lineStyle(1, 0x172f24, 0.13);
        g.lineBetween(p.x, p.y + 20, p.x + 40, p.y);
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
    const center = iso(10, 10);
    g.lineStyle(1, 0xc1af78, 0.25);
    g.strokeEllipse(center.x, center.y, 125, 62);
    if (this.store.state.era === 'bronze')
      for (let x = 8; x < 16; x++) {
        const p = iso(x, 10);
        this.poly(
          g,
          [p.x, p.y - 16, p.x + 30, p.y, p.x, p.y + 16, p.x - 30, p.y],
          0xa39b7a,
          0.5,
        );
      }
    g.setDepth(-10000);
  }
  private drawFixture(f: Fixture) {
    const p = iso(f.x, f.y);
    if (f.kind === 'berries' || f.kind === 'herbs' || f.kind === 'copper') {
      const key = 'resource-' + f.kind;
      if (!this.textures.exists(key)) {
        const art = this.make.graphics({ x: 0, y: 0 });
        art.fillStyle(0x13251b, 0.35);
        art.fillEllipse(40, 58, 62, 21);
        if (f.kind === 'copper') {
          this.poly(
            art,
            [10, 52, 19, 30, 37, 24, 48, 42, 67, 47, 62, 62, 31, 66],
            0x656f67,
          );
          this.poly(art, [19, 30, 37, 24, 48, 42, 30, 48], 0x939889);
          this.poly(art, [30, 48, 48, 42, 67, 47, 62, 62], 0x7c8070);
          art.lineStyle(3, 0xc68b55);
          art.lineBetween(22, 36, 32, 45);
          art.lineBetween(32, 45, 28, 57);
          art.lineBetween(46, 47, 58, 54);
          art.lineStyle(2, 0x75aa91);
          art.lineBetween(34, 32, 39, 41);
        } else {
          for (let i = 0; i < 9; i++) {
            const x = 18 + randomAt(i, 5) * 42;
            const y = 33 + randomAt(i, 9) * 23;
            art.lineStyle(2, 0x64754a);
            art.lineBetween(40, 61, x, y - 6);
            art.fillStyle([0x3e6040, 0x577744, 0x759051][i % 3]);
            art.fillEllipse(
              x,
              y,
              f.kind === 'herbs' ? 13 : 24,
              f.kind === 'herbs' ? 7 : 19,
            );
            art.fillStyle(f.kind === 'berries' ? 0xb55563 : 0xc6b4d1);
            art.fillCircle(x + 2, y - 5, f.kind === 'berries' ? 3 : 2.5);
            art.fillStyle(f.kind === 'berries' ? 0xe0918f : 0xe5d9e7, 0.7);
            art.fillCircle(x + 1, y - 6, 1);
          }
        }
        art.generateTexture(key, 80, 80);
        art.destroy();
      }
      this.fixtureImages.set(
        f.id,
        this.add
          .image(p.x, p.y, key)
          .setOrigin(0.5, 0.78)
          .setScale(f.kind === 'herbs' ? 0.7 : 1)
          .setDepth(p.y),
      );
      return;
    }
    if (f.kind === 'camp') {
      const g = this.add.graphics().setPosition(p.x, p.y).setDepth(p.y);
      g.fillStyle(0x201f17, 0.8);
      g.fillEllipse(0, 0, 47, 24);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        g.fillStyle(i % 2 ? 0x777a68 : 0x969484);
        g.fillEllipse(Math.cos(a) * 23, Math.sin(a) * 11, 11, 8);
      }
      g.lineStyle(5, 0x68472b);
      g.lineBetween(-13, -3, 12, 4);
      g.lineBetween(-10, 5, 10, -6);
      this.addLabel(f.x, f.y, 'THE HEARTH', 'Rest & seasons', -40);
      return;
    }
    if (f.kind === 'ruin') {
      const g = this.add.graphics().setPosition(p.x, p.y).setDepth(p.y);
      this.poly(g, [-30, 0, 0, -15, 30, 0, 0, 15], 0x777e66);
      this.poly(g, [-9, -8, -4, -70, 9, -75, 13, -8, 0, -1], 0x899180);
      g.lineStyle(1, 0xd8bb72, 0.75);
      g.strokeTriangle(-3, -42, 3, -54, 8, -42);
      this.addLabel(f.x, f.y, 'ANCESTOR STONE', 'Your legacy', -93);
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
    this.add
      .ellipse(
        p.x + 5,
        p.y,
        frame === 0 ? 65 : 100,
        frame === 0 ? 25 : 40,
        0x11221a,
        0.35,
      )
      .setDepth(p.y - 1);
    this.fixtureImages.set(
      f.id,
      this.add
        .image(p.x, p.y, 'painted', frame)
        .setOrigin(0.5, frame === 1 ? 0.93 : 0.95)
        .setScale(f.scale)
        .setDepth(p.y),
    );
  }
  private addLabel(
    x: number,
    y: number,
    name: string,
    subtitle: string,
    offset: number,
  ) {
    const p = iso(x, y);
    this.add
      .text(p.x, p.y + offset, name, {
        fontFamily: 'Georgia',
        fontSize: '12px',
        color: '#e2d6ac',
        stroke: '#1d2c24',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(p.y + 500);
    this.add
      .text(p.x, p.y + offset + 16, subtitle, {
        fontFamily: 'Arial',
        fontSize: '10px',
        color: '#b4c1a4',
        stroke: '#1d2c24',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(p.y + 500);
  }
  private syncBuildings() {
    const s = this.store.state;
    for (const [id, obj] of this.built)
      if (!s.buildings.some((b) => b.id === id)) {
        obj.destroy();
        this.built.delete(id);
      }
    for (const b of s.buildings) {
      let obj = this.built.get(b.id);
      const p = iso(b.x, b.y);
      if (!obj) {
        if (b.kind === 'cottage')
          obj = this.add
            .image(p.x, p.y, 'painted', 2)
            .setScale(0.35)
            .setOrigin(0.5, 0.95)
            .setDepth(p.y);
        else {
          const g = this.add.graphics();
          if (b.kind === 'field') {
            this.poly(g, [0, -26, 52, 0, 0, 26, -52, 0], 0x5e462c);
            for (let i = -2; i <= 2; i++)
              for (let j = -2; j <= 2; j++) {
                const k = iso(i * 0.23, j * 0.23);
                g.lineStyle(2, 0xb8a85d);
                g.lineBetween(k.x, k.y, k.x, k.y - 12);
                g.fillStyle(0xd9c779);
                g.fillEllipse(k.x, k.y - 10, 4, 8);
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
          obj = this.add.container(p.x, p.y, [g]).setDepth(p.y);
        }
        this.built.set(b.id, obj);
      }
      obj.setPosition(p.x, p.y);
      obj.setAlpha(0.6 + b.condition * 0.004);
    }
  }
  beginBuild(kind: BuildingKind) {
    this.building = kind;
  }
  private blockedAt(x: number, y: number, ignore?: string) {
    if (water(x, y)) return true;
    if (
      fixtures.some(
        (f) =>
          f.id !== ignore &&
          f.kind !== 'camp' &&
          distance({ x, y }, f) <
            (f.kind === 'tree'
              ? 0.36
              : f.kind === 'rock' || f.kind === 'copper'
                ? 0.43
                : f.kind === 'berries' || f.kind === 'herbs'
                  ? 0.22
                  : 0.72),
      )
    )
      return true;
    return this.store.state.buildings.some(
      (b) => b.kind !== 'field' && distance({ x, y }, b) < 0.7,
    );
  }
  private validSite(x: number, y: number) {
    return (
      !water(x, y) &&
      !this.blockedAt(x, y) &&
      distance({ x, y }, this.store.state.player) > 1 &&
      villagers.every((npc) => distance({ x, y }, npc) > 1.5) &&
      fixtures.every((f) => distance({ x, y }, f) > 1.4) &&
      this.store.state.buildings.every((b) => distance({ x, y }, b) > 1.5)
    );
  }
  private nearest() {
    const p = this.store.state.player;
    return [
      ...fixtures.map((f) => ({ ...f, type: f.kind })),
      ...this.store.state.buildings.map((b) => ({ ...b, type: b.kind })),
      { id: 'trader', kind: 'stall', type: 'trader', ...trader, scale: 1 },
      { id: 'grower', kind: 'cottage', type: 'grower', ...grower, scale: 1 },
    ]
      .filter((t) => distance(t, p) < 1.7)
      .sort((a, b) => distance(a, p) - distance(b, p))[0];
  }
  interact() {
    if (this.ui.blocked || this.store.state.dead || this.building) return;
    const target = this.nearest();
    if (!target) {
      this.ui.toast('Move closer to a resource, trader, field, or hearth.');
      return;
    }
    const resourceKinds: Partial<Record<string, Gatherable>> = {
      tree: 'wood',
      rock: 'stone',
      berries: 'berries',
      herbs: 'herbs',
      copper: 'copper',
    };
    const resource = resourceKinds[target.type];
    if (resource) {
      const r = this.store.act({
        type: 'gather',
        kind: resource,
        id: target.id,
      });
      if (r.ok) {
        this.floatText(
          target.x,
          target.y,
          '+ ' + (resource === 'wood' ? 'timber' : resource),
          0xe2d197,
        );
        const image = this.fixtureImages.get(target.id);
        if (image)
          this.tweens.add({
            targets: image,
            angle: 3,
            duration: 70,
            yoyo: true,
            repeat: 1,
          });
      }
    } else if (target.type === 'trader' || target.id === 'market')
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
    else if (target.type === 'ruin') this.ui.legacy();
    else
      this.ui.toast(
        target.type === 'forge'
          ? 'The hearth burns. Metalworking is part of your legacy.'
          : 'A shelter against the years. Your family belongs here.',
      );
  }
  private floatText(x: number, y: number, message: string, color: number) {
    const p = iso(x, y),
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
    return (
      !this.boar.image.visible ||
      distance(this.store.state.player, this.boarPos) > 4
    );
  }
  private attack(magic: boolean) {
    const s = this.store.state;
    if (this.cooldown > 0) return;
    if (magic && s.player.mana < 15) {
      this.ui.toast('Not enough mana. It returns over time.');
      return;
    }
    if (!magic && s.player.stamina < 12) {
      this.ui.toast('Catch your breath. Stamina is low.');
      return;
    }
    this.cooldown = magic ? 0.6 : 0.35;
    const direction = this.movementAnimation.sample(
      0,
      0,
      this.facing.x,
      this.facing.y,
      false,
    );
    this.combatAnimation.start(magic, direction.frame >= 8, direction.flipX);
    if (magic) {
      s.player.mana -= 15;
      s.skills.magic += 1;
    } else s.player.stamina -= 12;
    const p = iso(s.player.x, s.player.y),
      effect = this.add.graphics().setDepth(p.y + 300);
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
    const range = magic ? 3.6 : 1.5;
    const ahead = (target: { x: number; y: number }) => {
      const screen = iso(target.x - s.player.x, target.y - s.player.y),
        len = Math.hypot(screen.x, screen.y);
      return (
        len < 1 ||
        (screen.x * this.facing.x + screen.y * this.facing.y) / len >
          (magic ? -0.1 : -0.2)
      );
    };
    if (
      this.boar.image.visible &&
      distance(s.player, this.boarPos) < range &&
      ahead(this.boarPos)
    ) {
      const damage = magic
        ? 20
        : (s.axe ? 18 : 10) +
          (s.race === 'orc' ? 4 : 0) +
          Math.floor(s.skills.combat / 30) * 2;
      this.boarHp -= damage;
      s.monster.hp = Math.max(0, this.boarHp);
      this.floatText(
        this.boarPos.x,
        this.boarPos.y,
        String(damage),
        magic ? 0xffba5d : 0xf2e4c3,
      );
      this.boar.image.setTint(0xffb198);
      this.time.delayedCall(100, () => this.boar.image.clearTint());
      if (this.boarHp <= 0) {
        this.boar.image.setVisible(false);
        this.boar.shadow.setVisible(false);
        this.store.act({ type: 'kill' });
      }
    } else {
      const target = villagers
        .filter((npc) => distance(s.player, npc) < range && ahead(npc))
        .sort((a, b) => distance(s.player, a) - distance(s.player, b))[0];
      if (target) {
        this.store.act({ type: 'harmNpc', name: target.name });
        this.floatText(target.x, target.y, 'Trust −30', 0xf2a497);
      }
    }
    this.store.emit();
  }
  update(_time: number, delta: number) {
    if (!this.ready) return;
    const dt = Math.min(delta / 1000, 0.05),
      s = this.store.state;
    const active = s.started && !this.ui.blocked && !s.dead;
    if (this.consume('escape')) {
      if (this.building) {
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
      const beforeYear = Math.floor(s.clock / 90);
      s.clock += dt;
      if (Math.floor(s.clock / 90) > beforeYear) {
        this.store.act({ type: 'year' });
        return;
      }
      this.cooldown = Math.max(0, this.cooldown - dt);
      this.combatAnimation.advance(dt);
      this.boarAttack = Math.max(0, this.boarAttack - dt);
      s.player.mana = clamp(s.player.mana + dt * 3, 0, maxMana(s));
      s.player.stamina = clamp(s.player.stamina + dt * 15);
      if (this.consume('build')) this.ui.build();
      if (this.consume('legacy')) this.ui.legacy();
      if (this.consume('interact')) this.interact();
      if (
        this.consume('jump') &&
        this.jumpTime <= 0 &&
        s.player.stamina >= 15
      ) {
        this.jumpTime = 0.65;
        s.player.stamina -= 15;
      }
      if (this.ui.blocked) return;
      let sx = Number(this.keys.right.isDown) - Number(this.keys.left.isDown),
        sy = Number(this.keys.down.isDown) - Number(this.keys.up.isDown);
      const len = Math.hypot(sx, sy);
      if (len) {
        sx /= len;
        sy /= len;
        this.facing = { x: sx, y: sy };
      }
      const guard = s.leftHand === 'shield' && this.keys.leftHand.isDown;
      if (guard) s.player.stamina = Math.max(0, s.player.stamina - dt * 5);
      const speed =
          145 * (s.race === 'beastkin' ? 1.15 : 1) * (guard ? 0.6 : 1),
        movement = uniso(sx * speed * dt, sy * speed * dt);
      const previous = iso(s.player.x, s.player.y);
      const nx = s.player.x + movement.x,
        ny = s.player.y + movement.y;
      if (!this.blockedAt(nx, s.player.y)) s.player.x = nx;
      if (!this.blockedAt(s.player.x, ny)) s.player.y = ny;
      if (this.consume('rightHand') || this.keys.rightHand.isDown)
        this.attack(s.rightHand === 'ember');
      const leftTap = this.consume('leftHand');
      if (s.leftHand === 'ember' && (leftTap || this.keys.leftHand.isDown))
        this.attack(true);
      this.jumpTime = Math.max(0, this.jumpTime - dt);
      const jump = Math.sin((this.jumpTime / 0.65) * Math.PI) * 33,
        p = iso(s.player.x, s.player.y);
      const pose = this.movementAnimation.sample(
        p.x - previous.x,
        p.y - previous.y,
        this.facing.x,
        this.facing.y,
        this.jumpTime > 0,
      );
      const combat = this.combatAnimation.pose;
      if (combat)
        this.setHeroFrame(combat.frame, combat.flipX, 'adventurer-combat');
      else this.setHeroFrame(pose.frame, pose.flipX);
      this.hero.image.setPosition(p.x, p.y - jump).setDepth(p.y);
      this.hero.shadow
        .setPosition(p.x, p.y)
        .setDepth(p.y - 0.5)
        .setScale(1 - jump / 100);
      this.marker
        .setPosition(p.x, p.y)
        .setDepth(p.y - 1)
        .setStrokeStyle(
          guard ? 2 : 1,
          guard ? 0x95cfc6 : 0xe7c585,
          guard ? 0.9 : 0.45,
        );
      this.marker.setSize(guard ? 48 : 34, guard ? 25 : 15);
      const current = this.cameras.main.midPoint;
      this.cameras.main.centerOn(
        Phaser.Math.Linear(current.x, p.x, 0.07),
        Phaser.Math.Linear(current.y, p.y - 20, 0.07),
      );
      this.updateBoar(dt, guard);
      this.updateWildlife(dt);
      for (const [id, image] of this.fixtureImages)
        image.setAlpha(
          (this.store.state.resources[id] ?? 0) > s.clock ? 0.48 : 1,
        );
      if (this.building) {
        const pointer = this.input.activePointer;
        pointer.updateWorldPoint(this.cameras.main);
        const q = uniso(pointer.worldX, pointer.worldY),
          x = Math.round(q.x),
          y = Math.round(q.y),
          v = iso(x, y);
        this.preview.clear();
        this.poly(
          this.preview,
          [v.x, v.y - 25, v.x + 50, v.y, v.x, v.y + 25, v.x - 50, v.y],
          this.validSite(x, y) ? 0xc6dca8 : 0xd87566,
          0.5,
        );
        this.ui.context(
          '<kbd>CLICK</kbd> Place ' +
            this.building +
            ' <span>· Escape cancels</span>',
        );
      } else {
        const target = this.nearest(),
          names: Record<string, string> = {
            tree: 'Gather timber',
            rock: 'Gather stone',
            berries: 'Gather berries',
            herbs: 'Gather herbs',
            copper: 'Gather copper',
            trader: 'Trade with Toren',
            grower: 'Talk to Mira',
            stall: 'Trade with Toren',
            camp: 'Rest by the hearth',
            field: 'Harvest grain',
            ruin: 'Remember your legacy',
            cottage: 'Inspect cottage',
            forge: 'Inspect copper hearth',
          };
        this.ui.context(target ? '<kbd>E</kbd> ' + names[target.type] : '');
        this.focusRing.setVisible(!!target);
        if (target) {
          const t = iso(target.x, target.y);
          this.focusRing.setPosition(t.x, t.y).setDepth(t.y - 1);
        }
      }
      this.hudTime += dt;
      if (this.hudTime > 0.2) {
        this.hudTime = 0;
        this.ui.render();
        this.drawMinimap();
      }
    } else {
      this.focusRing.setVisible(false);
      if (!s.started) {
        const p = iso(11, 10);
        this.cameras.main.centerOn(p.x, p.y - 20);
      }
    }
    const fp = iso(10, 10);
    this.fire.clear();
    this.fire.setDepth(fp.y + 1);
    const flicker = Math.sin(_time * 0.009) * 2;
    this.fire.fillStyle(0xffa747, 0.12);
    this.fire.fillEllipse(fp.x, fp.y - 5, 80, 40);
    this.poly(
      this.fire,
      [
        fp.x - 8,
        fp.y - 4,
        fp.x - 3,
        fp.y - 22 - flicker,
        fp.x + 3,
        fp.y - 13,
        fp.x + 6,
        fp.y - 26 + flicker,
        fp.x + 10,
        fp.y - 5,
        fp.x,
        fp.y,
      ],
      0xeb883a,
      0.9,
    );
    this.poly(
      this.fire,
      [fp.x - 4, fp.y - 3, fp.x + 1, fp.y - 17, fp.x + 5, fp.y - 4],
      0xf7d77e,
    );
  }
  private updateBoar(dt: number, guard: boolean) {
    const s = this.store.state;
    if (!this.boar.image.visible) {
      if (s.clock - s.monsterDefeatedAt >= 35) {
        this.boarHp = 50;
        this.boarPos = { ...boarHome };
        this.boar.image.setVisible(true);
        this.boar.shadow.setVisible(true);
      } else return;
    }
    const d = distance(s.player, this.boarPos);
    if (this.boarWarn > 0) {
      this.boarWarn -= dt;
      this.boar.image.setTint(0xe39468);
      if (this.boarWarn <= 0) {
        this.boar.image.clearTint();
        this.boarAttack = 1.6;
        if (d < 1.35 && this.jumpTime <= 0.1) {
          const damage = guard && s.player.stamina > 8 ? 3 : 14;
          this.store.act({ type: 'damage', amount: damage });
          this.floatText(
            s.player.x,
            s.player.y,
            guard ? 'Blocked' : '−' + damage,
            guard ? 0xaed8cd : 0xec9f8f,
          );
          this.cameras.main.shake(80, 0.002);
        }
      }
    } else if (d < 1.15 && this.boarAttack <= 0) {
      this.boarWarn = 0.65;
      this.floatText(this.boarPos.x, this.boarPos.y, '!', 0xf9bd60);
    } else {
      const target =
          d < 4.2 && distance(s.player, boarHome) < 6 ? s.player : boarHome,
        length = distance(target, this.boarPos);
      if (length > 0.85) {
        const step = dt * (target === boarHome ? 0.65 : 1.15),
          dx = ((target.x - this.boarPos.x) / length) * step,
          dy = ((target.y - this.boarPos.y) / length) * step;
        if (!this.blockedAt(this.boarPos.x + dx, this.boarPos.y + dy)) {
          this.boarPos.x += dx;
          this.boarPos.y += dy;
        }
      }
    }
    const p = iso(this.boarPos.x, this.boarPos.y);
    this.boar.image
      .setPosition(p.x, p.y + Math.sin(s.clock * 8))
      .setDepth(p.y)
      .setFlipX(iso(s.player.x, s.player.y).x > p.x);
    this.boar.shadow.setPosition(p.x, p.y).setDepth(p.y - 0.5);
    s.monster = {
      x: this.boarPos.x,
      y: this.boarPos.y,
      hp: Math.max(0, this.boarHp),
    };
  }
  private updateWildlife(dt: number) {
    const s = this.store.state;
    for (const animal of this.wildlife) {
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
        const before = iso(animal.x, animal.y);
        // Slide along obstacles; neither wildlife nor players can cross water.
        if (!this.blockedAt(animal.x + dx, animal.y)) {
          animal.x += dx;
          moved = true;
        }
        if (!this.blockedAt(animal.x, animal.y + dy)) {
          animal.y += dy;
          moved = true;
        }
        const after = iso(animal.x, animal.y);
        if (Math.abs(after.x - before.x) > 0.01)
          animal.image.setFlipX(after.x < before.x);
        if (!moved) animal.timer = 0;
      }
      const p = iso(animal.x, animal.y);
      const hop = moved
        ? Math.abs(Math.sin(s.clock * (near ? 15 : 6) + animal.phase)) *
          (animal.home.kind === 'rabbit' ? 3 : 1.3)
        : 0;
      animal.image.setPosition(p.x, p.y - hop).setDepth(p.y);
      animal.shadow.setPosition(p.x, p.y).setDepth(p.y - 0.5);
    }
  }
  private drawMinimap() {
    const canvas = document.querySelector<HTMLCanvasElement>('#minimap'),
      ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, 144, 112);
    const point = (x: number, y: number) => ({
      x: 72 + (x - y) * (60 / MAP_SIZE),
      y: 4 + (x + y) * (50 / MAP_SIZE),
    });
    for (let x = 0; x < MAP_SIZE; x++)
      for (let y = 0; y < MAP_SIZE; y++) {
        const p = point(x, y);
        ctx.fillStyle = water(x, y)
          ? '#294945'
          : {
              woodland: '#54705a',
              meadow: '#83925b',
              upland: '#888c7a',
              wetland: '#59766a',
            }[terrainAt(x, y)];
        ctx.fillRect(p.x, p.y, 3, 2);
      }
    for (const f of fixtures) {
      const p = point(f.x, f.y);
      ctx.fillStyle =
        f.kind === 'tree'
          ? '#243d32'
          : f.kind === 'berries'
            ? '#c77c8a'
            : f.kind === 'herbs'
              ? '#c2a8d0'
              : f.kind === 'copper'
                ? '#d49b68'
                : '#c5b785';
      ctx.fillRect(p.x, p.y, 3, 3);
    }
    for (const b of this.store.state.buildings) {
      const p = point(b.x, b.y);
      ctx.fillStyle = '#e6bb69';
      ctx.fillRect(p.x, p.y, 4, 3);
    }
    const p = point(this.store.state.player.x, this.store.state.player.y);
    ctx.fillStyle = '#f2dfae';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
    if (this.boar.image.visible) {
      const b = point(this.boarPos.x, this.boarPos.y);
      ctx.fillStyle = '#d18570';
      ctx.fillRect(b.x, b.y, 3, 3);
    }
  }
}
