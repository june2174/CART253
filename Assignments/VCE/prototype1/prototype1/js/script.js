/**
 * Title of Project
 * Juna Kim
 * 
 * HOW EMBARRASSING! I HAVE NO DESCRIPTION OF MY PROJECT!
 * PLEASE REMOVE A GRADE FROM MY WORK IF IT'S GRADED!
 */

"use strict";

// Prototype 1
let count = 0;
let combo = 0;
let lastClickTime = 0;
let circleSize = 90;
let modeLabel = "NORMAL";

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
}

function draw() {
    background(25);

    noStroke();
    fill(90, 180, 255);
    ellipse(width / 2, height / 2, circleSize, circleSize);

    fill(255);
    textSize(20);
    text("Count: " + count + " | Mode: " + modeLabel, width / 2, 45);

    textSize(14);
    fill(210);
    text("Combo: " + combo, width / 2, 75);

    textSize(12);
    fill(170);
    text("Click to count | R: reset", width / 2, height - 25);
}

function mousePressed() {
    count += 1;
    combo += 1;
    lastClickTime = millis();
}

function keyPressed() {
    if (key === "r" || key === "R") {
        count = 0;
        combo = 0;
        circleSize = 90;
        modeLabel = "NORMAL";
    }
}