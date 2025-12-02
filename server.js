const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*" },
});

app.use(express.static(__dirname));

let players = {};
let ball = { x: 535, y: 350, vx: 0, vy: 0 };
let bots = [
  { x: 800, y: 250, role: "MID", speed: 1.8 },
  { x: 800, y: 450, role: "MID", speed: 1.8 },
  { x: 700, y: 350, role: "STRIKER", speed: 2.0 },
  { x: 350, y: 350, role: "DEFENDER", speed: 1.5 },
  { x: 100, y: 350, role: "GOALKEEPER", speed: 2.2 },
];

const PLAYER_GOAL = { x: 70, y: 350 };
const AI_GOAL = { x: 1000, y: 350 };

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // Tambah pemain baru
  players[socket.id] = {
    x: 200 + Object.keys(players).length * 200,
    y: 350,
    color: "#" + Math.floor(Math.random() * 16777215).toString(16),
  };

  // Beri tahu dia kalau jadi host (pemain pertama)
  if (Object.keys(players).length === 1) {
    socket.emit("youAreHost");
  }

  // Kirim state ke semua pemain
  const broadcastState = () => {
    io.emit("gameState", { players, ball, bots });
    io.emit("playerCount", Object.keys(players).length);
  };

  // Input dari client
  socket.on("input", (input) => {
    if (!players[socket.id]) return;
    const p = players[socket.id];
    const speed = 3.5;
    if (input.up) p.y -= speed;
    if (input.down) p.y += speed;
    if (input.left) p.x -= speed;
    if (input.right) p.x += speed;

    // Batasi di lapangan
    p.x = constrain(p.x, 50, 1020);
    p.y = constrain(p.y, 80, 620);
  });

  socket.on("tryKick", () => {
    const p = players[socket.id];
    if (dist(p.x, p.y, ball.x, ball.y) < 60) {
      let dx = PLAYER_GOAL.x - p.x;
      let dy = PLAYER_GOAL.y - p.y;
      let d = Math.hypot(dx, dy) || 1;
      ball.vx = (dx / d) * 12;
      ball.vy = (dy / d) * 12;
    }
  });

  socket.on("disconnect", () => {
    delete players[socket.id];
    console.log("Player left:", socket.id);
  });

  // Update bot AI & bola (hanya di server!)
  setInterval(() => {
    updateBots();
    updateBall();
    broadcastState();
  }, 1000 / 60); // 60 FPS
});

function updateBall() {
  ball.x += ball.vx;
  ball.y += ball.vy;
  ball.vx *= 0.96;
  ball.vy *= 0.96;

  if (ball.x < 40 || ball.x > 1030) ball.vx *= -0.8;
  if (ball.y < 60 || ball.y > 640) ball.vy *= -0.8;

  ball.x = constrain(ball.x, 60, 1010);
  ball.y = constrain(ball.y, 80, 620);
}

function updateBots() {
  for (let bot of bots) {
    if (dist(bot.x, bot.y, ball.x, ball.y) < 200) {
      let dx = ball.x - bot.x;
      let dy = ball.y - bot.y;
      let d = Math.hypot(dx, dy) || 1;
      bot.x += (dx / d) * bot.speed;
      bot.y += (dy / d) * bot.speed;

      if (dist(bot.x, bot.y, ball.x, ball.y) < 40) {
        let dx = PLAYER_GOAL.x - bot.x + random(-80, 80);
        let dy = PLAYER_GOAL.y - bot.y + random(-50, 50);
        let d = Math.hypot(dx, dy) || 1;
        ball.vx = (dx / d) * 11;
        ball.vy = (dy / d) * 11;
      }
    }
  }
}

// Jalankan server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Game berjalan di https://localhost:${PORT}`);
  console.log(`Share link ini ke teman!`);
});
