/**
 * Catch the Bubbles
 * Juna Kim
 * 
 * Click on the bubbles to score points. Avoid missing or you will lose lives!
 */

"use strict";

let bubbles = [];
let score = 0;
let missed = 0;
let state = "PLAY"; //"PLAY", "WIN", "LOSE"

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
    spawnBubble();
}

function resetGame() {
    bubbles = [];
    score = 0;
    missed = 0;
    state = "PLAY";
    spawnBubble();
}

function spawnBubble() {
    bubbles.push({
        x: random(50, width - 50),
        y: 0,
        r: 25,
        speed: random(2, 3.5)
    });
}

function drawBubbles() {
    for (let i = bubbles.length - 1; i >= 0; i--) {
        let b = bubbles[i];
        b.y += b.speed;
        fill(105, 195, 255);
        noStroke();
        ellipse(b.x, b.y, b.r * 2);

        if (b.y - b.r > height) {
            bubbles.splice(i, 1);
            missed += 1;
        }
    }
}

function draw() {
    background(22);

    if (state === "PLAY") {
        if (frameCount % 45 === 0) spawnBubble();
        drawBubbles();

        if (score >= 10) state = "WIN";
        if (missed >= 5) state = "LOSE";

        fill(255);
        textSize(16);
        text("Score: " + score + "/10  |  Missed: " + missed + "/5", width / 2, 30);
    } else {
        fill(255);
        textSize(26);
        text(state === "WIN" ? "YOU WIN!" : "GAME OVER", width / 2, height / 2 - 15);
        textSize(14);
        text("Click or press R to restart", width / 2, height / 2 + 20);
    }
}

function mousePressed() {
    if (state !== "PLAY") {
        resetGame();
        return;
    }
    for (let i = bubbles.length - 1; i >= 0; i--) {
        let b = bubbles[i];
        if (dist(mouseX, mouseY, b.x, b.y) <= b.r) {
            bubbles.splice(i, 1);
            score += 1;
            break;
        }
    }
}

function keyPressed() {
    if (key === "r" || key === "R") resetGame();
}