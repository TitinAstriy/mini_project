// ==================== VARIABEL GLOBAL ====================
let player1X, player1Y; // Player 1 (tim BIRU - kiri)
let player2X, player2Y; // Player 2 (tim MERAH - kanan)

let walkFramesBlue = []; // Animasi tim biru
let walkFramesRed = []; // Animasi tim merah (beda warna)
let player1Img, player2Img, ballImg;
let animPlayer1, animPlayer2;
let animBotsLeft = []; // AI tim kiri (dukung Player 1)
let animBotsRight = []; // AI tim kanan (dukung Player 2)

const pad = 80;

const leftBound = pad;
const rightBound = 1600 - pad;
const topBound = pad;
const bottomBound = 960 - pad;

player.x = constrain(player.x, leftBound, rightBound);
player.y = constrain(player.y, topBound, bottomBound);

// Bola
let ball = { x: 535, y: 350, vx: 0, vy: 0, size: 20, friction: 0.96 };

// Skor
let scoreLeft = 0,
  scoreRight = 0;

// TIM KIRI (Player 1 + 4 AI)
let botsLeft = [
  {
    x: 150,
    y: 200,
    role: "MID",
    homeX: 250,
    homeY: 250,
    speed: 2.9,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 150,
    y: 500,
    role: "MID",
    homeX: 250,
    homeY: 450,
    speed: 2.9,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 100,
    y: 350,
    role: "STRIKER",
    homeX: 180,
    homeY: 350,
    speed: 3.2,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 400,
    y: 350,
    role: "DEF",
    homeX: 450,
    homeY: 350,
    speed: 2.5,
    lastKick: 0,
    stuckTimer: 0,
  },
];

// TIM KANAN (Player 2 + 4 AI)
let botsRight = [
  {
    x: 900,
    y: 200,
    role: "MID",
    homeX: 750,
    homeY: 250,
    speed: 2.9,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 900,
    y: 500,
    role: "MID",
    homeX: 750,
    homeY: 450,
    speed: 2.9,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 980,
    y: 350,
    role: "STRIKER",
    homeX: 820,
    homeY: 350,
    speed: 3.2,
    lastKick: 0,
    stuckTimer: 0,
  },
  {
    x: 600,
    y: 350,
    role: "DEF",
    homeX: 550,
    homeY: 350,
    speed: 2.5,
    lastKick: 0,
    stuckTimer: 0,
  },
];

const LEFT_GOAL = { x: 70, y: 350 }; // Gawang kiri
const RIGHT_GOAL = { x: 1000, y: 350 }; // Gawang kanan
const CHARACTER_RADIUS = 38;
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
  calculateField?.();

  animPlayer1 = new CharacterAnimation(walkFramesBlue);
  animPlayer2 = new CharacterAnimation(walkFramesRed);
  for (let bot of botsLeft)
    animBotsLeft.push(new CharacterAnimation(walkFramesBlue));
  for (let bot of botsRight)
    animBotsRight.push(new CharacterAnimation(walkFramesRed));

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
}

// ==================== DRAW ====================
function draw() {
  calculateField?.();
  background(34, 100, 40);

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
  pop();
}

// ==================== SEMUA FUNGSI ANDA TETAP 100% SAMA ====================
function drawPlayer(x, y, img, anim, isLeftTeam) {
  let nearBall = dist(x, y, ball.x, ball.y) < 80;
  let moving =
    nearBall ||
    (isLeftTeam
      ? keyIsDown(87) || keyIsDown(83) || keyIsDown(65) || keyIsDown(68)
      : keyIsDown(UP_ARROW) ||
        keyIsDown(DOWN_ARROW) ||
        keyIsDown(LEFT_ARROW) ||
        keyIsDown(RIGHT_ARROW));
  anim.isMoving = moving;
  anim.update();
  image(img, x - 40, y - 40, 80, 80);
}

