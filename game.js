let birdY;
let birdVelocity = 0;
let wingFlapTimer = 0;
let blinkTimer = 0;
let gameOver = false;
let gameOverAt = 0;
let score = 0;
let grassBlades = [];
let groundLeaves = [];
let groundFlowers = [];
let pipes = [];
let crows = [];
let groundOffset = 0;
const gravity = 0.45;
const flapStrength = -8.5;
const birdSize = 36;
const groundHeight = 80;
const groundSpeed = 1.5;
const wingFlapDuration = 12;
const blinkDuration = 6;
const pipeWidth = 64;
const pipeGap = 160;
const pipeSpeed = 3;
const pipeSpawnInterval = 90;

function setup(){
    createCanvas(innerWidth, innerHeight);
    birdY = height / 2;

    for (let i = 0; i < width / 8; i++) {
        grassBlades.push({
            x: random(width),
            height: random(4, 12),
            lean: random(-4, 4)
        });

        if (random() < 0.6) {
            groundLeaves.push({
                x: random(width),
                y: random(12, groundHeight - 8),
                size: random(4, 9)
            });
        }
    }

    let flowerCount = floor(random(1, 4));
    for (let i = 0; i < flowerCount; i++) {
        groundFlowers.push({
            x: random(width),
            stemHeight: random(10, 18),
            petalColor: floor(random(3))
        });
    }

    for (let i = 0; i < 3; i++) {
        crows.push({
            x: random(width),
            y: random(height * 0.48, height * 0.66),
            speed: random(0.8, 1.5),
            size: random(0.45, 0.7),
            phase: random(TWO_PI)
        });
    }
}

function windowResized(){
    resizeCanvas(innerWidth, innerHeight);
    birdY = constrain(birdY, birdSize / 2, height - groundHeight - birdSize / 2);
    pipes = [];
}

