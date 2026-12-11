/**
 * GRAVITY SKI
 * Juna Kim
 * 
 * Gravity Ski Game
 * 
 * This is a skiing game where the player can flip gravity to ski on the ceiling or floor. 
 * The player must avoid obstacles and collect crystals while racing to the finish line.
 */

"use strict";

const W = 800;
const H = 500;
const PLAYER_SCREEN_X = 260;
const GRAVITY = 0.55;
const MAX_FALL = 13;
const MAX_LIVES = 3;
const FINISH_X = 7900;
const SPEED = [[0, 4.2], [1300, 5.0], [2500, 5.6], [3700, 4.8], [4900, 5.2], [5400, 6.8], [6100, 6.2], [7000, 7.2], [7900, 7.8]];

let cam = { x: 0, shake: 0 };
let player;
let slabs = [];
let game;
let obstacles = [];
let checkpoints = [];
let crystals = [];
let flakes = [];
let particles = [];
let rings = [];
let trail = [];
let flipFx = 0;
let gVisual = 1;
let SCALE = 1;


function newPlayer(x, y, g = 1) {
    return { x: x, y: y, vx: speedAt(x), vy: 0, g: g, grounded: false, airFlip: true, angle: 0 };
}

function newGame() {
    buildStage1();
    const start = slabs[0];
    game = { state: 'play', lives: MAX_LIVES, crystals: 0, deaths: 0, topSpeed: 0, deadTimer: 0, deathCause: '', cp: { x: 60, y: topAt(start, 60), g: 1 } };
    player = newPlayer(game.cp.x, game.cp.y - 2, 1);
    cam.x = player.x - PLAYER_SCREEN_X;
    particles = [];
    rings = [];
}

function buildStage1() {
    slabs = [];
    obstacles = [];
    checkpoints = [];
    crystals = [];

    // 1. Starting slope
    const f1 = floorPath([[-400, 250], [300, 270], [800, 330], [1500, 390]]);
    crystalsAlong(f1, 500, 1300, 160, 'top', 30);

    // 2. The first inversion
    const c1 = ceilPath([[1150, 110], [1700, 90], [2300, 75], [2750, 70]]);
    crystalsAlong(c1, 1500, 2200, 175, 'bottom', 30);
    onBottom(c1, 2560, 'rock');
    const f2 = floorPath([[2300, 330], [2900, 370], [3600, 410]]);
    checkpoints.push({ x: 2480, group: f2, reached: false });
    crystalsAlong(f2, 2650, 3250, 200, 'top', 30);
    onTop(f2, 3420, 'tree');

    // 3. Floating forest
    const c2 = ceilPath([[3150, 80], [3550, 70], [3950, 85]]);
    crystalsAlong(c2, 3350, 3800, 150, 'bottom', 30);
    const a = floating(3800, 4350, 250, 255, 30);
    onTop(a, 4250, 'tree');
    const c3 = ceilPath([[4100, 70], [4450, 75], [4800, 95]]);
    crystalsAlong(c3, 4250, 4600, 175, 'bottom', 30);
    onBottom(c3, 4720, 'icicle');
    const b = floating(4550, 5100, 265, 245, 30);
    checkpoints.push({ x: 4660, group: b, reached: false });
    onBottom(b, 4800, 'icicle');

    // 4. The upside-down mountain
    const c4 = ceilPath([[4950, 95], [5300, 60], [5600, 140], [5900, 70], [6050, 110]]);
    crystalsAlong(c4, 5100, 5900, 100, 'bottom', 28);
    const c = floating(5850, 6350, 300, 300, 30);
    checkpoints.push({ x: 5990, group: c, reached: false });
    onBottom(c, 6100, 'icicle');
    const c5 = ceilPath([[6200, 100], [6600, 60], [7000, 150], [7300, 80]]);
    crystalsAlong(c5, 6300, 6900, 120, 'bottom', 28);
    onBottom(c5, 7160, 'rock');

    // 5. Final jump
    const f6 = floorPath([[6900, 380], [7400, 400], [8200, 400], [8700, 400]]);
    crystalAt(7050, 300); crystalAt(7120, 330); crystalAt(7190, 350);
}

function respawn() {
    const cp = game.cp;
    player = newPlayer(cp.x, cp.y - cp.g * 2, cp.g);
    cam.x = player.x - PLAYER_SCREEN_X;
    game.state = 'play';
}

function die(cause) {
    if (game.state !== 'play') return;
    game.state = 'dead';
    game.deadTimer = 70;
    game.deathCause = cause;
    game.deaths++;
}

