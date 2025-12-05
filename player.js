// ==================== VARIABEL GLOBAL ====================

// let player1X = 300,
//   player1Y = 350; // Player 1 (tim BIRU - kiri)
// let player2X = 1500,
//   player2Y = 350; // Player 2 (tim MERAH - kanan)

let walkFramesBlue = []; // Animasi tim biru
let walkFramesRed = []; // Animasi tim merah (beda warna)
let player1Img, player2Img, ballImg;
let animPlayer1, animPlayer2;
let animBotsLeft = []; // AI tim kiri (dukung Player 1)
let animBotsRight = []; // AI tim kanan (dukung Player 2)
let activeLeftIndex = 0;
let activeRightIndex = 0;

const pad = 80;

// Bola
let ball = { x: 535, y: 350, vx: 0, vy: 0, size: 20, friction: 0.96 };

// Skor
let scoreLeft = 0,
  scoreRight = 0;

let halfDurationMs = 60000;
let halfTimeRemainingMs = halfDurationMs;
let lastTimeStampMs = 0;

// TIM KIRI (Player 1 + 4 AI)
let botsLeft = [
  { x: pad + 60, y: refH / 2, role: "GK", homeX: pad + 60, homeY: refH / 2, speed: 2.7, lastKick: 0, stuckTimer: 0 },
  { x: pad + 200, y: refH / 2 - 120, role: "DEF", homeX: pad + 200, homeY: refH / 2 - 120, speed: 2.6, lastKick: 0, stuckTimer: 0 },
  { x: pad + 260, y: refH / 2 + 120, role: "DEF", homeX: pad + 260, homeY: refH / 2 + 120, speed: 2.6, lastKick: 0, stuckTimer: 0 },
  { x: pad + 420, y: refH / 2 - 80, role: "STRIKER", homeX: pad + 420, homeY: refH / 2 - 80, speed: 3.0, lastKick: 0, stuckTimer: 0 },
  { x: pad + 480, y: refH / 2 + 80, role: "STRIKER", homeX: pad + 480, homeY: refH / 2 + 80, speed: 3.0, lastKick: 0, stuckTimer: 0 },
];

// TIM KANAN (Player 2 + 4 AI)
let botsRight = [
  { x: refW - pad - 60, y: refH / 2, role: "GK", homeX: refW - pad - 60, homeY: refH / 2, speed: 2.7, lastKick: 0, stuckTimer: 0 },
  { x: refW - pad - 200, y: refH / 2 - 120, role: "DEF", homeX: refW - pad - 200, homeY: refH / 2 - 120, speed: 2.6, lastKick: 0, stuckTimer: 0 },
  { x: refW - pad - 260, y: refH / 2 + 120, role: "DEF", homeX: refW - pad - 260, homeY: refH / 2 + 120, speed: 2.6, lastKick: 0, stuckTimer: 0 },
  { x: refW - pad - 420, y: refH / 2 - 80, role: "STRIKER", homeX: refW - pad - 420, homeY: refH / 2 - 80, speed: 3.0, lastKick: 0, stuckTimer: 0 },
  { x: refW - pad - 480, y: refH / 2 + 80, role: "STRIKER", homeX: refW - pad - 480, homeY: refH / 2 + 80, speed: 3.0, lastKick: 0, stuckTimer: 0 },
];

const LEFT_GOAL = { x: 70, y: 350 }; // Gawang kiri
const RIGHT_GOAL = { x: 1000, y: 350 }; // Gawang kanan
const CHARACTER_RADIUS = 38;
const goalH = refH * 0.2;
const goalTopY = (refH - goalH) / 2;
const goalBottomY = goalTopY + goalH;

let player1X = pad + CHARACTER_RADIUS; // 118
let player1Y = refH / 2; // 480 tengah

let player2X = refW - pad - CHARACTER_RADIUS; // 1482
let player2Y = refH / 2;

let enterPressed = false;
let spacePressed = false;
let ballOwner = null; // 'left', 'right', atau null
let lastGoalTime = 0;

// TAMBAHAN: Tombol restart
let restartButton;