function draw(){
    if (gameOver) {
        drawResultsOverlay();
        return;
    }

    background(135, 206, 235);
    groundOffset -= groundSpeed;

    drawCloud(width * 0.18, height * 0.24, 1);
    drawCloud(width * 0.52, height * 0.34, 0.85);

    let sunPulse = (sin(frameCount * 0.04) + 1) / 2;
    let sunX = width - 100;
    let sunY = 100;
    noStroke();
    fill(255, 235, 150, 30);
    ellipse(sunX, sunY, 130 + sunPulse * 45);
    fill(255, 225, 120, 55);
    ellipse(sunX, sunY, 90 + sunPulse * 30);
    fill(255, 225, 90);
    ellipse(sunX, sunY, 44);

    let mountainBaseY = height - groundHeight;
    let farPeakX = width * 0.35;
    let farPeakY = height * 0.52;
    let farSnowDepth = 0.32;
    let farSnowY = farPeakY + (mountainBaseY - farPeakY) * farSnowDepth;
    let farSnowLeftX = farPeakX * (1 - farSnowDepth);
    let farSnowRightX = farPeakX + (width * 0.72 - farPeakX) * farSnowDepth;

    fill(115, 155, 180);
    triangle(0, mountainBaseY, farPeakX, farPeakY, width * 0.72, mountainBaseY);
    fill(240, 248, 255);
    triangle(farPeakX, farPeakY, farSnowLeftX, farSnowY, farSnowRightX, farSnowY);

    let nearPeakX = width * 0.72;
    let nearPeakY = height * 0.58;
    let nearSnowDepth = 0.32;
    let nearSnowY = nearPeakY + (mountainBaseY - nearPeakY) * nearSnowDepth;
    let nearSnowLeftX = nearPeakX - (nearPeakX - width * 0.38) * nearSnowDepth;
    let nearSnowRightX = nearPeakX + (width - nearPeakX) * nearSnowDepth;

    fill(90, 135, 165);
    triangle(width * 0.38, mountainBaseY, nearPeakX, nearPeakY, width, mountainBaseY);
    fill(240, 248, 255);
    triangle(nearPeakX, nearPeakY, nearSnowLeftX, nearSnowY, nearSnowRightX, nearSnowY);

    for (const crow of crows) {
        drawCrow(crow);
    }

    if (frameCount % pipeSpawnInterval === 0) {
        let maxTopHeight = height - groundHeight - pipeGap - 50;
        let topHeight = random(50, max(51, maxTopHeight));
        let lowerPipeY = topHeight + pipeGap;
        pipes.push({
            x: width,
            topHeight: topHeight,
            passed: false,
            upperBranch: {
                y: random(20, max(21, topHeight - 18)),
                side: random() < 0.5 ? -1 : 1,
                tilt: random(-6, 6),
                forkTilt: random(-8, 8)
            },
            lowerBranch: {
                y: random(lowerPipeY + 22, height - groundHeight - 5),
                side: random() < 0.5 ? -1 : 1,
                tilt: random(-6, 6),
                forkTilt: random(-8, 8)
            }
        });
    }

    fill(135, 82, 43);
    for (const pipe of pipes) {
        pipe.x -= pipeSpeed;
        if (!pipe.passed && pipe.x + pipeWidth < width / 3) {
            pipe.passed = true;
            score++;
        }

        let lowerPipeY = pipe.topHeight + pipeGap;
        rect(pipe.x, 0, pipeWidth, pipe.topHeight - 18);
        rect(pipe.x, lowerPipeY + 18, pipeWidth, height - groundHeight - lowerPipeY - 18);

        drawWoodBranch(pipe.x, pipe.upperBranch);
        drawWoodBranch(pipe.x, pipe.lowerBranch);

        fill(170, 115, 64);
        rect(pipe.x - 5, pipe.topHeight - 18, pipeWidth + 10, 18);
        rect(pipe.x - 5, lowerPipeY, pipeWidth + 10, 18);

        stroke(95, 55, 30);
        strokeWeight(2);
        line(pipe.x + 17, 0, pipe.x + 17, pipe.topHeight - 18);
        line(pipe.x + 43, 0, pipe.x + 43, pipe.topHeight - 18);
        line(pipe.x + 17, lowerPipeY + 18, pipe.x + 17, height - groundHeight);
        line(pipe.x + 43, lowerPipeY + 18, pipe.x + 43, height - groundHeight);

        noStroke();
        fill(105, 62, 34);
        ellipse(pipe.x + 31, pipe.topHeight * 0.6, 10, 6);
        ellipse(pipe.x + 31, lowerPipeY + 35, 10, 6);
        fill(135, 82, 43);
    }
    pipes = pipes.filter(pipe => pipe.x + pipeWidth > 0);

    birdVelocity += gravity;
    birdY += birdVelocity;
    if (birdY + birdSize / 2 > height - groundHeight) {
        birdY = height - groundHeight - birdSize / 2;
        birdVelocity = 0;
    }

    let birdLeft = width / 3 - 25;
    let birdRight = width / 3 + 31;
    let birdTop = birdY - 20;
    let birdBottom = birdY + 20;
    for (const pipe of pipes) {
        let pipeLeft = pipe.x - 5;
        let pipeRight = pipe.x + pipeWidth + 5;
        let gapBottom = pipe.topHeight + pipeGap;
        if (
            birdRight > pipeLeft &&
            birdLeft < pipeRight &&
            (birdTop < pipe.topHeight || birdBottom > gapBottom)
        ) {
            gameOver = true;
            gameOverAt = millis();
            break;
        }
    }

    noStroke();
    fill(70, 180, 75);
    rect(0, height - groundHeight, width, groundHeight);

    fill(55, 150, 60);
    let tileOffset = (groundOffset % 48 + 48) % 48;
    for (let x = tileOffset - 48; x < width; x += 48) {
        rect(x, height - groundHeight + 55, 24, 8);
    }

    stroke(40, 130, 45);
    strokeWeight(2);
    for (const blade of grassBlades) {
        let x = ((blade.x + groundOffset) % width + width) % width;
        line(
            x,
            height - groundHeight + 5,
            x + blade.lean,
            height - groundHeight + 5 - blade.height
        );
    }

    noStroke();
    fill(95, 160, 55);
    for (const leaf of groundLeaves) {
        let x = ((leaf.x + groundOffset) % width + width) % width;
        ellipse(x, height - groundHeight + leaf.y, leaf.size * 2, leaf.size);
    }

    let shadowWidth = map(birdY + birdSize / 2, 0, height - groundHeight, 8, 38);
    shadowWidth = constrain(shadowWidth, 8, 38);
    fill(0, 0, 0, 70);
    ellipse(width / 3, height - groundHeight + 8, shadowWidth, 10);

    for (const flower of groundFlowers) {
        let x = ((flower.x + groundOffset) % width + width) % width;
        let flowerY = height - groundHeight - flower.stemHeight;

        stroke(35, 120, 45);
        strokeWeight(2);
        line(x, height - groundHeight, x, flowerY);

        noStroke();
        if (flower.petalColor === 0) {
            fill(255, 105, 150);
        } else if (flower.petalColor === 1) {
            fill(175, 110, 235);
        } else {
            fill(255, 160, 55);
        }
        for (let petal = 0; petal < 5; petal++) {
            let angle = petal * TWO_PI / 5;
            ellipse(x + cos(angle) * 5, flowerY + sin(angle) * 5, 6, 6);
        }

        fill(255, 220, 55);
        ellipse(x, flowerY, 5, 5);
    }

    let birdX = width / 3;
    let wingAngle = 0;
    if (wingFlapTimer > 0) {
        wingFlapTimer--;
        wingAngle = sin((1 - wingFlapTimer / wingFlapDuration) * PI * 2) * 0.6;
    }
    if (blinkTimer > 0) {
        blinkTimer--;
    }

    let birdAngle = constrain(birdVelocity * 0.06, -PI / 4, PI / 3);
    push();
    translate(birdX, birdY);
    rotate(birdAngle);

    fill(185, 35, 40);
    triangle(-15, 0, -25, -5, -24, 5);

    fill(220, 45, 45);
    ellipse(0, 0, 38, 28);
    ellipse(8, -5, 22, 20);

    fill(175, 30, 35);
    push();
    translate(-3, 3);
    rotate(wingAngle);
    ellipse(0, 0, 19, 12);
    pop();

    fill(255, 170, 35);
    triangle(16, -3, 31, 1, 16, 6);

    if (blinkTimer > 0) {
        stroke(60, 25, 25);
        strokeWeight(2);
        line(7, -9, 14, -9);
        noStroke();
    } else {
        fill(255);
        ellipse(10, -9, 9, 9);
        fill(30);
        ellipse(12, -9, 4, 4);
    }
    pop();

    push();
    textAlign(CENTER, CENTER);
    textSize(38);
    stroke(65, 45, 30);
    strokeWeight(4);
    fill(255);
    text(score, width / 2, 38);
    pop();

    if (gameOver) {
        drawResultsOverlay();
    }
}