function setup() {
    createCanvas(W, H);
    for (let i = 0; i < 160; i++) {
        flakes.push({ x: random(W), y: random(H), z: random(0.3, 1), vy: 1, ph: random(TWO_PI) });
    }
    newGame();
    game.state = 'title';
}

function draw() {
    gVisual += (player.g - gVisual) * 0.08;
    drawBackground();
    updateGame();

    const targetX = player.x - PLAYER_SCREEN_X;
    cam.x += (targetX - cam.x) * 0.15;
    cam.shake *= 0.85;
    flipFx = max(0, flipFx - 0.04);

    updateFlakes();
    drawFlakes(false);

    push();
    if (flipFx > 0) {
        const k = sin(flipFx * PI);
        translate(W / 2, H / 2);
        scale(1 + k * 0.03, 1 - k * 0.14);
        rotate(k * 0.03 * player.g);
        translate(-W / 2, -H / 2);
    }

    translate(-cam.x + random(-cam.shake, cam.shake), random(-cam.shake, cam.shake));

    drawTerrain(); //draw the terrain
    drawFinish();
    drawCheckpoints();
    drawObstacles();
    drawCrystals();
    drawParticles();
    drawRings();
    drawTrail();
    if (game.state !== 'dead') {
        drawSkier(player);   //draw the skier
    }
    drawParticles();
    pop();

    drawFlakes(true);

    if (flipFx > 0) {
        noStroke();
        fill(80, 150, 255, flipFx * 70);
    }

    drawUI();
    if (game.state === 'title') drawTitle();
    if (game.state === 'dead') drawDeadMsg();
    if (game.state === 'gameover') drawGameOver();
    if (game.state === 'pause') drawPause();
    if (game.state === 'clear') drawClear();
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

function drawBackground() {
    const t = (1 - gVisual) / 2;
    const top = lerpColor(color(150, 200, 236), color(120, 128, 205), t);
    const bot = lerpColor(color(236, 245, 252), color(226, 216, 246), t);
    noStroke();
    for (let y = 0; y < H; y += 5) {
        fill(lerpColor(top, bot, y / H));   // 위→아래로 색 섞기
        rect(0, y, W, 6);
    }
    drawMountains(0.08, 70, 0.004, color(255, 255, 255, 60 + t * 60), true, 11);
    drawMountains(0.15, 180, 0.003, color(196, 214, 234), false, 3);
    drawMountains(0.3, 120, 0.005, color(168, 190, 220), false, 7);
    drawBgTrees(0.5);
}

function hash(n) {
    const s = Math.sin(n * 127.1) * 43758.5453;
    return s - Math.floor(s);
}

function drawMountains(par, amp, freq, col, upsideDown, seed) {
    const ox = cam.x * par;
    fill(col); noStroke();
    beginShape();
    vertex(0, upsideDown ? 0 : H);
    for (let x = 0; x <= W; x += 10) {
        const n = noise((x + ox) * freq, seed);
        const peak = abs(sin((x + ox) * freq * 3 + seed)) * 0.3;
        const h = (n * 0.8 + peak) * amp;
        vertex(x, upsideDown ? h : H - 140 - h);
    }
    vertex(W, upsideDown ? 0 : H);
    endShape(CLOSE);
}

function drawBgTrees(par) {
    const spacing = 46;
    const ox = cam.x * par;
    const first = floor(ox / spacing);
    noStroke();
    for (let i = -1; i < W / spacing + 2; i++) {
        const idx = first + i;
        const x = idx * spacing - ox + hash(idx) * 30;
        const h = 40 + hash(idx + 7) * 50;
        const base = H - 70 + hash(idx + 3) * 30;
        fill(80, 110, 145, 170);
        triangle(x - h * 0.3, base, x + h * 0.3, base, x, base - h);
        triangle(x - h * 0.24, base - h * 0.35, x + h * 0.24, base - h * 0.35, x, base - h * 1.15);
    }
    fill(222, 234, 246);
    rect(0, H - 50, W, 50);
}

function updateFlakes() {
    const vx = (game.state === 'play') ? player.vx : 1.2;
    for (const f of flakes) {
        const targetVy = player.g * (0.5 + f.z * 1.6);
        f.vy += (targetVy - f.vy) * 0.05;
        f.y += f.vy;
        f.x -= vx * f.z * 0.35 + sin(frameCount * 0.03 + f.ph) * 0.3;
        if (f.x < -5) f.x += W + 10;
        if (f.x > W + 5) f.x -= W + 10;
        if (f.y > H + 5) f.y -= H + 10;
        if (f.y < -5) f.y += H + 10;
    }
}

function drawFlakes(front) {
    noStroke();
    for (const f of flakes) {
        if (front !== (f.z >= 0.65)) continue;
        fill(255, 255, 255, 150 + f.z * 100);
        circle(f.x, f.y, 1.5 + f.z * 3);
    }
}

function updateGame() {
    if (game.state === 'play') {
        updatePlayer();
        if (game.state === 'play' && player.grounded) {
            if (random() < 0.7) {
                particles.push({
                    x: player.x - 10, y: player.y,
                    vx: -player.vx * random(0.1, 0.4),
                    vy: -player.g * random(0.5, 2),
                    life: random(10, 25), max: 25,
                    size: random(2, 4), col: [255, 255, 255]
                });
            }
            if (frameCount % 2 === 0) trail.push({ x: player.x, y: player.y });
        } else if (trail.length > 0 && trail[trail.length - 1] !== null) {
            trail.push(null);
        }
        while (trail.length > 140) trail.shift();
    } else if (game.state === 'dead') {
        game.deadTimer--;
        if (game.deadTimer <= 0) {
            game.lives--;
            if (game.lives <= 0) game.state = 'gameover';
            else respawn();
        }
    }
    if (game.state !== 'pause') updateEffects();
}

function updatePlayer() {
    const p = player;

    const target = speedAt(p.x);
    p.vx += (target - p.vx) * 0.04;

    if (p.grounded) {
        const s = p.surf;
        const slope = (p.g === 1)
            ? (s.t2 - s.t1) / (s.x2 - s.x1)
            : (s.b2 - s.b1) / (s.x2 - s.x1);
        p.vx += slope * p.g * 0.25;
    }
    p.vx = constrain(p.vx, 2.2, 11);
    game.topSpeed = max(game.topSpeed, p.vx);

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

    const cx = p.x, cy = p.y - p.g * 16, cr = 11;
    for (const o of obstacles) {
        if (abs(o.x - cx) > 80) continue;
        if (hitObstacle(o, cx, cy, cr)) {
            die('You hit a ' + o.type + '!');
            return;
        }
    }

    for (const c of crystals) {
        if (c.got) continue;
        if (dist(cx, cy, c.x, c.y) < 26) {   // 원끼리 거리로 판정
            c.got = true;
            game.crystals++;
        }
    }

    for (const cp of checkpoints) {
        if (!cp.reached && p.grounded && p.x >= cp.x && cp.group.includes(p.surf)) {
            cp.reached = true;
            game.cp = { x: p.x, y: p.y, g: p.g };
        }
    }

    if (p.x >= FINISH_X) game.state = 'clear';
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

    flipFx = 1;
    cam.shake = max(cam.shake, 5);
    rings.push({ x: p.x, y: p.y - p.g * 15, r: 10, life: 1 });
    for (let i = 0; i < 26; i++) {
        const a = random(TWO_PI), sp = random(1.5, 5);
        particles.push({
            x: p.x, y: p.y, vx: cos(a) * sp, vy: sin(a) * sp,
            life: random(20, 40), max: 40, size: random(2, 5), col: [90, 170, 255]
        });
    }
    for (const f of flakes) f.vy += p.g * random(2, 6);
}

function updateEffects() {
    for (const pt of particles) {
        pt.x += pt.vx; pt.y += pt.vy;
        pt.vx *= 0.96; pt.vy *= 0.96;
        pt.life--;
    }
    particles = particles.filter(pt => pt.life > 0);
    for (const r of rings) { r.r += 9; r.life -= 0.04; }
    rings = rings.filter(r => r.life > 0);
}

function drawParticles() {
    noStroke();
    for (const pt of particles) {
        fill(pt.col[0], pt.col[1], pt.col[2], 255 * (pt.life / pt.max));
        circle(pt.x, pt.y, pt.size);
    }
}

function drawRings() {
    noFill();
    for (const r of rings) {
        stroke(110, 180, 255, r.life * 220);
        strokeWeight(3 * r.life + 1);
        circle(r.x, r.y, r.r * 2);
    }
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
    const group = [];

    for (let i = 0; i < pts.length - 1; i++) {
        const s = {
            x1: pts[i][0], x2: pts[i + 1][0],
            t1: pts[i][1], t2: pts[i + 1][1],
            b1: 900, b2: 900, kind: 'floor'
        };
        slabs.push(s);
        group.push(s);
    }
    return group;
}

function ceilPath(pts) {
    const group = [];
    for (let i = 0; i < pts.length - 1; i++) {
        const s = {
            x1: pts[i][0], x2: pts[i + 1][0],
            t1: -400, t2: -400,
            b1: pts[i][1], b2: pts[i + 1][1], kind: 'ceil'
        };
        slabs.push(s);
        group.push(s);
    }
    return group;
}

function floating(x1, x2, y1, y2, th) {
    //top: y1 -> y2, bottom: y1 + th -> y2 + th
    const s = {
        x1: x1, x2: x2, t1: y1, t2: y2,
        b1: y1 + th, b2: y2 + th, kind: 'float'
    };
    slabs.push(s);
    return [s];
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
    //lives + crystals + speed
    noStroke(); fill(20, 30, 60, 110);
    rect(12, 12, 250, 56, 10);
    fill(255, 90, 100); textSize(18); textAlign(LEFT, CENTER);
    text('♥'.repeat(game.lives), 24, 30);
    fill(150, 230, 255); quad(30, 44, 36, 51, 30, 58, 24, 51);
    fill(255); textSize(14);
    text(game.crystals + ' / ' + crystals.length, 44, 51);
    text(kmh(player.vx) + ' km/h', 140, 51);

    //gravity + airflip
    fill(20, 30, 60, 110); rect(W - 130, 12, 118, 68, 10);
    fill(255); textAlign(CENTER, CENTER); textSize(11);
    text('GRAVITY', W - 90, 24);
    push();
    translate(W - 90, 54);
    rotate(player.g === 1 ? 0 : PI);
    fill(110, 180, 255);
    triangle(-11, 2, 11, 2, 0, 16);
    rect(-4, -14, 8, 17);
    pop();
    fill(player.grounded || player.airFlip ? color(110, 230, 180) : color(255, 255, 255, 60));
    circle(W - 32, 54, 12);
    fill(255); textSize(9); text('AIR', W - 32, 40);

    //progress bar
    const bx = 200, bw = 400, by = H - 22;
    const prog = constrain(player.x / FINISH_X, 0, 1);
    fill(20, 30, 60, 90); rect(bx, by, bw, 8, 4);
    fill(110, 180, 255); rect(bx, by, bw * prog, 8, 4);
    for (const cp of checkpoints) {
        fill(cp.reached ? color(255, 205, 70) : color(255, 255, 255, 160));
        circle(bx + bw * cp.x / FINISH_X, by + 4, 9);
    }
    fill(255); circle(bx + bw * prog, by + 4, 12);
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

//find the slab that contains the given x coordinate
function slabAt(group, x) {
    for (const s of group) if (x >= s.x1 && x <= s.x2) return s;
    return group[0];
}

//dir = -1 for top, 1 for bottom
function onTop(group, x, type) {
    const s = slabAt(group, x);
    obstacles.push({ type: type, x: x, y: topAt(s, x), dir: -1 });
}

function onBottom(group, x, type) {
    const s = slabAt(group, x);
    obstacles.push({ type: type, x: x, y: botAt(s, x), dir: 1 });
}

function crystalAt(x, y) {
    crystals.push({ x: x, y: y, got: false });
}

function crystalsAlong(group, x1, x2, step, side, off) {
    for (let x = x1; x <= x2; x += step) {
        const s = slabAt(group, x);
        if (side === 'top') crystalAt(x, topAt(s, x) - off);
        else crystalAt(x, botAt(s, x) + off);
    }
}

function obstacleRect(o) {
    const len = (o.type === 'tree') ? 64 : 44;
    const hw = (o.type === 'tree') ? 15 : 16;
    const y2 = o.y + o.dir * len;
    return [o.x - hw, min(o.y, y2), o.x + hw, max(o.y, y2)];
}

function hitObstacle(o, cx, cy, cr) {
    if (o.type === 'rock') {
        const rx = o.x, ry = o.y + o.dir * 16;
        return dist(cx, cy, rx, ry) < cr + 20;
    }

    const [x1, y1, x2, y2] = obstacleRect(o);
    const nx = constrain(cx, x1, x2);
    const ny = constrain(cy, y1, y2);
    return dist(cx, cy, nx, ny) < cr;
}

function drawObstacles() {
    for (const o of obstacles) {
        push();
        translate(o.x, o.y);
        if (o.dir === 1) scale(1, -1);
        noStroke();
        if (o.type === 'rock') {
            fill(95, 100, 115);
            ellipse(0, -16, 44, 34);
            fill(255);
            ellipse(-4, -28, 22, 10);
        } else if (o.type === 'tree') {
            fill(110, 80, 60); rect(-4, -14, 8, 14);
            fill(35, 75, 70);
            triangle(-18, -12, 18, -12, 0, -40);
            triangle(-15, -28, 15, -28, 0, -52);
            triangle(-11, -42, 11, -42, 0, -66);
        } else if (o.type === 'icicle') {
            fill(170, 220, 255);
            triangle(-16, 0, -6, 0, -11, -34);
            triangle(-7, 0, 7, 0, 0, -44);
            triangle(6, 0, 16, 0, 11, -28);
        }
        pop();
    }
}

function drawCheckpoints() {
    for (const cp of checkpoints) {
        const y = topAt(slabAt(cp.group, cp.x), cp.x);
        stroke(80); strokeWeight(3);
        line(cp.x, y, cp.x, y - 56);                       // 깃대
        noStroke();
        fill(cp.reached ? color(255, 205, 70) : color(235, 80, 90));
        triangle(cp.x, y - 56, cp.x + 28, y - 48, cp.x, y - 40);   // 깃발
        strokeWeight(1);
    }
}

function drawFinish() {
    const x = FINISH_X, y = 400;
    stroke(60); strokeWeight(5);
    line(x - 60, y, x - 60, y - 130);
    line(x + 60, y, x + 60, y - 130);
    noStroke();
    const sz = 12;
    for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 3; j++) {
            fill((i + j) % 2 === 0 ? 30 : 255);
            rect(x - 60 + i * sz, y - 150 + j * sz, sz, sz);
        }
    }
    fill(255, 80, 90);
    textAlign(CENTER, CENTER); textSize(14);
    text('FINISH', x, y - 165);
    strokeWeight(1);
}

