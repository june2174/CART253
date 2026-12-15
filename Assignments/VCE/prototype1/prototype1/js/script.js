/**
 * Popping Circle
 * Juna Kim
 * 
 * Pop circle as you click it
 */

"use strict";

// Prototype 1
let count = 0;
let combo = 0;
let lastClickTime = 0;
let circleSize = 90;
let maxSize = 240;
let isPopped = false;

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
}

function resetProto1() {
    count = 0;
    combo = 0;
    circleSize = 80;
    isPopped = false;
}

function draw() {
    background(24);

    if (!isPopped) {
        if (circleSize >= maxSize) {
            isPopped = true;
        }

        if (combo > 0 && millis() - lastClickTime > 1000) {
            combo = 0;
        }

        let fillCol;
        if (circleSize >= 180) {
            fillCol = color(255, 115, 85);
        } else if (circleSize >= 125) {
            fillCol = color(255, 195, 65);
        } else {
            fillCol = color(90, 180, 255);
        }

        let drawSize = circleSize;
        if (combo >= 3) {
            drawSize += sin(frameCount * 0.3) * 7;
        }

        noStroke();
        fill(fillCol);
        ellipse(width / 2, height / 2, drawSize, drawSize);

        fill(255);
        textSize(18);
        text("Clicks: " + count + " | Size: " + nf(circleSize, 0, 0) + " / " + maxSize, width / 2, 38);

        textSize(13);
        fill(combo >= 3 ? color(135, 245, 175) : color(200));
        text("Combo: " + combo + (combo >= 3 ? " (HOT!)" : ""), width / 2, 66);

        textSize(12);
        fill(170);
        text("Click to inflate | B: +25 inflate | R: reset", width / 2, height - 24);
    } else {
        // Ending screen: circle popped
        noFill();
        stroke(255, 130, 95);
        strokeWeight(4);
        ellipse(width / 2, height / 2, maxSize + 30, maxSize + 30);

        noStroke();
        fill(255, 140, 105);
        textSize(30);
        text("POP! MAXED OUT", width / 2, height / 2 - 26);

        fill(255);
        textSize(17);
        text("Total clicks to pop: " + count, width / 2, height / 2 + 12);

        fill(190);
        textSize(13);
        text("Click or press R to inflate again", width / 2, height / 2 + 48);
    }
}

function mousePressed() {
    if (isPopped) {
        resetProto1();
        return;
    }

    combo = millis() - lastClickTime <= 1000 ? combo + 1 : 1;
    count += 1;
    circleSize += 12 + combo * 2;
    lastClickTime = millis();
}

function keyPressed() {
    if (key === "r" || key === "R") {
        resetProto1();
    } else if (key === "b" || key === "B") {
        if (!isPopped) {
            count += 1;
            circleSize += 25;
            lastClickTime = millis();
        }
    }
}