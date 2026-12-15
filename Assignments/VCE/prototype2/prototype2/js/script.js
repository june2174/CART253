/**
 * Bouncing Square
 * Juna Kim
 * 
 * HOW EMBARRASSING! I HAVE NO DESCRIPTION OF MY PROJECT!
 * PLEASE REMOVE A GRADE FROM MY WORK IF IT'S GRADED!
 */

"use strict";

//Prototype 2
let x = 110;
let y = 120;
let vx = 3.2;
let vy = 2.2;
let boxSize = 48;
let hitCount = 0;
let bandPushes = 0;
let goalHits = 10;
let isPaused = false;
let isFinished = false;
let wasInBand = false;

function setup() {
    createCanvas(600, 400);
    rectMode(CENTER);
}

function resetProto2() {
    x = 110;
    y = 120;
    vx = 3.2;
    vy = 2.2;
    hitCount = 0;
    bandPushes = 0;
    isPaused = false;
    isFinished = false;
    wasInBand = false;
}

function draw() {
    background(24);

    if (!isFinished) {
        let inBand = x > 220 && x < 380;

        //Count when entering the interfering band
        if (inBand && !wasInBand) {
            bandPushes += 1;
        }
        wasInBand = inBand;

        //Draw interfering center band
        noStroke();
        fill(inBand ? color(135, 45, 55) : color(38, 42, 52));
        rect(300, height / 2, 160, height);

        fill(255, 255, 255, 45);
        textSize(12);
        textAlign(CENTER, CENTER);
        text("PUSH BAND", 300, 22);
        textAlign(LEFT, BASELINE);

        if (!isPaused) {
            //Band pushes box downward and nudges horizontal velocity
            if (inBand) {
                vy = constrain(vy + 0.28, -10, 10);
                vx *= 0.985;
            }

            x += vx;
            y += vy;
        }

        let half = boxSize / 2;
        if (x - half < 0 || x + half > width) {
            vx = -vx;
            x = constrain(x, half, width - half);
            hitCount += 1;
        }
        if (y - half < 0 || y + half > height) {
            vy = -vy;
            y = constrain(y, half, height - half);
            hitCount += 1;
        }

        if (hitCount >= goalHits) {
            isFinished = true;
        }

        if (inBand) {
            fill(255, 110, 95);
        } else if (hitCount % 2 === 0) {
            fill(115, 215, 165);
        } else {
            fill(120, 185, 255);
        }

        rect(x, y, boxSize, boxSize);

        fill(255);
        textSize(15);
        text(
            "Hits: " + hitCount + " / " + goalHits + "  |  Band pushes: " + bandPushes + (isPaused ? " [PAUSED]" : ""),
            18,
            28
        );

        textSize(12);
        fill(180);
        text("Click: move | Space: pause | F: flip | Up/Down: speed | R: reset", 18, height - 18);
    } else {
        // Ending screen
        textAlign(CENTER, CENTER);
        fill(125, 235, 175);
        textSize(28);
        text("GOAL REACHED!", width / 2, height / 2 - 32);

        fill(255);
        textSize(17);
        text("10 wall hits completed (Band pushes: " + bandPushes + ")", width / 2, height / 2 + 8);

        fill(190);
        textSize(13);
        text("Click or press R to play again", width / 2, height / 2 + 46);
        textAlign(LEFT, BASELINE);
    }
}

function mousePressed() {
    if (isFinished) {
        resetProto2();
        return;
    }

    let half = boxSize / 2;
    x = constrain(mouseX, half, width - half);
    y = constrain(mouseY, half, height - half);
}

function keyPressed() {
    if (key === "r" || key === "R") {
        resetProto2();
    } else if (isFinished) {
        return;
    } else if (key === " ") {
        isPaused = !isPaused;
    } else if (key === "f" || key === "F") {
        vx = -vx;
        vy = -vy;
    } else if (keyCode === UP_ARROW) {
        vx = constrain(vx * 1.2, -11, 11);
        vy = constrain(vy * 1.2, -11, 11);
    } else if (keyCode === DOWN_ARROW) {
        vx *= 0.8;
        vy *= 0.8;
    }
}