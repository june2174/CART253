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
//const FLOOR_Y = 400;   //temporary floor
//const CEIL_Y = 100;    //temporary ceiling

let cam = { x: 0 };
let player;
let slabs = [];

function newPlayer(x, y) {
    return { x: x, y: y, vx: 5, vy: 0, g: 1, grounded: false, airflip: true, angle: 0 };
}

function setup() {
    createCanvas(W, H);
    player = newPlayer(100, 200);

    //landform testing
    floorPath([[-400, 250], [800, 330], [1500, 390]]);
    ceilPath([[1150, 110], [2300, 75]]);
    floating(1800, 2300, 250, 250, 30);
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
    //stroke(255); strokeWeight(4);
    //line(0, 400, 5000, 400);
    //strokeWeight(1);

    //temporary ceiling
    //stroke(255); strokeWeight(4);
    //line(0, 100, 5000, 100);
    //strokeWeight(1);

    drawTerrain(); //draw the terrain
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

    const prevY = p.y;
    const wasGrounded = p.grounded;
    p.x += p.vx;
    p.y += p.vy;

    let landed = false;
    for (const s of slabs) {
        if (p.x < s.x1 || p.x > s.x2) continue;
        const sy = (p.g === 1) ? topAt(s, p.x) : botAt(s, p.x);

        const snap = wasGrounded ? 18 : 0;
        const tol = wasGrounded ? 18 : 6;

        let passed;
        if (p.g === 1) {
            passed = (p.y >= sy - snap && prevY <= sy + tol);
        }
        else {
            passed = (p.y <= sy + snap && prevY >= sy - tol);
        }

        if (passed) {
            p.y = sy;
            p.vy = 0;
            p.grounded = true;
            p.airFlip = true;
            p.surf = s; //the slab the player is currently on
            landed = true;
            break;
        }
    }
    if (!landed) p.grounded = false;

    //slope gradient
    let targetAngle = 0;
    if (p.grounded) {
        const s = p.surf;
        const slope = (p.g === 1)
            ? (s.t2 - s.t1) / (s.x2 - s.x1)
            : (s.b2 - s.b1) / (s.x2 - s.x1);
        targetAngle = atan(slope)
    }
    p.angle += (targetAngle - p.angle) * 0.25;

    const bodyPoints = [[0, 8], [0, 18], [0, 26], [8, 14]];
    for (const [dx, h] of bodyPoints) {
        const bx = p.x + dx;
        const by = p.y - p.g * h;
        for (const s of slabs) {
            if (bx < s.x1 || bx > s.x2) continue;
            if (by > topAt(s, bx) && by < botAt(s, bx)) {
                die('You hit the terrain!');
                return;
            }
        }
    }

    if (p.y > H + 80 || p.y < - 80) {
        die('You fall!')
        return;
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

//landscape
function topAt(s, x) {
    return s.t1 + (s.t2 - s.t1) * (x - s.x1) / (s.x2 - s.x1);
}
function botAt(s, x) {
    return s.b1 + (s.b2 - s.b1) * (x - s.x1) / (s.x2 - s.x1);
}

function floorPath(pts) {
    //floor slabs
    for (let i = 0; i < pts.length - 1; i++) {
        slabs.push({
            x1: pts[i][0], x2: pts[i + 1][0],
            t1: pts[i][1], t2: pts[i + 1][1],
            b1: 900, b2: 900, kind: 'floor'
        });
    }
}

function ceilPath(pts) {
    for (let i = 0; i < pts.length - 1; i++) {
        slabs.push({
            x1: pts[i][0], x2: pts[i + 1][0],
            t1: -400, t2: -400,
            b1: pts[i][1], b2: pts[i + 1][1], kind: 'ceil'
        });
    }
}

function floating(x1, x2, y1, y2, th) {
    //top: y1 -> y2, bottom: y1 + th -> y2 + th
    slabs.push({
        x1: x1, x2: x2, t1: y1, t2: y2,
        b1: y1 + th, b2: y2 + th, kind: 'float'
    });
}

function drawTerrain() {
    for (const s of slabs) {
        //if values are out of screen, clamp them to avoid drawing too far
        const ty1 = max(s.t1, -60), ty2 = max(s.t2, -60);
        const by1 = min(s.b1, H + 60), by2 = min(s.b2, H + 60);

        //colors
        if (s.kind === 'floor') fill(208, 223, 240);
        else if (s.kind === 'ceil') fill(72, 86, 122);
        else fill(118, 136, 178);
        noStroke();

        quad(s.x1, ty1, s.x2, ty2, s.x2, by2, s.x1, by1);

        // draw white lines on surfaces
        stroke(255); strokeWeight(6);
        if (s.kind === 'floor' || s.kind === 'float') line(s.x1, s.t1, s.x2, s.t2);
        if (s.kind === 'ceil' || s.kind === 'float') line(s.x1, s.b1, s.x2, s.b2);
        strokeWeight(1);
    }
}

//temporary death function
function die(cause) {
    console.log(cause);
    player = newPlayer(100, 200);
    cam.x = player.x - PLAYER_SCREEN_X;
}
