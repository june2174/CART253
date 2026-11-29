/**
 * GRAVITY SKI
 * Juna Kim
 * 
 * HOW EMBARRASSING! I HAVE NO DESCRIPTION OF MY PROJECT!
 * PLEASE REMOVE A GRADE FROM MY WORK IF IT'S GRADED!
 */

"use strict";

const W = 800;
const H = 500;
const PLAYER_SCREEN_X = 260;
const GRAVITY = 0.55;
const MAX_FALL = 13;
const FLOOR_Y = 400;   //temporary floor
const CEIL_Y = 100;    //temporary ceiling

let cam = { x: 0 };
let player;

function newPlayer(x, y) {
    return { x: x, y: y, vx: 5, vy: 0, g: 1, grounded: false, airflip: true, angle: 0 };
}

function setup() {
    createCanvas(W, H);
    player = newPlayer(100, 300);
}

function draw() {
    background(200, 225, 245);
    updatePlayer();

    const targetX = player.x - PLAYER_SCREEN_X;
    cam.x += (targetX - cam.x) * 0.15;

    push();
    translate(-cam.x, 0);

    //reference point
    stroke(100);
    for (let x = 0; x < 5000; x += 200) {
        line(x, 400, x, 350);
        noStroke(); fill(80);
        text(x, x + 4, 345);
        stroke(100);
    }

    //temporary ground
    stroke(255); strokeWeight(4);
    line(0, 400, 5000, 400);
    strokeWeight(1);

    //temporary ceiling
    stroke(255); strokeWeight(4);
    line(0, 100, 5000, 100);
    strokeWeight(1);

    drawSkier(player);   //draw the skier
    pop();
}

function drawSkier(p) {
    push();
    translate(p.x, p.y);

    rotate(p.angle);
    scale(1, p.g);

    const crouch = map(p.vx, 2, 10, 0, 6) + (p.grounded ? 0 : -2);
    const t = frameCount * 0.25;
    const air = !p.grounded;

    //skies
    stroke(210, 50, 60); strokeWeight(3); strokeCap(ROUND);
    line(-18, -1, 18, -1);
    noFill();
    arc(18, -4, 8, 6, -HALF_PI, HALF_PI);
    stroke(170, 35, 45);
    line(-15, -3, 15, -3);

    //legs
    stroke(40, 50, 80); strokeWeight(4);
    const hipY = -16 + crouch;
    line(-4, -3, -2, hipY);
    line(4, -3, 2, hipY);

    //body
    noStroke(); fill(230, 70, 80);
    push();
    translate(0, hipY);
    rotate(0.25 + crouch * 0.03);
    rect(-6, -16, 12, 17, 4);

    //scarf
    fill(255, 210, 80);
    const flutter = sin(t * 2) * 3;
    beginShape();
    vertex(-4, -15); vertex(-16, -15 + flutter); vertex(-20, -11 + flutter * 1.4); vertex(-4, -11);
    endShape(CLOSE);

    //head
    fill(250, 215, 185); circle(1, -22, 12);
    fill(60, 90, 160); arc(1, -23, 13, 12, PI, TWO_PI);
    fill(255); circle(1, -30, 5);
    fill(40, 50, 70); rect(1, -24, 7, 3, 1);

    //arms+poles
    stroke(230, 70, 80); strokeWeight(3.5);
    const armSwing = air ? -0.8 : sin(t) * 0.2;
    line(0, -12, 9, -6 + armSwing * 4);
    stroke(90); strokeWeight(1.5);
    line(9, -6 + armSwing * 4, -8, 14);
    pop();

    pop();
}

function updatePlayer() {
    const p = player;
    p.vy += p.g * GRAVITY;
    p.vy = constrain(p.vy, -MAX_FALL, MAX_FALL);
    p.x += p.vx;
    p.y += p.vy;

    if (p.g === 1 && p.y > FLOOR_Y) {          //down gravity -> floor
        p.y = FLOOR_Y;
        p.vy = 0;
        p.grounded = true;
        p.airFlip = true;
    } else if (p.g === -1 && p.y < CEIL_Y) {   //up gravity -> ceiling
        p.y = CEIL_Y;
        p.vy = 0;
        p.grounded = true;
        p.airFlip = true;
    } else {
        p.grounded = false;
    }
}

function keyPressed() {
    if (key === ' ') {
        tryFlip();
        return false;      //prevent spacebar scrolling the page
    }
}

function tryFlip() {
    const p = player;

    //not on the ground and already used the air flip -> can't flip
    if (!p.grounded && !p.airFlip) return;

    //if airflip -> out of chance to flip again until grounded
    if (!p.grounded) p.airFlip = false;

    p.y -= p.g * 28;     //flip
    p.g *= -1;
    p.grounded = false;
}
