import { TilemapGeneratorScene, TILE_W, TILE_H, mapHeight, mapWidth } from './scenes/MyScene.js';

const config = {
    type: Phaser.AUTO,
    title: 'Overlord Rising',
    description: '',
    parent: 'game-container',
    width: TILE_W * mapWidth,
    height: TILE_H * mapHeight,
    backgroundColor: '#000000',
    pixelArt: false,
    scene: [
        TilemapGeneratorScene
    ],
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
}

new Phaser.Game(config);
