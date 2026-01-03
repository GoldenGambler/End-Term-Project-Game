const grid = document.getElementById("grid");
const player = document.getElementById("player");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const scoreEl = document.getElementById("score");

const GRID_SIZE = 11;
const CELL_SIZE = 55;
const HITBOX_RADIUS = 1;

let x = 5;
let y = 10;
let score = 5;
let gameRunning = false;

let yellowSpawnInterval = null;
let greenSpawnInterval = null;
let difficultyTimer = null;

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

/* ================= BOX SPAWN ================= */

function spawnBox(type) {
  if (!gameRunning) return;

  const box = document.createElement("div");
  box.className = "falling";
  box.dataset.type = type;

  if (type === "green") {
    box.style.backgroundColor = "#303036";
  }

  grid.appendChild(box);

  let fx = Math.floor(Math.random() * GRID_SIZE);
  let fy = 0;

  function updateBox() {
    box.style.transform =
      `translate(${fx * CELL_SIZE}px, ${fy * CELL_SIZE}px)`;
  }

  updateBox();

  const fallTimer = setInterval(() => {
    if (!gameRunning) {
      clearInterval(fallTimer);
      box.remove();
      return;
    }

    fy++;
    updateBox();

    /* ✅ PLUS / SQUARE HYBRID HITBOX */
    const caught =
      Math.abs(fx - x) <= HITBOX_RADIUS &&
      Math.abs(fy - y) <= HITBOX_RADIUS;

    if (caught) {
      if (type === "yellow") score += 1;
      if (type === "green") score -= 1;

      scoreEl.textContent = score;
      clearInterval(fallTimer);
      box.remove();

      if (score <= 0) endGame();
      return;
    }

    /* ❌ MISSED */
    if (fy >= GRID_SIZE) {
      if (type === "yellow") {
        score -= 2;
        scoreEl.textContent = score;
        if (score <= 0) endGame();
      }
      clearInterval(fallTimer);
      box.remove();
    }
  }, 400);
}

/* ================= DIFFICULTY ================= */

let yellowRate = 1200;

function increaseDifficulty() {
  if (yellowRate > 500) {
    yellowRate -= 100;
    clearInterval(yellowSpawnInterval);
    yellowSpawnInterval = setInterval(
      () => spawnBox("yellow"),
      yellowRate
    );
  }
}

/* ================= GAME CONTROL ================= */

function startGame() {
  resetGame();
  gameRunning = true;

  yellowSpawnInterval = setInterval(
    () => spawnBox("yellow"),
    yellowRate
  );

  // Green boxes start after 10 seconds
  setTimeout(() => {
    if (gameRunning) {
      greenSpawnInterval = setInterval(
        () => spawnBox("green"),
        3500
      );
    }
  }, 10000);

  // Difficulty increases every 8 seconds
  difficultyTimer = setInterval(increaseDifficulty, 8000);
}

function stopGame() {
  gameRunning = false;

  clearInterval(yellowSpawnInterval);
  clearInterval(greenSpawnInterval);
  clearInterval(difficultyTimer);

  document.querySelectorAll(".falling").forEach(b => b.remove());
}

function endGame() {
  stopGame();
  setTimeout(startGame, 1000);
}

function resetGame() {
  document.querySelectorAll(".falling").forEach(b => b.remove());
  score = 5;
  scoreEl.textContent = score;
  x = 5;
  y = 10;
  yellowRate = 1200;
  updatePlayer();
}

/* ================= BUTTONS ================= */

startBtn.addEventListener("click", startGame);
stopBtn.addEventListener("click", stopGame);