// ==================== PRELOAD ====================
function preload() {
  // Animasi biru untuk tim kiri
  for (let i = 0; i < 6; i++) {
    walkFramesBlue[i] = loadImage(
      `assets/character_femalePerson_run${i % 3}.png`
    );
  }
  // Animasi merah untuk tim kanan
  for (let i = 0; i < 6; i++) {
    walkFramesRed[i] = loadImage(`assets/character_malePerson_run${i % 3}.png`);
  }
  player1Img = loadImage("assets/player1.png"); // Biru
  player2Img = loadImage("assets/player2.png"); // Merah
  ballImg = loadImage("assets/ball.png");
}

// ==================== SETUP ====================
function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  loop();
  calculateField?.();

  animPlayer1 = new CharacterAnimation(walkFramesBlue);
  animPlayer2 = new CharacterAnimation(walkFramesRed);
  for (let bot of botsLeft)
    animBotsLeft.push(new CharacterAnimation(walkFramesBlue));
  for (let bot of botsRight)
    animBotsRight.push(new CharacterAnimation(walkFramesRed));

  animPlayer1.tint = [255, 0, 0, 255];
  animPlayer2.tint = [0, 160, 0, 255];
  for (let a of animBotsLeft) a.tint = [255, 0, 0, 255];
  for (let a of animBotsRight) a.tint = [0, 160, 0, 255];

  // === TOMBOL RESTART (DITAMBAH DI SINI) ===
  restartButton = createButton("RESTART GAME");
  restartButton.position(width / 2 - 100, 20);
  restartButton.size(200, 60);
  restartButton.style("font-size", "24px");
  restartButton.style("font-weight", "bold");
  restartButton.style("background", "#e74c3c");
  restartButton.style("color", "white");
  restartButton.style("border", "none");
  restartButton.style("border-radius", "15px");
  restartButton.style("cursor", "pointer");
  restartButton.mousePressed(init);

  // Pertama kali reset semua
  init();
}

// ==================== INIT - RESET GAME (DITAMBAH) ====================
function init() {
  scoreLeft = 0;
  scoreRight = 0;
  ball.x = 535;
  ball.y = 350;
  ball.vx = 0;
  ball.vy = 0;
  player1X = 300;
  player1Y = 350;
  player2X = 800;
  player2Y = 350;

  botsLeft.forEach((bot) => {
    bot.x = bot.homeX;
    bot.y = bot.homeY;
    bot.lastKick = 0;
    bot.stuckTimer = 0;
  });

  botsRight.forEach((bot) => {
    bot.x = bot.homeX;
    bot.y = bot.homeY;
    bot.lastKick = 0;
    bot.stuckTimer = 0;
  });

  lastGoalTime = 0;
  ballOwner = null;
  enterPressed = false;
  spacePressed = false;
  activeLeftIndex = 0;
  activeRightIndex = 0;
  halfTimeRemainingMs = halfDurationMs;
  lastTimeStampMs = millis();
}

// ==================== DRAW ====================
function draw() {
  calculateField?.();
  background(34, 100, 40);

  let now = millis();
  let dt = now - lastTimeStampMs;
  lastTimeStampMs = now;
  halfTimeRemainingMs = max(halfTimeRemainingMs - dt, 0);
  if (halfTimeRemainingMs === 0) {
    resetHalfPositions();
    halfTimeRemainingMs = halfDurationMs;
  }

  // Update logic
  handlePlayer1Movement();
  handlePlayer2Movement();
  updateBallOwner();
  updateLeftAI();
  updateRightAI();
  resolveAllCollisions();
  resolveBallCollision();
  updateBall();
  checkGoal();

  push();
  translate(offsetX, offsetY);
  scale(scaleToScreen);
  drawFieldLines?.();
  drawGoals?.();

  // Player 1 (biru)
  drawPlayer(player1X, player1Y, player1Img, animPlayer1, true);

  // Player 2 (merah)
  drawPlayer(player2X, player2Y, player2Img, animPlayer2, false);

  // Tim kiri AI
  for (let i = 0; i < botsLeft.length; i++) {
    let bot = botsLeft[i];
    animBotsLeft[i].isMoving =
      bot.isMoving || dist(bot.x, bot.y, ball.x, ball.y) < 200;
    animBotsLeft[i].update();
    animBotsLeft[i].draw(bot.x, bot.y);
  }

  // Tim kanan AI
  for (let i = 0; i < botsRight.length; i++) {
    let bot = botsRight[i];
    animBotsRight[i].isMoving =
      bot.isMoving || dist(bot.x, bot.y, ball.x, ball.y) < 200;
    animBotsRight[i].update();
    animBotsRight[i].draw(bot.x, bot.y);
  }

  drawBall3D(ball);

  // Skor
  textAlign(CENTER);
  textSize(48);
  fill(255);
  text(`${scoreLeft} - ${scoreRight}`, 535, 50);
  textSize(28);
  let sec = Math.ceil(halfTimeRemainingMs / 1000);
  text(`Time: ${sec}s`, 535, 90);
  pop();
}