function handlePlayer1Movement() {
  const speed = 4.5;
  if (keyIsDown(87)) player1Y -= speed;
  if (keyIsDown(83)) player1Y += speed;
  if (keyIsDown(65)) player1X -= speed;
  if (keyIsDown(68)) player1X += speed;

  if (
    keyIsDown(32) &&
    !spacePressed &&
    dist(player1X, player1Y, ball.x, ball.y) < 60
  ) {
    kickBall(player1X, player1Y, RIGHT_GOAL.x, RIGHT_GOAL.y, 17);
    spacePressed = true;
  }
  if (!keyIsDown(32)) spacePressed = false;
}

function handlePlayer2Movement() {
  const speed = 4.5;
  if (keyIsDown(UP_ARROW)) player2Y -= speed;
  if (keyIsDown(DOWN_ARROW)) player2Y += speed;
  if (keyIsDown(LEFT_ARROW)) player2X -= speed;
  if (keyIsDown(RIGHT_ARROW)) player2X += speed;

  if (
    keyIsDown(ENTER) &&
    !enterPressed &&
    dist(player2X, player2Y, ball.x, ball.y) < 60
  ) {
    kickBall(player2X, player2Y, LEFT_GOAL.x, LEFT_GOAL.y, 17);
    enterPressed = true;
  }
  if (!keyIsDown(ENTER)) enterPressed = false;
}

function updateBallOwner() {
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
}

function updateLeftAI() {
  for (let bot of botsLeft) {
    bot.stuckTimer++;
    bot.isMoving = false;

    if (ballOwner === "left") {
      strikerPassAI(bot, botsLeft, RIGHT_GOAL);
    } else {
      chaseBallAI(bot);
    }

    if (dist(bot.x, bot.y, ball.x, ball.y) > 300) {
      moveToHome(bot, 0.6);
    }

    if (bot.stuckTimer > 120) {
      bot.x += random(-10, 10);
      bot.y += random(-10, 10);
      bot.stuckTimer = 0;
    }
  }
}

function updateRightAI() {
  for (let bot of botsRight) {
    bot.stuckTimer++;
    bot.isMoving = false;

    if (ballOwner === "right") {
      strikerPassAI(bot, botsRight, LEFT_GOAL);
    } else {
      chaseBallAI(bot);
    }

    if (dist(bot.x, bot.y, ball.x, ball.y) > 300) {
      moveToHome(bot, 0.6);
    }

    if (bot.stuckTimer > 120) {
      bot.x += random(-10, 10);
      bot.y += random(-10, 10);
      bot.stuckTimer = 0;
    }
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
  player1X = constrain(player1X, 80, 990);
  player1Y = constrain(player1Y, 100, 600);
  player2X = constrain(player2X, 80, 990);
  player2Y = constrain(player2Y, 100, 600);
  botsLeft.forEach((b) => {
    b.x = constrain(b.x, 80, 990);
    b.y = constrain(b.y, 100, 600);
  });
  botsRight.forEach((b) => {
    b.x = constrain(b.x, 80, 990);
    b.y = constrain(b.y, 100, 600);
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
    if (d < CHARACTER_RADIUS + ball.size && d > 0) {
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
  if (ball.x < 60 || ball.x > 1010) ball.vx *= -0.75;
  if (ball.y < 80 || ball.y > 620) ball.vy *= -0.75;
  ball.x = constrain(ball.x, 70, 1000);
  ball.y = constrain(ball.y, 100, 600);
}

function checkGoal() {
  if (millis() - lastGoalTime < 1500) return;

  if (ball.x < 50 && ball.y > 250 && ball.y < 450) {
    scoreRight++;
    lastGoalTime = millis();
    init(); // Sekarang pakai init() bukan resetMatch()
  } else if (ball.x > 1020 && ball.y > 250 && ball.y < 450) {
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
    image(this.frames[this.frame], x - 40, y - 40, 80, 80);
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
}
