import Phaser from 'phaser';
import './style.css';
import './ui-materials.css';
import { GameStore } from './model';
import { WorldScene } from './scene';
import { GameUI } from './ui';
const store = new GameStore();
const ui = new GameUI(store);
const scene = new WorldScene(store, ui);
export const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game-canvas',
  backgroundColor: '#182c2b',
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: { antialias: true, roundPixels: false },
  scene: [scene],
  audio: { noAudio: true },
});
ui.scene = scene;
window.addEventListener('pagehide', () => game.loop.sleep());
window.addEventListener('pageshow', () => game.loop.wake());