// ==================== SEMUA FUNGSI ANDA TETAP 100% SAMA ====================
function drawPlayer(x, y, img, anim, isLeftTeam) {
  let nearBall = dist(x, y, ball.x, ball.y) < 80;
  let moving =
    (nearBall ||
      (isLeftTeam
        ? keyIsDown(87) || keyIsDown(83) || keyIsDown(65) || keyIsDown(68)
        : keyIsDown(UP_ARROW) ||
          keyIsDown(DOWN_ARROW) ||
          keyIsDown(LEFT_ARROW) ||
          keyIsDown(RIGHT_ARROW)));
  anim.isMoving = moving;
  anim.update();
  push();
  if (isLeftTeam) tint(255, 0, 0, 255); else tint(0, 160, 0, 255);
  image(img, x - 40, y - 40, 80, 80);
  pop();
}

function handlePlayer1Movement() {
  const speed = 4.5;
  const c = getControlledEntity("left");
  if (keyIsDown(87)) c.setY(c.y() - speed);
  if (keyIsDown(83)) c.setY(c.y() + speed);
  if (keyIsDown(65)) c.setX(c.x() - speed);
  if (keyIsDown(68)) c.setX(c.x() + speed);

  if (
    keyIsDown(32) &&
    !spacePressed &&
    dist(c.x(), c.y(), ball.x, ball.y) < 60
  ) {
    kickBall(c.x(), c.y(), RIGHT_GOAL.x, RIGHT_GOAL.y, 17);
    spacePressed = true;
  }
  if (!keyIsDown(32)) spacePressed = false;
}

function handlePlayer2Movement() {
  const speed = 4.5;
  const c = getControlledEntity("right");
  if (keyIsDown(UP_ARROW)) c.setY(c.y() - speed);
  if (keyIsDown(DOWN_ARROW)) c.setY(c.y() + speed);
  if (keyIsDown(LEFT_ARROW)) c.setX(c.x() - speed);
  if (keyIsDown(RIGHT_ARROW)) c.setX(c.x() + speed);

  if (
    keyIsDown(ENTER) &&
    !enterPressed &&
    dist(c.x(), c.y(), ball.x, ball.y) < 60
  ) {
    kickBall(c.x(), c.y(), LEFT_GOAL.x, LEFT_GOAL.y, 17);
    enterPressed = true;
  }
  if (!keyIsDown(ENTER)) enterPressed = false;
}

function updateBallOwner() {
  let lc = getControlledEntity("left");
  let rc = getControlledEntity("right");
  let dl = dist(lc.x(), lc.y(), ball.x, ball.y);
  let dr = dist(rc.x(), rc.y(), ball.x, ball.y);
  if (dl < 45 || dr < 45) {
    if (dl <= dr) {
      ball.followTarget = { x: lc.x(), y: lc.y() };
      ballOwner = "left";
    } else {
      ball.followTarget = { x: rc.x(), y: rc.y() };
      ballOwner = "right";
    }
    return;
  }
  let candidates = [
    { x: player1X, y: player1Y, team: "left" },
    { x: player2X, y: player2Y, team: "right" },
    ...botsLeft.map((b) => ({ x: b.x, y: b.y, team: "left" })),
    ...botsRight.map((b) => ({ x: b.x, y: b.y, team: "right" })),
  ];
  let closest = candidates.reduce(
    (closest, cand) => {
      let d = dist(cand.x, cand.y, ball.x, ball.y);
      return d < closest.dist ? { dist: d, team: cand.team } : closest;
    },
    { dist: Infinity }
  );
  ballOwner = closest.dist < 55 ? closest.team : null;
  ball.followTarget = null;
}

