let teamA = [];
let teamB = [];
let ball;

let sheetA, sheetB, imgBall;
let framesA = [];
let framesB = [];

// ukuran frame sprite (ganti sesuai sprite kamu)

// jumlah frame animasi dalam 1 baris

function preload() {
  sheetA = loadImage("assets/character_maleAdventurer_run0.png");
  sheetB = loadImage("assets/player2.png");
  imgBall = loadImage("assets/ball.png");
}

// ------------------ CUT FRAME FROM SPRITESHEET ------------------

function cropFrame(sheet, col, row) {
  let g = createGraphics(FRAME_SIZE, FRAME_SIZE);
  g.copy(
    sheet,
    col * FRAME_SIZE,
    row * FRAME_SIZE,
    FRAME_SIZE,
    FRAME_SIZE,
    0,
    0,
    FRAME_SIZE,
    FRAME_SIZE
  );
  return g;
}

// ------------------ PLAYER CLASS ------------------

class Player {
  constructor(x, y, frames) {
    this.x = x;
    this.y = y;
    this.speed = 2;
    this.frames = frames;
    this.currentFrame = 0;
    this.frameCounter = 0;
    this.frameSpeed = 8;
    this.size = 45;
  }

  animate() {
    this.frameCounter++;
    if (this.frameCounter % this.frameSpeed === 0) {
      this.currentFrame = (this.currentFrame + 1) % this.frames.length;
    }
  }

  updateAI(ball) {
    let dx = ball.x - this.x;
    let dy = ball.y - this.y;
    let dist = sqrt(dx * dx + dy * dy);

    if (dist > 10) {
      this.x += (dx / dist) * this.speed;
      this.y += (dy / dist) * this.speed;
    }

    this.animate();
  }

  updateManual() {
    let moved = false;

    if (keyIsDown(87)) {
      this.y -= this.speed;
      moved = true;
    }
    if (keyIsDown(83)) {
      this.y += this.speed;
      moved = true;
    }
    if (keyIsDown(65)) {
      this.x -= this.speed;
      moved = true;
    }
    if (keyIsDown(68)) {
      this.x += this.speed;
      moved = true;
    }

    if (moved) this.animate();
  }

  draw() {
    imageMode(CENTER);
    image(this.frames[this.currentFrame], this.x, this.y, this.size, this.size);
  }
}

// ------------------ BALL ------------------

class Ball {
  constructor() {
    this.x = width / 2;
    this.y = height / 2;
    this.size = 30;
    this.vx = 0;
    this.vy = 0;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;

    this.vx *= 0.95;
    this.vy *= 0.95;
  }

  draw() {
    imageMode(CENTER);
    image(imgBall, this.x, this.y, this.size, this.size);
  }
}

// ------------------ SETUP ------------------

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);

  ball = new Ball();

  // Ambil 1 baris frame: row = 2 (tes dulu)
  for (let i = 0; i < TOTAL_FRAMES; i++) {
    framesA.push(cropFrame(sheetA, i, 2));
    framesB.push(cropFrame(sheetB, i, 3));
  }

  for (let i = 0; i < 10; i++) {
    teamA.push(new Player(150, 80 + i * 60, framesA));
    teamB.push(new Player(width - 150, 80 + i * 60, framesB));
  }
}

// ------------------ DRAW ------------------

function draw() {
  background(70, 170, 70);

  stroke(255);
  strokeWeight(4);
  line(width / 2, 0, width / 2, height);

  for (let i = 0; i < teamA.length; i++) {
    if (i === 0) teamA[i].updateManual();
    else teamA[i].updateAI(ball);

    teamA[i].draw();
  }

  for (let p of teamB) {
    p.updateAI(ball);
    p.draw();
  }

  ball.update();
  ball.draw();

  handleBallCollision();
}

// ------------------ BALL COLLISION ------------------

function handleBallCollision() {
  let players = [...teamA, ...teamB];

  for (let p of players) {
    let dx = ball.x - p.x;
    let dy = ball.y - p.y;
    let dist = sqrt(dx * dx + dy * dy);

    if (dist < 30) {
      ball.vx = (dx / dist) * 6;
      ball.vy = (dy / dist) * 6;
    }
  }
}
