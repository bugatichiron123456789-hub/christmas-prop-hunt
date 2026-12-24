import Phaser from 'phaser';
import { GameScene } from './GameScene.js';
import { HUDScene } from './HUDScene.js';

export function bootGame(parent) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const game = new Phaser.Game({
    type: Phaser.AUTO, parent, backgroundColor: '#0b1636',
    width: Math.round(window.innerWidth * dpr), height: Math.round(window.innerHeight * dpr),
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr },
    render: { antialias: true, roundPixels: false, powerPreference: 'high-performance' },
    input: { activePointers: 4 },
    fps: { target: 60 },
    scene: [GameScene, HUDScene],
  });
  game.registry.set('dpr', dpr);
  const fit = () => { game.scale.resize(Math.round(window.innerWidth * dpr), Math.round(window.innerHeight * dpr)); };
  window.addEventListener('resize', fit); window.addEventListener('orientationchange', () => setTimeout(fit, 200));
  return game;
}
