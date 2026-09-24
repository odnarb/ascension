import Phaser from 'phaser';
import './style.css';
import './ui-materials.css';
import './campaign.css';
import { GameStore } from './model';
import { WorldScene } from './scene';
import { GameUI } from './ui';
import { CampaignScene } from './campaign-scene';
const store = new GameStore();
const ui = new GameUI(store);
const scene = new WorldScene(store, ui);
const campaignScene = new CampaignScene(store, ui);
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
  scene: [scene, campaignScene],
  audio: { noAudio: true },
});
ui.scene = scene;
ui.campaignScene = campaignScene;
ui.routeGame = () => {
  if (!scene.isReady) return;
  if (store.state.journey.location === 'home') {
    if (game.scene.isActive('campaign')) game.scene.sleep('campaign');
    if (!game.scene.isActive('world')) game.scene.wake('world');
    scene.sync();
  } else {
    if (game.scene.isActive('world')) game.scene.sleep('world');
    if (!game.scene.isActive('campaign')) game.scene.run('campaign');
    campaignScene.sync();
  }
};
window.addEventListener('pagehide', () => game.loop.sleep());
window.addEventListener('pageshow', () => game.loop.wake());