function updateLeftAI() {
  for (let i = 0; i < botsLeft.length; i++) {
    let bot = botsLeft[i];
    bot.stuckTimer++;
    bot.isMoving = false;
    if (bot.role === "GK") {
      goalkeeperAI(bot, true);
      continue;
    }
    if (activeLeftIndex - 1 === i) continue;
    bot.x = bot.homeX;
    bot.y = bot.homeY;
  }
}

function updateRightAI() {
  for (let i = 0; i < botsRight.length; i++) {
    let bot = botsRight[i];
    bot.stuckTimer++;
    bot.isMoving = false;
    if (bot.role === "GK") {
      goalkeeperAI(bot, false);
      continue;
    }
    if (activeRightIndex - 1 === i) continue;
    bot.x = bot.homeX;
    bot.y = bot.homeY;
  }
}

function chaseBallAI(bot) {
  moveTowards(bot, ball.x, ball.y, 1.4);
  bot.isMoving = true;
  bot.stuckTimer = 0;
}

function strikerPassAI(bot, teammates, enemyGoal) {
  const ballDist = dist(bot.x, bot.y, ball.x, ball.y);

  if (ballDist < 55) {
    bot.lastKick++;
    bot.isMoving = true;

    if (
      dist(bot.x, bot.y, enemyGoal.x, enemyGoal.y) < 350 &&
      bot.lastKick > 30
    ) {
      kickBall(
        bot.x,
        bot.y,
        enemyGoal.x + random(-50, 50),
        enemyGoal.y + random(-70, 70),
        19
      );
      bot.lastKick = 0;
    } else if (bot.lastKick > 60) {
      let bestTeammate = findBestPassTarget(bot, teammates, enemyGoal);
      if (bestTeammate) {
        kickBall(bot.x, bot.y, bestTeammate.x, bestTeammate.y, 14);
        bot.lastKick = 0;
      }
    }
  } else {
    let supportX = ball.x + (bot.homeX > 535 ? 100 : -100);
    let supportY = random(250, 450);
    moveTowards(bot, supportX, supportY, 1.1);
    bot.isMoving = true;
  }
}

function findBestPassTarget(fromBot, teammates, goal) {
  let best = null;
  let bestScore = 0;
  for (let tm of teammates) {
    if (tm === fromBot) continue;
    let passDist = dist(fromBot.x, fromBot.y, tm.x, tm.y);
    if (passDist > 250) continue;

    let toGoalDist = dist(tm.x, tm.y, goal.x, goal.y);
    let score = 100 / (passDist + 1) + 50 / (toGoalDist + 1);
    if (score > bestScore) {
      bestScore = score;
      best = tm;
    }
  }
  return best;
}

function moveToHome(bot, mult) {
  moveTowards(bot, bot.homeX, bot.homeY, mult);
  bot.isMoving = true;
}

function kickBall(fx, fy, tx, ty, power) {
  let dx = tx - fx + random(-40, 40);
  let dy = ty - fy + random(-30, 30);
  let d = max(dist(fx, fy, tx, ty), 1);
  ball.vx = (dx / d) * power;
  ball.vy = (dy / d) * power;
}

