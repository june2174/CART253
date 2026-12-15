/**
 * Green Tiles
 * Juna Kim
 * 
 * Click on the tiles to cycle through colors. Make all 6 tiles green to win!
 */

"use strict";

let tiles = [];
let done = false;

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
    initTiles();
}

function initTiles() {
    tiles = [0, 1, 0, 1, 0, 1]; // 0: blue, 1: yellow, 2: green
    done = false;
}

function cycleTile(i) {
    if (i >= 0 && i < tiles.length) {
        tiles[i] = (tiles[i] + 1) % 3;
    }
}

function drawTiles() {
    let w = 75;
    let gap = 12;
    let startX = (width - (w * tiles.length + gap * (tiles.length - 1))) / 2;
    let y = height / 2 - 40;

    for (let i = 0; i < tiles.length; i++) {
        let x = startX + i * (w + gap);
        if (tiles[i] === 0) fill(80, 145, 235);
        else if (tiles[i] === 1) fill(240, 195, 70);
        else fill(95, 215, 145);

        noStroke();
        rect(x, y, w, 80, 6);
    }
}

function allGreen() {
    for (let t of tiles) {
        if (t !== 2) return false;
    }
    return true;
}

function draw() {
    background(22);

    if (!done) {
        drawTiles();
        if (allGreen()) done = true;

        fill(255);
        textSize(16);
        text("Make all 6 tiles green  |  R: reset", width / 2, 40);
    } else {
        fill(115, 235, 165);
        textSize(26);
        text("ALL GREEN! DONE!", width / 2, height / 2 - 15);
        fill(255);
        textSize(14);
        text("Click or press R to restart", width / 2, height / 2 + 20);
    }
}

function mousePressed() {
    if (done) {
        initTiles();
        return;
    }
    let w = 75;
    let gap = 12;
    let startX = (width - (w * tiles.length + gap * (tiles.length - 1))) / 2;
    let y = height / 2 - 40;

    if (mouseY >= y && mouseY <= y + 80) {
        for (let i = 0; i < tiles.length; i++) {
            let x = startX + i * (w + gap);
            if (mouseX >= x && mouseX <= x + w) {
                cycleTile(i - 1);
                cycleTile(i);
                cycleTile(i + 1);
                break;
            }
        }
    }
}

function keyPressed() {
    if (key === "r" || key === "R") initTiles();
}