function restartGame(){
    if (gameOver && millis() - gameOverAt < 3000) {
        return;
    }

    birdY = height / 2;
    birdVelocity = 0;
    wingFlapTimer = 0;
    blinkTimer = 0;
    gameOver = false;
    gameOverAt = 0;
    score = 0;
    pipes = [];
    groundOffset = 0;
}

function drawResultsOverlay(){
    let skillPercent = Math.round(score / (score + 1) * 100);
    let panelWidth = min(300, width - 32);

    push();
    rectMode(CENTER);
    noStroke();
    fill(0, 0, 0, 175);
    rect(width / 2, height / 2, panelWidth, 190, 16);
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(30);
    text("Game Over", width / 2, height / 2 - 60);
    textSize(22);
    text("Total score: " + score, width / 2, height / 2 - 15);
    text("Log pass rate: " + skillPercent + "%", width / 2, height / 2 + 20);
    textSize(14);
    text("Wait 3 seconds, then tap or press Space", width / 2, height / 2 + 65);
    pop();
}

function drawCloud(x, y, size){
    noStroke();
    fill(205, 230, 240, 150);
    ellipse(x, y + 5 * size, 90 * size, 28 * size);

    fill(255, 255, 255, 235);
    ellipse(x - 25 * size, y, 42 * size, 32 * size);
    ellipse(x - 5 * size, y - 10 * size, 48 * size, 42 * size);
    ellipse(x + 21 * size, y - 3 * size, 38 * size, 32 * size);
    ellipse(x + 2 * size, y + 2 * size, 76 * size, 28 * size);
}
function drawWoodBranch(x, branch){
    let startX = branch.side < 0 ? x + 2 : x + pipeWidth - 2;
    let midX = startX + branch.side * 10;
    let endX = startX + branch.side * 20;
    let midY = branch.y + branch.tilt / 2;
    let endY = branch.y + branch.tilt;
    let forkEndX = midX + branch.side * 8;
    let forkEndY = midY + branch.forkTilt;

    push();
    strokeCap(ROUND);
    stroke(145, 95, 55);
    strokeWeight(3);
    line(startX, branch.y, endX, endY);
    line(midX, midY, forkEndX, forkEndY);
    pop();
}

function drawCrow(crow){
    crow.x += crow.speed;
    if (crow.x > width + 20) {
        crow.x = -20;
    }

    let wingAngle = sin(frameCount * 0.18 + crow.phase) * 0.8;
    push();
    translate(crow.x, crow.y);
    scale(crow.size);
    noStroke();
    fill(35, 35, 40);
    triangle(-7, 0, -16, -4, -12, 3);
    ellipse(0, 0, 18, 8);
    ellipse(7, -3, 8, 7);
    triangle(10, -3, 17, -1, 10, 0);
    push();
    translate(1, -2);
    rotate(wingAngle);
    triangle(-4, 0, 2, -16, 10, 1);
    pop();
    pop();
}

function keyPressed(){
    if (keyCode === 32) {
        handleFlap();
        return false;
    }
}

function touchStarted(){
    handleFlap();
    return false;
}

function handleFlap(){
    if (gameOver) {
        if (millis() - gameOverAt >= 3000) {
            restartGame();
        }
        return;
    }

    birdVelocity = flapStrength;
    wingFlapTimer = wingFlapDuration;
    blinkTimer = blinkDuration;

}