function drawClear() {
    fill(0, 0, 0, 150); rect(0, 0, W, H);
    fill(255); textAlign(CENTER, CENTER);
    textSize(44); text('STAGE CLEAR!', W / 2, H / 2 - 90);
    textSize(17);
    text('Top speed  ' + kmh(game.topSpeed) + ' km/h', W / 2, H / 2 - 30);
    text('Crystals  ' + game.crystals + ' / ' + crystals.length, W / 2, H / 2);
    text('Falls  ' + game.deaths, W / 2, H / 2 + 30);

    const ratio = game.crystals / crystals.length;   // 크리스탈 비율 0~1
    let rank;
    if (game.deaths === 0 && ratio > 0.8) rank = 'S';
    else if (game.deaths <= 1 && ratio > 0.5) rank = 'A';
    else if (game.deaths <= 3) rank = 'B';
    else rank = 'C';

    fill(255, 200, 60); textSize(26);
    text('RANK  ' + rank, W / 2, H / 2 + 72);
    fill(255); textSize(15);
    text('Click or press ENTER to play again', W / 2, H / 2 + 110);
}

function startIfWaiting() {
    if (game.state === 'title' || game.state === 'gameover' || game.state === 'clear') {
        newGame();
        return true;
    }
    return false;
}

function speedAt(x) {
    if (x <= SPEED[0][0]) return SPEED[0][1];

    for (let i = 0; i < SPEED.length - 1; i++) {
        const [xa, va] = SPEED[i];
        const [xb, vb] = SPEED[i + 1];
        if (x <= xb) return va + (vb - va) * (x - xa) / (xb - xa);
    }
    return SPEED[SPEED.length - 1][1];
}

function drawCrystals() {
    for (const c of crystals) {
        if (c.got) continue;
        const y = c.y + sin(frameCount * 0.1 + c.x) * 4;
        push();
        translate(c.x, y);
        noStroke();
        fill(130, 220, 255, 60); circle(0, 0, 30);
        fill(150, 230, 255); quad(0, -11, 7, 0, 0, 11, -7, 0);
        fill(255, 255, 255, 200); quad(0, -11, 3, -2, 0, 4, -3, -2);
        pop();
    }
}

function kmh(v) { return Math.round(v * 12); }

function drawTrail() {
    noFill();
    for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        if (!a || !b) continue;
        const trailAlpha = map(i, 0, trail.length, 0, 160);
        stroke(150, 185, 225, trailAlpha); strokeWeight(2);
        line(a.x - 6, a.y, b.x - 6, b.y);
    }
}