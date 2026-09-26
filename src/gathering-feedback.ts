import Phaser from 'phaser';
import type { Gatherable } from './model';
import { RESOURCE_KINDS } from './gathering';
import type { Fixture } from './world';

// Ground anchors describe the new art, not a change to the fixture's position.
export const DEPLETED_SPRITES = {
  tree: {
    file: 'depleted-tree',
    width: 64,
    originX: 0.5,
    originY: 0.7,
    shadow: 0.6,
  },
  rock: {
    file: 'depleted-stone',
    width: 86,
    originX: 0.5,
    originY: 0.69,
    shadow: 0.9,
  },
  iron: {
    file: 'depleted-iron',
    width: 84,
    originX: 0.5,
    originY: 0.66,
    shadow: 0.85,
  },
  herbs: {
    file: 'depleted-herbs',
    width: 42,
    originX: 0.51,
    originY: 0.82,
    shadow: 0.8,
  },
  berries: {
    file: 'depleted-berries',
    width: 64,
    originX: 0.5,
    originY: 0.84,
    shadow: 0.8,
  },
} as const;

type ResourceImage = {
  image: Phaser.GameObjects.Image;
  shadow?: Phaser.GameObjects.Container;
  kind: keyof typeof DEPLETED_SPRITES;
  texture: string;
  frame: string | number;
  originX: number;
  originY: number;
  scaleX: number;
  scaleY: number;
  depleted: boolean;
};
type Fragment = {
  image: Phaser.GameObjects.Graphics;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  spin: number;
};

/** Presentation only. Rewards and recovery remain owned by the game state. */
export class GatheringFeedback {
  private resources = new Map<string, ResourceImage>();
  private fragments: Fragment[] = [];
  private falls: {
    image: Phaser.GameObjects.Image;
    age: number;
    direction: number;
  }[] = [];

  constructor(private scene: Phaser.Scene) {}

  register(
    fixture: Fixture,
    image: Phaser.GameObjects.Image,
    shadow?: Phaser.GameObjects.Container,
  ) {
    if (!RESOURCE_KINDS[fixture.kind]) return;
    this.resources.set(fixture.id, {
      image,
      shadow,
      kind: fixture.kind as ResourceImage['kind'],
      texture: image.texture.key,
      frame: image.frame.name,
      originX: image.originX,
      originY: image.originY,
      scaleX: image.scaleX,
      scaleY: image.scaleY,
      depleted: false,
    });
    image.setData('depleted', false);
  }

  sync(recovery: Record<string, number>, clock: number) {
    for (const [id, resource] of this.resources) {
      const depleted = (recovery[id] ?? 0) > clock;
      if (depleted === resource.depleted) continue;
      resource.depleted = depleted;
      const { image, shadow } = resource;
      if (depleted) {
        const sprite = DEPLETED_SPRITES[resource.kind];
        image
          .setTexture('depleted-' + resource.kind)
          .setOrigin(sprite.originX, sprite.originY);
        image.setScale(sprite.width / image.frame.realWidth);
        shadow?.setScale(sprite.shadow);
      } else {
        image
          .setTexture(resource.texture, resource.frame)
          .setOrigin(resource.originX, resource.originY)
          .setScale(resource.scaleX, resource.scaleY);
        shadow?.setScale(1);
      }
      image.setAngle(0).setAlpha(1).setData('depleted', depleted);
    }
  }

  finishTree(id: string, playerScreenX: number) {
    const resource = this.resources.get(id);
    if (!resource || resource.depleted || resource.kind !== 'tree') return;
    const source = resource.image;
    const image = this.scene.add
      .image(source.x, source.y, resource.texture, resource.frame)
      .setOrigin(resource.originX, resource.originY)
      .setScale(resource.scaleX, resource.scaleY)
      .setDepth(source.depth + 0.1)
      .setName('falling-' + id);
    this.falls.push({
      image,
      age: 0,
      direction: source.x >= playerScreenX ? 1 : -1,
    });
  }

  burst(
    kind: Gatherable,
    x: number,
    y: number,
    beat: number,
    finishing = false,
    depth = y,
  ) {
    const plant = kind === 'herbs' || kind === 'berries';
    const wood = kind === 'wood';
    const colors = plant
      ? [0x769549, 0xa3b56b, 0x556f3d]
      : wood
        ? [0xc59a60, 0xe2c08c, 0x876241]
        : [0x99998a, 0xc0b7a0, kind === 'iron' ? 0x876851 : 0x727c76];
    // A bounded burst; no timers, tweens, callbacks or gameplay actions.
    for (let i = 0; i < (finishing ? 9 : 5); i++) {
      const seed = (beat * 17 + i * 11) % 23;
      const image = this.scene.add
        .graphics()
        .setDepth(depth + 0.2)
        .setName('gather-fragment');
      image.fillStyle(colors[i % colors.length], 1);
      if (plant) image.fillEllipse(0, 0, 5, 2.5);
      else if (wood) image.fillRect(-3, -1, 6, 2);
      else image.fillTriangle(-2.5, 2, 0, -2.5, 3, 1);
      const fragment = {
        image,
        x,
        y: y - (plant ? 8 : 18),
        vx: (seed - 11) * 4,
        vy: -40 - seed * 2,
        age: 0,
        life: 0.5 + (seed % 4) * 0.1,
        spin: (seed - 11) * 10,
      };
      image.setPosition(fragment.x, fragment.y);
      this.fragments.push(fragment);
    }
  }

  update(dt: number) {
    this.fragments = this.fragments.filter((fragment) => {
      fragment.age += dt;
      if (fragment.age >= fragment.life) {
        fragment.image.destroy();
        return false;
      }
      const t = fragment.age;
      fragment.image
        .setPosition(
          fragment.x + fragment.vx * t,
          fragment.y + fragment.vy * t + 100 * t * t,
        )
        .setAngle(fragment.spin * t)
        .setAlpha(Math.min(1, (fragment.life - t) * 4));
      return true;
    });
    this.falls = this.falls.filter((fall) => {
      fall.age += dt;
      const t = Math.min(1, fall.age / 0.85);
      if (t >= 1) {
        fall.image.destroy();
        return false;
      }
      fall.image
        .setAngle(fall.direction * 78 * t * t)
        .setAlpha(Math.min(1, (1 - t) / 0.45));
      return true;
    });
  }

  clear() {
    for (const fragment of this.fragments) fragment.image.destroy();
    for (const fall of this.falls) fall.image.destroy();
    this.fragments = [];
    this.falls = [];
  }
}