function resolveAllCollisions() {
  let allChars = [
    {
      x: () => player1X,
      y: () => player1Y,
      setX: (v) => (player1X = v),
      setY: (v) => (player1Y = v),
    },
    {
      x: () => player2X,
      y: () => player2Y,
      setX: (v) => (player2X = v),
      setY: (v) => (player2Y = v),
    },
    ...botsLeft.map((b) => ({
      x: () => b.x,
      y: () => b.y,
      setX: (v) => (b.x = v),
      setY: (v) => (b.y = v),
    })),
    ...botsRight.map((b) => ({
      x: () => b.x,
      y: () => b.y,
      setX: (v) => (b.x = v),
      setY: (v) => (b.y = v),
    })),
  ];
  for (let i = 0; i < allChars.length; i++)
    for (let j = i + 1; j < allChars.length; j++) {
      let a = allChars[i],
        b = allChars[j];
      let dx = b.x() - a.x(),
        dy = b.y() - a.y();
      let d = sqrt(dx * dx + dy * dy);
      if (d < CHARACTER_RADIUS * 2 && d > 0) {
        let push = ((CHARACTER_RADIUS * 2 - d) * 0.5) / d;
        a.setX(a.x() - dx * push);
        a.setY(a.y() - dy * push);
        b.setX(b.x() + dx * push);
        b.setY(b.y() + dy * push);
      }
    }
  player1X = constrain(player1X, pad + CHARACTER_RADIUS, refW - pad - CHARACTER_RADIUS);
  player1Y = constrain(player1Y, pad + CHARACTER_RADIUS, refH - pad - CHARACTER_RADIUS);
  player2X = constrain(player2X, pad + CHARACTER_RADIUS, refW - pad - CHARACTER_RADIUS);
  player2Y = constrain(player2Y, pad + CHARACTER_RADIUS, refH - pad - CHARACTER_RADIUS);
  botsLeft.forEach((b) => {
    b.x = constrain(b.x, pad + CHARACTER_RADIUS, refW - pad - CHARACTER_RADIUS);
    b.y = constrain(b.y, pad + CHARACTER_RADIUS, refH - pad - CHARACTER_RADIUS);
  });
  botsRight.forEach((b) => {
    b.x = constrain(b.x, pad + CHARACTER_RADIUS, refW - pad - CHARACTER_RADIUS);
    b.y = constrain(b.y, pad + CHARACTER_RADIUS, refH - pad - CHARACTER_RADIUS);
  });
}

function resolveBallCollision() {
  let playersAndBots = [
    { x: player1X, y: player1Y },
    { x: player2X, y: player2Y },
    ...botsLeft.map((b) => ({ x: b.x, y: b.y })),
    ...botsRight.map((b) => ({ x: b.x, y: b.y })),
  ];
  playersAndBots.forEach((p) => {
    let dx = ball.x - p.x,
      dy = ball.y - p.y;
    let d = dist(ball.x, ball.y, p.x, p.y);
    if (!ball.followTarget && d < CHARACTER_RADIUS + ball.size && d > 0) {
      let push = (CHARACTER_RADIUS + ball.size - d) / d;
      ball.x += dx * push * 0.6;
      ball.y += dy * push * 0.6;
      ball.vx += dx * 0.015;
      ball.vy += dy * 0.015;
    }
  });
}

function updateBall() {
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= ball.friction;
  ball.vy *= ball.friction;
  if (ball.followTarget) {
    ball.x = lerp(ball.x, ball.followTarget.x, 0.35);
    ball.y = lerp(ball.y, ball.followTarget.y, 0.35);
    ball.vx *= 0.85;
    ball.vy *= 0.85;
  }
  let inGoalZone = ball.y > goalTopY && ball.y < goalBottomY;
  if (ball.x < pad && !inGoalZone) ball.vx *= -0.75;
  if (ball.x > refW - pad && !inGoalZone) ball.vx *= -0.75;
  if (ball.y < pad || ball.y > refH - pad) ball.vy *= -0.75;
  ball.x = constrain(ball.x, pad - 60, refW - pad + 60);
  ball.y = constrain(ball.y, pad + 20, refH - pad - 20);
}

function checkGoal() {
  if (millis() - lastGoalTime < 1500) return;

  if (ball.x < pad - 40 && ball.y > goalTopY && ball.y < goalBottomY) {
    scoreRight++;
    lastGoalTime = millis();
    init(); // Sekarang pakai init() bukan resetMatch()
  } else if (ball.x > refW - pad + 40 && ball.y > goalTopY && ball.y < goalBottomY) {
    scoreLeft++;
    lastGoalTime = millis();
    init();
  }
}

function moveTowards(bot, tx, ty, mult = 1) {
  let dx = tx - bot.x,
    dy = ty - bot.y;
  let d = dist(bot.x, bot.y, tx, ty) || 1;
  if (d > 8) {
    bot.x += (dx / d) * bot.speed * mult;
    bot.y += (dy / d) * bot.speed * mult;
    bot.isMoving = true;
    bot.stuckTimer = 0;
  }
}

