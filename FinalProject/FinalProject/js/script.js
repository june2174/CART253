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
const MAX_LIVES = 3;

let cam = { x: 0 };
let player;
let slabs = [];
let game;

function newPlayer(x, y) {
    return { x: x, y: y, vx: 5, vy: 0, g: 1, grounded: false, airflip: true, angle: 0 };
}

function newGame() {
    slabs = [];
    buildStage1();
    game = { state: 'play', lives: MAX_LIVES, deadTimer: 0, deathCause: '' };
    player = newPlayer(60, 200, 1);
}

function buildStage1() {
    slabs = [];
    floorPath([[-400, 250], [800, 330], [1500, 390]]);
    ceilPath([[1150, 110], [2300, 75]]);
    floating(1800, 2300, 250, 250, 30);
}

function respawn() {
    player = newPlayer(100, 200);
    cam.x = player.x - PLAYER_SCREEN_X;
    game.state = 'play';
}

function die(cause) {
    if (gamestate !== 'play') return;
    game.state = 'dead';
    game.deadTimer = 70;
    game.deathCause = cause;
}

function setup() {
    createCanvas(W, H);
    newGame();
    game.state = 'title';
    //player = newPlayer(100, 200);

    //landform testing
    //floorPath([[-400, 250], [800, 330], [1500, 390]]);
    //ceilPath([[1150, 110], [2300, 75]]);
    //floating(1800, 2300, 250, 250, 30);
}

function draw() {
    background(200, 225, 245);
    updateGame();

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
    if (game.state !== 'dead') {
        drawSkier(player);   //draw the skier
    }
    pop();

    drawUI();
    if (game.state === 'title') drawTitle();
    if (game.state === 'dead') drawDeadMsg();
    if (game.state === 'gameover') drawGameOver();
    if (game.state === 'pause') drawPause();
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

function updateGame() {
    if (game.state === 'play') {
        updatePlayer();
    } else if (game.state === 'dead') {
        game.deadTimer--;
        if (game.deadTimer <= 0) {
            game.lives--;
            if (game.lives <= 0) game.state = 'gameover';
            else respawn();
        }
    }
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
    if (game.state !== 'play') return;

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

function drawUI() {
    fill(0); noStroke(); textSize(16); textAlign(LEFT, TOP);
    text('LIVES: ' + game.lives, 12, 12);
}

function drawTitle() {
    fill(0, 0, 0, 120); rect(0, 0, W, H);
    fill(255); textAlign(CENTER, CENTER);
    textSize(44); text('GRAVITY SKI', W / 2, H / 2 - 40);
    textSize(18); text('Click or press ENTER to start', W / 2, H / 2 + 20);
    textSize(14); text('SPACE - Flip Gravity · R - Restart · P - Pause', W / 2, H / 2 + 50);
}

function drawDeadMsg() {
    fill(255); textAlign(CENTER, CENTER); textSize(28);
    text(game.deathCause, W / 2, H / 2);
}

function drawGameOver() {
    fill(0, 0, 0, 150); rect(0, 0, W, H);
    fill(255); textAlign(CENTER, CENTER);
    textSize(44); text('GAME OVER', W / 2, H / 2 - 20);
    textSize(18); text('Click or press ENTER to restart', W / 2, H / 2 + 30);
}

function drawPause() {
    fill(0, 0, 0, 120); rect(0, 0, W, H);
    fill(255); textAlign(CENTER, CENTER); textSize(36);
    text('PAUSED', W / 2, H / 2);
}

//Start new game if the game is in title or gameover state
function startIfWaiting() {
    if (game.state === 'title' || game.state === 'gameover') {
        newGame();
        return true;
    }
    return false;
}

function mousePressed() {
    startIfWaiting();
}

function keyPressed() {
    if (key === ' ') {
        if (!startIfWaiting() && game.state === 'play') tryFlip();
        return false;
    }
    if (keyCode === ENTER) {
        startIfWaiting();
        return false;
    }
    if (key === 'r' || key === 'R') {
        if (game.state !== 'title') newGame();
    }
    if (key === 'p' || key === 'P') {
        if (game.state === 'play') game.state = 'pause';
        else if (game.state === 'pause') game.state = 'play';
    }
}
