const grid = document.getElementById("grid");
const player = document.getElementById("player");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const scoreEl = document.getElementById("score");

const instructions = document.getElementById("instructions");
const closeInstructions = document.getElementById("closeInstructions");
const gameOverBox = document.getElementById("gameOver");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restartBtn");

const GRID_SIZE = 11;
const CELL_SIZE = 55;
const HITBOX_RADIUS = 1;

let x = 5;
let y = 10;
let score = 5;
let gameRunning = false;

let spawnInterval = null;
let chaosLevel = 0; // 👈 controls randomness over time

/* ================= GRID ================= */

for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
  const cell = document.createElement("div");
  cell.className = "box";
  grid.appendChild(cell);
}

/* ================= PLAYER ================= */

function updatePlayer() {
  player.style.transform =
    `translate(${x * CELL_SIZE}px, ${y * CELL_SIZE}px)`;
}

document.addEventListener("keydown", (e) => {
  if (!gameRunning) return;

  switch (e.key.toLowerCase()) {
    case "w": if (y > 0) y--; break;
    case "s": if (y < GRID_SIZE - 1) y++; break;
    case "a": if (x > 0) x--; break;
    case "d": if (x < GRID_SIZE - 1) x++; break;
  }
  updatePlayer();
});

updatePlayer();

/* ================= FALLING BOX (ORIGINAL STYLE) ================= */

function spawnSingleBox(fxOverride = null) {
  const box = document.createElement("div");
  box.className = "falling";
  grid.appendChild(box);

  let fx = fxOverride !== null ? fxOverride : Math.floor(Math.random() * GRID_SIZE);
  let fy = 0;

  box.style.transform =
    `translate(${fx * CELL_SIZE}px, 0px)`;

  const fallTimer = setInterval(() => {
    if (!gameRunning) {
      clearInterval(fallTimer);
      box.remove();
      return;
    }

    fy++;

    box.style.transform =
      `translate(${fx * CELL_SIZE}px, ${fy * CELL_SIZE}px)`;

    const caught =
      Math.abs(fx - x) <= HITBOX_RADIUS &&
      Math.abs(fy - y) <= HITBOX_RADIUS;

    if (caught) {
      box.classList.add("caught");
      score += 1;
      scoreEl.textContent = score;

      clearInterval(fallTimer);
      setTimeout(() => box.remove(), 120);
      return;
    }

    if (fy >= GRID_SIZE) {
      score -= 2;
      scoreEl.textContent = score;

      clearInterval(fallTimer);
      box.remove();

      if (score <= 0) endGame();
    }
  }, 400);
}

/* ================= RANDOM SPAWN LOGIC ================= */

function spawnBox() {
  if (!gameRunning) return;

  // 🎲 Base spawn (always)
  spawnSingleBox();

  // 🎲 Chance to spawn extra box (increases over time)
  const doubleSpawnChance = Math.min(chaosLevel * 0.15, 0.6);
  if (Math.random() < doubleSpawnChance) {
    spawnSingleBox();
  }

  // 🎯 Occasionally spawn near player (later game)
  if (chaosLevel >= 3 && Math.random() < 0.3) {
    const offset = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
    const nearPlayerX = Math.max(
      0,
      Math.min(GRID_SIZE - 1, x + offset)
    );
    spawnSingleBox(nearPlayerX);
  }
}

/* ================= GAME CONTROL ================= */

function startGame() {
  if (gameRunning) return;

  resetGame();
  gameRunning = true;

  spawnInterval = setInterval(spawnBox, 1200);

  // ⏱ Increase chaos every 10 seconds
  setInterval(() => {
    if (gameRunning && chaosLevel < 6) {
      chaosLevel++;
    }
  }, 10000);
}

function stopGame() {
  gameRunning = false;
  clearInterval(spawnInterval);
  spawnInterval = null;

  document.querySelectorAll(".falling").forEach(b => b.remove());
}

function endGame() {
  stopGame();
  finalScoreEl.textContent = score;
  gameOverBox.classList.remove("hidden");
}

function resetGame() {
  document.querySelectorAll(".falling").forEach(b => b.remove());
  score = 5;
  chaosLevel = 0;
  scoreEl.textContent = score;
  x = 5;
  y = 10;
  updatePlayer();
}

/* ================= BUTTONS ================= */

startBtn.addEventListener("click", startGame);
stopBtn.addEventListener("click", stopGame);

closeInstructions.addEventListener("click", () => {
  instructions.classList.add("hidden");
});

restartBtn.addEventListener("click", () => {
  gameOverBox.classList.add("hidden");
  startGame();
});