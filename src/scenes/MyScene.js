import { generateGraphFrom2DMap, generate2DMapFromGraph, extractPatterns, generateGraphFrom2dDims } from '../WFC/WFC_Main.js';
import { GraphStepper } from '../WFC/WFC_Objects.js';


export const TILE_W = 32;
export const TILE_H = 32;
export const mapWidth = 30;
export const mapHeight = 30;

// base courtousy of gemini bc wth even is phaser send help
export class TilemapGeneratorScene extends Phaser.Scene {
    constructor() {
        super('TilemapGeneratorScene');
        this.uniqueTiles = []; // Array of raw pixel data for each unique tile
        this.tileMapData = []; // 2D array of indexes
        // this.patterns;
        this.map; // TODO: make so map can update incrememnetally rather than rebuilding
        this.mapTexture;
        this.graph;
        this.stepper;
        this.timer = 0;
        this.stepRes = 99;
    }

    preload() {
        this.load.image('testImage', 'assets/test2.png');
    }

    create() {

        const texture = this.textures.get('testImage').getSourceImage();
        const width = texture.width;
        const height = texture.height;

        // 1. Get the pixel data
        const canvas = this.textures.createCanvas('temp', width, height);
        canvas.draw(0, 0, texture);
        const imageData = canvas.context.getImageData(0, 0, width, height).data;

        // 2. Use a Map to track unique tile signatures (fingerprints)
        // Key: string of pixels, Value: index in uniqueTiles array
        const tileLibrary = new Map();

        for (let y = 0; y < height; y += TILE_H) {
            const row = [];
            for (let x = 0; x < width; x += TILE_W) {

                // Extract the pixel data for this specific tile
                const tilePixels = this.getTilePixelData(imageData, x, y, TILE_W, TILE_H, width);

                // Create a unique string "fingerprint" of the tile
                const fingerprint = tilePixels.join(',');

                if (!tileLibrary.has(fingerprint)) {
                    // New unique tile found! 
                    const newIndex = this.uniqueTiles.length;
                    tileLibrary.set(fingerprint, newIndex);
                    this.uniqueTiles.push(tilePixels);
                    row.push(newIndex);

                    // // Visual Debug: Create a "palette" of unique tiles at the bottom
                    // this.add.image(newIndex * (TILE_W + 5), height + 50, 'testImage')
                    //     .setCrop(x, y, TILE_W, TILE_H)
                    //     .setOrigin(0);
                } else {
                    // We've seen this tile before, use the existing index
                    row.push(tileLibrary.get(fingerprint));
                }
            }
            this.tileMapData.push(row);
        }

        console.log("Unique Tiles Found:", this.uniqueTiles.length);
        console.log("2D Map Representation:", this.tileMapData);

        let graph = generateGraphFrom2DMap(this.tileMapData);
        // let map = generate2DMapFromGraph(graph, this.tileMapData[0].length, this.tileMapData.length);

        let patterns = extractPatterns(graph);
        console.log("pat:", patterns);


        this.graph = generateGraphFrom2dDims(mapWidth, mapHeight, patterns);
        // dijkstras(graphNew, patterns); 
        this.stepper = new GraphStepper(this.graph, patterns);

        // Create the canvas ONCE and store a reference to it
        const fullWidth = mapWidth * TILE_W;
        const fullHeight = mapHeight * TILE_H;
        this.mapTexture = this.textures.createCanvas('generatedMap', fullWidth, fullHeight);

        // Add the image to the screen ONCE
        this.add.image(0, 0, 'generatedMap').setOrigin(0);


        this.map = generate2DMapFromGraph(this.graph, mapWidth, mapHeight);

        // console.log(this.map);

        this.drawMapFromData(this.map, this.uniqueTiles, TILE_W, TILE_H);


        this.input.keyboard.on('keydown-R', () => {
            this.regen();
        });

        // Clean up
        this.textures.remove('temp');
    }

    /**
     * Extracts a flat Uint8 array of just the pixels in the NxM box
     */
    getTilePixelData(data, startX, startY, tileW, tileH, imgW) {
        const pixels = [];
        for (let y = startY; y < startY + tileH; y++) {
            for (let x = startX; x < startX + tileW; x++) {
                const index = (y * imgW + x) * 4;
                pixels.push(data[index], data[index + 1], data[index + 2], data[index + 3]);
            }
        }
        return pixels;
    }


    /**
     * @param {Array} mapData - Your 2D array of indices [[0,1], [0,0]]
     * @param {Array} tileLibrary - Your array of unique tile pixel data
     * @param {number} tw - Tile Width
     * @param {number} th - Tile Height
     */
    drawMapFromData(mapData, tileLibrary, tw, th) {
        // Get the reference to the existing canvas texture
        const destTexture = this.textures.get('generatedMap');
        const ctx = destTexture.context;

        // Clear the previous frame so it's clean (optional but recommended)
        ctx.clearRect(0, 0, destTexture.width, destTexture.height);

        for (let r = 0; r < mapData.length; r++) {
            for (let c = 0; c < mapData[0].length; c++) {
                const tileIndex = mapData[r][c];
                let pixelData;
                if (tileIndex === -1) {
                    // continue;
                    pixelData = [];

                    for (let _ of tileLibrary[0]) {
                        pixelData.push(255 - Math.floor(255 * this.graph[r * mapData.length + c].getEntropy() / (4 * mapData.length * mapData[0].length)));
                    }
                }
                else {
                    pixelData = tileLibrary[tileIndex];
                }

                // console.log(pixelData);
                const imgData = new ImageData(new Uint8ClampedArray(pixelData), tw, th);

                ctx.putImageData(imgData, c * tw, r * th);
            }
        }

        // This is the important part: push the changes to the GPU
        destTexture.refresh();
    }

    update(time, delta) {
        this.timer += delta;
        if (this.timer > 1 && this.stepRes > 0) {
            this.stepRes = this.stepper.step();
            if (this.stepRes == -1) {
                this.regen();
            }

            this.map = generate2DMapFromGraph(this.graph, mapWidth, mapHeight);

            // console.log(this.map);

            this.drawMapFromData(this.map, this.uniqueTiles, TILE_W, TILE_H);
            this.timer = 0;
        }
    }

    regen() {
        this.stepRes = 99;
        this.graph = generateGraphFrom2dDims(mapWidth, mapHeight, this.stepper.patterns);
        // dijkstras(graphNew, patterns); 
        this.stepper = new GraphStepper(this.graph, this.stepper.patterns);
    }
}