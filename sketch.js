// Final responsive field — full p5.js
// Tidak akan terpotong, selalu center pada rotate, stabil stroke

// Referensi field (bekerja sebagai "unit design")
const refW = 1600; // lebar referensi (internal coordinates)
const refH = 960; // tinggi referensi (internal coordinates)
const baseLineWidth = 10; // ketebalan garis pada skala 1 (ref)

let scaleToScreen = 1;
let fieldW = refW;
let fieldH = refH;
let offsetX = 0;
let offsetY = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  pixelDensity(1);
  calculateField(); // set initial sizes
  noLoop(); // kita akan redraw hanya saat perlu (opsional), tapi untuk animasi hapus noLoop
  // kalau mau animasi (rumput bergerak), gunakan loop (hapus noLoop)
}

function draw() {
  // jika pakai noLoop, panggil calculateField() saat resize saja; di sini kita tetap panggil agar aman
  calculateField();

  background(34, 100, 40); // warna background (area di luar lapangan)

  // gambar lapangan terpusat dan diskalakan
  push();
  translate(offsetX, offsetY);
  scale(scaleToScreen); // dari unit internal ke layar

  drawFieldLines(); // semua gambar menggunakan koordinat refW/refH
  drawGoals();

  pop();
}

// Hitung ukuran lapangan dan offset agar selalu fit & center
function calculateField() {
  // scale sehingga lapangan muat penuh tanpa terpotong
  scaleToScreen = min(width / refW, height / refH);

  // jika ingin beri sedikit padding dari tepi layar, kurangi scale sedikit, contoh 0.96
  // scaleToScreen *= 0.98; // (opsional) uncomment kalau mau ada margin

  fieldW = refW * scaleToScreen;
  fieldH = refH * scaleToScreen;

  offsetX = (width - fieldW) / 2;
  offsetY = (height - fieldH) / 2;
}

// ======= DRAW FIELD (menggunakan koordinat referensi) =======
function drawFieldLines() {
  // background lapangan (dalam area lapangan)
  noStroke();
  fill(25, 140, 40);
  rect(0, 0, refW, refH);

  // garis lapangan
  stroke(255);
  strokeWeight(baseLineWidth / scaleToScreen); // jaga ketebalan tetap wajar
  noFill();

  // boundary (padding internal kecil)
  const pad = 80;
  rect(pad, pad, refW - pad * 2, refH - pad * 2);

  // mid line
  line(refW / 2, pad, refW / 2, refH - pad);

  // center circle
  const centerR = refW * 0.12; // relatif terhadap lebar ref
  circle(refW / 2, refH / 2, centerR);

  // center dot
  fill(255);
  noStroke();
  circle(refW / 2, refH / 2, (baseLineWidth * 1.2) / scaleToScreen);
  noFill();
  stroke(255);

  // penalty boxes (proporsional)
  const penW = refW * 0.12;
  const penH = refH * 0.45;
  rect(pad, refH / 2 - penH / 2, penW, penH);
  rect(refW - pad - penW, refH / 2 - penH / 2, penW, penH);

  // small boxes
  const sW = refW * 0.06;
  const sH = refH * 0.22;
  rect(pad, refH / 2 - sH / 2, sW, sH);
  rect(refW - pad - sW, refH / 2 - sH / 2, sW, sH);

  // corner arcs (optional)
  // left-top corner arc
  arc(pad, pad, 40, 40, 0, HALF_PI);
  arc(refW - pad, pad, 40, 40, HALF_PI, PI);
  arc(pad, refH - pad, 40, 40, -HALF_PI, 0);
  arc(refW - pad, refH - pad, 40, 40, PI, PI + HALF_PI);
}

// ======= DRAW GOALS (simple 3D-like) =======
function drawGoals() {
  // goal dimensions relative to ref
  const pad = 80;
  const goalDepth = refW * 0.03; // kedalaman tiang (untuk efek 3D)
  const goalH = refH * 0.2;
  const topY = (refH - goalH) / 2;
  const bottomY = topY + goalH;

  stroke(255);
  strokeWeight((baseLineWidth * 0.9) / scaleToScreen);
  noFill();

  // left goal (front vertical at pad, back offset -goalDepth)
  beginShape();
  vertex(pad, topY);
  vertex(pad - goalDepth, topY + goalH * 0.25);
  vertex(pad - goalDepth, bottomY - goalH * 0.25);
  vertex(pad, bottomY);
  endShape(CLOSE);

  // right goal
  beginShape();
  vertex(refW - pad, topY);
  vertex(refW - pad + goalDepth, topY + goalH * 0.25);
  vertex(refW - pad + goalDepth, bottomY - goalH * 0.25);
  vertex(refW - pad, bottomY);
  endShape(CLOSE);

  // optionally draw simple net lines (in internal coords)
  strokeWeight(1 / scaleToScreen);
  stroke(220, 220, 220, 180);
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    let t = i / steps;
    // left net
    line(
      pad + goalDepth * 0.1,
      topY + t * goalH,
      pad - goalDepth + goalDepth * 0.9,
      topY + t * goalH + goalDepth * 0.5
    );
    // right net
    line(
      refW - pad - goalDepth * 0.1,
      topY + t * goalH,
      refW - pad + goalDepth - goalDepth * 0.9,
      topY + t * goalH + goalDepth * 0.5
    );
  }
}

// ======= EVENTS =======
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateField();
  redraw(); // kalau pakai noLoop, panggil redraw agar tampil update
}