function goalkeeperAI(bot, isLeft) {
  let homeX = isLeft ? pad + 60 : refW - pad - 60;
  let homeY = refH / 2;
  let zoneX = isLeft ? pad + 220 : refW - pad - 220;
  if ((isLeft && ball.x < zoneX) || (!isLeft && ball.x > zoneX)) {
    let targetX = homeX;
    let targetY = constrain(ball.y, 120, refH - 120);
    moveTowards(bot, targetX, targetY, 1.5);
    bot.isMoving = true;
    if (dist(bot.x, bot.y, ball.x, ball.y) < 60) {
      let tx = isLeft ? RIGHT_GOAL.x : LEFT_GOAL.x;
      let ty = isLeft ? RIGHT_GOAL.y : LEFT_GOAL.y;
      kickBall(bot.x, bot.y, tx, ty, 20);
    }
  } else {
    bot.homeX = homeX;
    bot.homeY = homeY;
    moveToHome(bot, 0.8);
  }
}

function drawBall3D(b) {
  let s = b.size * 2;
  noStroke();
  fill(0, 0, 0, 80);
  ellipse(b.x + 6, b.y + 10, s * 0.9, s * 0.35);
  image(ballImg, b.x - s / 2, b.y - s / 2, s, s);
}

class CharacterAnimation {
  constructor(frames) {
    this.frames = frames;
    this.frame = 0;
    this.counter = 0;
    this.speed = 4;
    this.isMoving = false;
    this.tint = null;
  }
  update() {
    if (this.isMoving) {
      this.counter++;
      if (this.counter >= this.speed) {
        this.counter = 0;
        this.frame = (this.frame + 1) % this.frames.length;
      }
    } else {
      this.frame = 0;
      this.counter = 0;
    }
  }
  draw(x, y) {
    push();
    if (this.tint) tint(this.tint[0], this.tint[1], this.tint[2], this.tint[3]);
    image(this.frames[this.frame], x - 40, y - 40, 80, 80);
    pop();
  }
}

// === TAMBAHAN KECIL: UPDATE TOMBOL SAAT RESIZE + TEKAN R ===
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (restartButton) {
    restartButton.position(width / 2 - 100, 20);
  }
  calculateField?.();
}

function keyPressed() {
  if (key === "r" || key === "R") {
    init();
  }
  if (key === "c" || key === "C") {
    activeLeftIndex = (activeLeftIndex + 1) % 5;
  }
  if (key === "m" || key === "M") {
    activeRightIndex = (activeRightIndex + 1) % 5;
  }
}

function resetHalfPositions() {
  ball.x = refW / 2;
  ball.y = refH / 2;
  ball.vx = 0;
  ball.vy = 0;
  player1X = pad + CHARACTER_RADIUS;
  player1Y = refH / 2;
  player2X = refW - pad - CHARACTER_RADIUS;
  player2Y = refH / 2;
  botsLeft.forEach((b) => { b.x = b.homeX; b.y = b.homeY; });
  botsRight.forEach((b) => { b.x = b.homeX; b.y = b.homeY; });
}

function getControlledEntity(team) {
  if (team === "left") {
    if (activeLeftIndex === 0) {
      return {
        x: () => player1X,
        y: () => player1Y,
        setX: (v) => (player1X = v),
        setY: (v) => (player1Y = v),
      };
    } else {
      let i = activeLeftIndex - 1;
      let b = botsLeft[i];
      return {
        x: () => b.x,
        y: () => b.y,
        setX: (v) => (b.x = v),
        setY: (v) => (b.y = v),
      };
    }
  } else {
    if (activeRightIndex === 0) {
      return {
        x: () => player2X,
        y: () => player2Y,
        setX: (v) => (player2X = v),
        setY: (v) => (player2Y = v),
      };
    } else {
      let i = activeRightIndex - 1;
      let b = botsRight[i];
      return {
        x: () => b.x,
        y: () => b.y,
        setX: (v) => (b.x = v),
        setY: (v) => (b.y = v),
      };
    }
  }
}
