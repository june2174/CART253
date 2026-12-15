/**
 * Make a Path
 * Juna Kim
 * 
 * Click to add points to the path. Make 8 points to complete the path!
 */

"use strict";

let points = [];
let goal = 8;
let done = false;

function setup() {
    createCanvas(600, 400);
    textAlign(CENTER, CENTER);
}

function resetPoints() {
    points = [];
    done = false;
}

function addPoint(x, y) {
    points.push({ x, y });
    if (points.length >= goal) done = true;
}

function drawPoints() {
    if (points.length > 1) {
        stroke(110, 195, 255);
        strokeWeight(3);
        noFill();
        beginShape();
        for (let p of points) vertex(p.x, p.y);
        endShape();
    }

    noStroke();
    fill(255, 205, 85);
    for (let p of points) {
        ellipse(p.x, p.y, 16, 16);
    }
}

function draw() {
    background(22);
    drawPoints();

    if (!done) {
        fill(255);
        textSize(16);
        text("Points: " + points.length + " / " + goal + "  |  R: reset", width / 2, 35);
    } else {
        fill(120, 235, 175);
        textSize(26);
        text("PATH COMPLETE!", width / 2, height / 2 - 15);
        fill(255);
        textSize(14);
        text("Click or press R to restart", width / 2, height / 2 + 20);
    }
}

function mousePressed() {
    if (done) {
        resetPoints();
        return;
    }
    addPoint(mouseX, mouseY);
}

function keyPressed() {
    if (key === "r" || key === "R") resetPoints();
}