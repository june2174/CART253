/**
 * Target Zone
 * Juna Kim
 * 
 * Adjust Target Zone radius and click inside the circle to score points. Avoid missing or you will lose lives!
 */

"use strict";

//Prototype 3
let px = 100;
let py = 100;
let zoneRadius = 85;
let score = 0;
let lives = 3;
let statusText = "Aim inside the circle and click";

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
}

function draw() {
    background(20);

    let cx = width / 2;
    let cy = height / 2;
    let d = dist(px, py, cx, cy);
    let inside = d < zoneRadius;

    if (lives > 0) {
        //Active play state
        noStroke();
        fill(inside ? color(65, 165, 115) : color(50, 58, 75));
        ellipse(cx, cy, zoneRadius * 2, zoneRadius * 2);

        //Inner bullseye ring for bonus points
        noFill();
        stroke(255, 255, 255, 90);
        strokeWeight(2);
        ellipse(cx, cy, zoneRadius, zoneRadius);

        noStroke();
        fill(255, 215, 85);
        ellipse(px, py, 16, 16);

        fill(255);
        textSize(17);
        text("Score: " + score + "  |  Lives: " + lives, width / 2, 34);

        textSize(13);
        fill(inside ? color(145, 245, 180) : color(200));
        text(statusText, width / 2, height - 44);

        textSize(11);
        fill(150);
        text("[ / ] : change target radius (" + zoneRadius + "px)", width / 2, height - 22);
    } else {
        //Game over state
        fill(255, 105, 105);
        textSize(28);
        text("NO LIVES LEFT", width / 2, height / 2 - 30);

        fill(255);
        textSize(18);
        text("Final Score: " + score, width / 2, height / 2 + 8);

        fill(190);
        textSize(13);
        text("Click anywhere or press R to play again", width / 2, height / 2 + 45);
    }
}

function resetGame() {
    score = 0;
    lives = 3;
    zoneRadius = 85;
    statusText = "Aim inside the circle and click";
}

function mouseMoved() {
    px = mouseX;
    py = mouseY;
}

function mousePressed() {
    px = mouseX;
    py = mouseY;

    if (lives <= 0) {
        resetGame();
        return;
    }

    let d = dist(px, py, width / 2, height / 2);
    if (d < zoneRadius / 2) {
        score += 2;
        statusText = "BULLSEYE! +2 score";
    } else if (d < zoneRadius) {
        score += 1;
        statusText = "HIT! +1 score";
    } else {
        lives -= 1;
        statusText = "MISS! -1 life";
    }
}

function keyPressed() {
    if (key === "r" || key === "R") {
        resetGame();
    } else if (key === "[") {
        zoneRadius = max(35, zoneRadius - 10);
    } else if (key === "]") {
        zoneRadius = min(160, zoneRadius + 10);
    }
}