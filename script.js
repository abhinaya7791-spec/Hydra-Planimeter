
"use strict";

/* =========================================================
   G1087 HYDRA PLANIMETER
   FULL REPLACEMENT GAME ENGINE
   5 Levels | Ocean Water Animation | Live Area
   Static + Moving Obstacles | Sequential Level Unlock
========================================================= */

(() => {
  const $ = (id) => document.getElementById(id);

  const canvas = $("gameCanvas");
  const ctx = canvas?.getContext("2d");

  if (!canvas || !ctx) {
    console.error("Game canvas not found!");
    return;
  }

  const WIDTH = 900;
  const HEIGHT = 540;
  const STORAGE_KEY = "hydraUnlockedLevel_v2";

  const levels = [
    { name: "Training Basin", target: 10, time: 180, difficulty: "EASY" },
    { name: "Curved Canal", target: 15, time: 210, difficulty: "EASY" },
    { name: "Twin Reservoir", target: 20, time: 240, difficulty: "MEDIUM" },
    { name: "Braided Delta", target: 25, time: 270, difficulty: "MEDIUM" },
    { name: "Hydra's Core", target: 30, time: 300, difficulty: "HARD" }
  ];

  const state = {
    screen: "home",
    previousScreen: "home",
    currentLevel: 0,

    // 0 means only Level 1 is unlocked.
    // 1 means Levels 1 and 2 are unlocked.
    // 4 means all five levels are unlocked.
    unlockedLevel: 0,

    running: false,
    paused: false,
    completed: false,
    soundEnabled: true,
    gridEnabled: true,
    remaining: 180,
    lastFrame: 0,
    timerAccumulator: 0,
    moves: 0,
    area: 0,
    trace: [],
    dragging: false,
    pointerId: null,
    animationTime: 0,
    obstacles: [],

    wheel: {
      x: 180,
      y: 270,
      radius: 19,
      rotation: 0,
      speed: 180,
      vx: 0,
      vy: 0
    }
  };

  const wheel = state.wheel;
  const keys = new Set();

  /* =====================================================
     PREVENT ACCIDENTAL FORM SUBMISSION
  ===================================================== */

  document.querySelectorAll("button").forEach((button) => {
    button.type = "button";
  });

  document.querySelectorAll("form").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
    });
  });

  /* =====================================================
     LEVEL PROGRESS STORAGE
  ===================================================== */

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        String(state.unlockedLevel)
      );
    } catch (error) {
      console.warn("Progress could not be saved.", error);
    }
  }

  function loadProgress() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved === null) {
        state.unlockedLevel = 0;
        saveProgress();
        return;
      }

      const parsed = Number(saved);

      if (
        Number.isInteger(parsed) &&
        parsed >= 0 &&
        parsed <= levels.length - 1
      ) {
        state.unlockedLevel = parsed;
      } else {
        state.unlockedLevel = 0;
        saveProgress();
      }
    } catch (error) {
      state.unlockedLevel = 0;
      console.warn("Progress could not be loaded.", error);
    }
  }

  function unlockNextLevel(completedIndex) {
    if (completedIndex >= levels.length - 1) return;

    const nextUnlocked = completedIndex + 1;

    if (nextUnlocked > state.unlockedLevel) {
      state.unlockedLevel = nextUnlocked;
      saveProgress();
    }
  }

  /* =====================================================
     SCREEN CONTROL
  ===================================================== */

  function showScreen(name) {
    [
      "homeScreen",
      "levelScreen",
      "settingsScreen",
      "gameScreen"
    ].forEach((id) => {
      $(id)?.classList.remove("active");
    });

    $(name + "Screen")?.classList.add("active");
    state.screen = name;
  }

  function showOverlay(id) {
    $(id)?.classList.remove("hidden");
  }

  function hideOverlay(id) {
    $(id)?.classList.add("hidden");
  }

  function showHome() {
    stopGame();
    hideOverlay("resultScreen");
    hideOverlay("pauseScreen");
    showScreen("home");
  }

  function showLevels() {
    stopGame();
    hideOverlay("resultScreen");
    hideOverlay("pauseScreen");
    renderLevelButtons();
    showScreen("level");
  }

  function openSettings() {
    state.previousScreen = state.screen;

    if (state.screen === "game") {
      state.paused = true;
      keys.clear();
    }

    showScreen("settings");
  }

  function closeSettings() {
    if (state.previousScreen === "game" && state.running) {
      showScreen("game");
      state.paused = false;
      state.lastFrame = performance.now();
      requestAnimationFrame(loop);
    } else if (state.previousScreen === "level") {
      showScreen("level");
    } else {
      showScreen("home");
    }
  }

  /* =====================================================
     SEQUENTIAL LEVEL SELECTION
  ===================================================== */

  function isLevelUnlocked(levelIndex) {
    return levelIndex <= state.unlockedLevel;
  }

  function renderLevelButtons() {
    document.querySelectorAll("[data-level]").forEach((button) => {
      const levelNumber = Number(button.dataset.level);
      const levelIndex = levelNumber - 1;

      const unlocked =
        Number.isInteger(levelIndex) &&
        isLevelUnlocked(levelIndex);

      button.disabled = !unlocked;

      button.classList.toggle("locked", !unlocked);
      button.classList.toggle("unlocked", unlocked);

      const lock = button.querySelector(".lock-icon");

      if (lock) {
        lock.textContent = unlocked ? "" : "🔒";
      }

      button.setAttribute(
        "aria-disabled",
        String(!unlocked)
      );
    });
  }

  function startLevel(levelIndex) {
    if (!Number.isInteger(levelIndex)) return;
    if (levelIndex < 0 || levelIndex >= levels.length) return;

    // Strict sequential unlock protection.
    if (!isLevelUnlocked(levelIndex)) {
      showMessage("Complete the previous level to unlock this level!");
      return;
    }

    state.currentLevel = levelIndex;
    state.remaining = levels[levelIndex].time;
    state.timerAccumulator = 0;
    state.moves = 0;
    state.area = 0;
    state.trace = [];
    state.completed = false;
    state.paused = false;
    state.running = true;

    state.dragging = false;
    state.pointerId = null;
    state.animationTime = 0;

    configureObstacles(levelIndex);

    keys.clear();

    wheel.x = 180;
    wheel.y = 270;
    wheel.vx = 0;
    wheel.vy = 0;
    wheel.rotation = 0;

    state.trace.push({
      x: wheel.x,
      y: wheel.y
    });

    hideOverlay("resultScreen");
    hideOverlay("pauseScreen");

    showScreen("game");

    updateHUD();
    drawGame();

    state.lastFrame = performance.now();
    requestAnimationFrame(loop);
  }

  /* =====================================================
     GAME STATE
  ===================================================== */

  function stopGame() {
    state.running = false;
    state.paused = false;
    state.dragging = false;
    state.pointerId = null;

    wheel.vx = 0;
    wheel.vy = 0;

    keys.clear();
  }

  function restartLevel() {
    startLevel(state.currentLevel);
  }

  function pauseGame() {
    if (!state.running || state.completed) return;

    state.paused = true;

    wheel.vx = 0;
    wheel.vy = 0;

    keys.clear();

    showOverlay("pauseScreen");
  }

  function resumeGame() {
    if (!state.running || state.completed) return;

    hideOverlay("pauseScreen");

    state.paused = false;
    state.lastFrame = performance.now();

    requestAnimationFrame(loop);
  }

  /* =====================================================
     AREA CALCULATION
  ===================================================== */

  function polygonArea(points) {
    if (!points || points.length < 3) return 0;

    let sum = 0;

    for (let i = 0; i < points.length; i++) {
      const current = points[i];
      const next = points[(i + 1) % points.length];

      sum += current.x * next.y;
      sum -= next.x * current.y;
    }

    return Math.abs(sum) / 2;
  }

  function calculateArea(points) {
    return polygonArea(points) / 1000;
  }

  function getLiveArea() {
    return state.area + calculateArea(state.trace);
  }

  function updateLiveArea() {
    const live = getLiveArea();

    if ($("hudArea")) {
      $("hudArea").textContent = live.toFixed(2);
    }

    return live;
  }

  function addTracePoint(x, y) {
    const last = state.trace[state.trace.length - 1];

    if (!last) {
      state.trace.push({ x, y });
      updateLiveArea();
      return;
    }

    const dx = x - last.x;
    const dy = y - last.y;
    const distance = Math.hypot(dx, dy);

    if (distance < 4) return;

    const steps = Math.ceil(distance / 4);

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;

      state.trace.push({
        x: last.x + dx * t,
        y: last.y + dy * t
      });
    }

    state.moves++;
    updateLiveArea();
  }

  /* =====================================================
     SEAL BOUNDARY
  ===================================================== */

  function sealBoundary() {
    if (!state.running || state.paused || state.completed) return;

    const measured = getLiveArea();
    const target = levels[state.currentLevel].target;

    if (state.trace.length < 4 || measured < 0.1) {
      showMessage("Trace a larger boundary first!");
      return;
    }

    state.area = Number(measured.toFixed(2));
    state.trace = [{ x: wheel.x, y: wheel.y }];

    updateHUD();

    if (state.area >= target - 0.01) {
      state.area = target;
      updateHUD();
      finishLevel(true);
      return;
    }

    showMessage(
      `Area recorded: ${state.area.toFixed(2)} / ${target.toFixed(2)}. Keep tracing!`
    );
  }

  function clearTrace() {
    if (!state.running || state.paused || state.completed) return;

    state.trace = [{ x: wheel.x, y: wheel.y }];

    updateHUD();
    showMessage("Current trace cleared.");
  }

  /* =====================================================
     HUD
  ===================================================== */

  function formatTime(seconds) {
    const safe = Math.max(0, Math.ceil(seconds));
    const minutes = Math.floor(safe / 60);
    const secs = safe % 60;

    return (
      String(minutes).padStart(2, "0") +
      ":" +
      String(secs).padStart(2, "0")
    );
  }

  function updateHUD() {
    const level = levels[state.currentLevel];

    if ($("hudLevel")) {
      $("hudLevel").textContent =
        String(state.currentLevel + 1).padStart(2, "0");
    }

    if ($("hudTrial")) {
      $("hudTrial").textContent = level.name;
    }

    if ($("hudTarget")) {
      $("hudTarget").textContent = level.target.toFixed(2);
    }

    if ($("hudMoves")) {
      $("hudMoves").textContent = state.moves;
    }

    if ($("hudTime")) {
      $("hudTime").textContent = formatTime(state.remaining);
    }

    updateLiveArea();
  }

  function showMessage(message) {
    const element = $("gameMessage");
    if (!element) return;

    element.textContent = message;
    element.classList.add("visible");

    clearTimeout(showMessage.timeout);

    showMessage.timeout = setTimeout(() => {
      element.classList.remove("visible");
    }, 2500);
  }

  /* =====================================================
     WIN / LOSE RESULT
  ===================================================== */

  function finishLevel(won) {
    if (state.completed) return;

    state.completed = true;
    state.running = false;
    state.paused = false;

    state.dragging = false;
    state.pointerId = null;

    keys.clear();
    hideOverlay("pauseScreen");

    const level = levels[state.currentLevel];

    if (won) {
      unlockNextLevel(state.currentLevel);
    }

    if ($("resultEyebrow")) {
      $("resultEyebrow").textContent =
        won ? "MISSION COMPLETE" : "MISSION FAILED";
    }

    if ($("resultTitle")) {
      $("resultTitle").textContent =
        won ? "Boundary Secured!" : "Time Expired";
    }

    if ($("resultText")) {
      $("resultText").textContent = won
        ? (
          state.currentLevel < levels.length - 1
            ? `${level.name} completed! Level ${state.currentLevel + 2} is now unlocked.`
            : "Excellent! You have completed all five Hydra Planimeter levels!"
        )
        : "Time is over. Restart the level and try again.";
    }

    if ($("resultArea")) {
      $("resultArea").textContent = state.area.toFixed(2);
    }

    if ($("resultMoves")) {
      $("resultMoves").textContent = state.moves;
    }

    if ($("resultTime")) {
      $("resultTime").textContent = formatTime(state.remaining);
    }

    const nextButton = $("resultNextBtn");

    if (nextButton) {
      const hasNext =
        won &&
        state.currentLevel < levels.length - 1 &&
        isLevelUnlocked(state.currentLevel + 1);

      nextButton.disabled = !hasNext;
      nextButton.textContent =
        state.currentLevel === levels.length - 1 && won
          ? "ALL LEVELS COMPLETED"
          : "NEXT LEVEL";
    }

    renderLevelButtons();
    showOverlay("resultScreen");
  }

  /* =====================================================
     LEVEL OBSTACLES
     L1-L2: Static barriers
     L3: 1 slow moving barrier
     L4: 2 moving barriers
     L5: 3 fast moving barriers
  ===================================================== */

  function configureObstacles(levelIndex) {
    const staticSets = [
      [
        { x1: 390, y1: 115, x2: 485, y2: 160 },
        { x1: 570, y1: 390, x2: 675, y2: 345 }
      ],
      [
        { x1: 350, y1: 115, x2: 455, y2: 165 },
        { x1: 545, y1: 145, x2: 650, y2: 105 },
        { x1: 610, y1: 390, x2: 720, y2: 340 }
      ],
      [
        { x1: 330, y1: 105, x2: 425, y2: 150 },
        { x1: 565, y1: 115, x2: 665, y2: 165 },
        { x1: 640, y1: 390, x2: 740, y2: 345 }
      ],
      [
        { x1: 320, y1: 100, x2: 420, y2: 145 },
        { x1: 515, y1: 100, x2: 615, y2: 145 },
        { x1: 650, y1: 390, x2: 750, y2: 345 },
        { x1: 390, y1: 420, x2: 485, y2: 375 }
      ],
      [
        { x1: 300, y1: 95, x2: 400, y2: 140 },
        { x1: 475, y1: 90, x2: 575, y2: 135 },
        { x1: 665, y1: 390, x2: 765, y2: 345 },
        { x1: 365, y1: 425, x2: 465, y2: 380 },
        { x1: 565, y1: 430, x2: 650, y2: 390 }
      ]
    ];

    const moversByLevel = [
      [],
      [],
      [
        {
          x1: 455, y1: 260, x2: 555, y2: 260,
          axis: "y", amplitude: 72, speed: 0.48, phase: 0.4
        }
      ],
      [
        {
          x1: 445, y1: 230, x2: 555, y2: 230,
          axis: "y", amplitude: 82, speed: 0.72, phase: 0.2
        },
        {
          x1: 500, y1: 315, x2: 600, y2: 315,
          axis: "x", amplitude: 78, speed: 0.58, phase: 2.1
        }
      ],
      [
        {
          x1: 425, y1: 205, x2: 535, y2: 205,
          axis: "y", amplitude: 105, speed: 1.18, phase: 0.3
        },
        {
          x1: 540, y1: 300, x2: 650, y2: 300,
          axis: "x", amplitude: 105, speed: 1.02, phase: 2.0
        },
        {
          x1: 340, y1: 330, x2: 445, y2: 330,
          axis: "y", amplitude: 92, speed: 1.32, phase: 4.1
        }
      ]
    ];

    const fixed = staticSets[levelIndex] || [];
    const moving = moversByLevel[levelIndex] || [];

    state.obstacles = [
      ...fixed.map((item) => ({
        ...item,
        moving: false,
        thickness: 13
      })),

      ...moving.map((item) => ({
        ...item,
        moving: true,
        baseX1: item.x1,
        baseX2: item.x2,
        baseY1: item.y1,
        baseY2: item.y2,
        thickness: 15,
        offset: 0
      }))
    ];
  }

  function updateObstacles(dt) {
    state.obstacles.forEach((obstacle) => {
      if (!obstacle.moving) return;

      const previousOffset = obstacle.offset || 0;

      obstacle.offset = Math.sin(
        state.animationTime * obstacle.speed + obstacle.phase
      ) * obstacle.amplitude;

      const delta = obstacle.offset - previousOffset;

      if (obstacle.axis === "y") {
        obstacle.x1 = obstacle.baseX1;
        obstacle.x2 = obstacle.baseX2;
        obstacle.y1 = obstacle.baseY1 + obstacle.offset;
        obstacle.y2 = obstacle.baseY2 + obstacle.offset;
      } else {
        obstacle.x1 = obstacle.baseX1 + obstacle.offset;
        obstacle.x2 = obstacle.baseX2 + obstacle.offset;
        obstacle.y1 = obstacle.baseY1;
        obstacle.y2 = obstacle.baseY2;
      }

      if (circleHitsBarrier(wheel.x, wheel.y, wheel.radius, obstacle)) {
        const closest = closestPointOnBarrier(
          wheel.x,
          wheel.y,
          obstacle
        );

        let nx = wheel.x - closest.x;
        let ny = wheel.y - closest.y;
        let length = Math.hypot(nx, ny);

        if (length < 0.001) {
          nx = obstacle.axis === "y" ? 1 : 0;
          ny = obstacle.axis === "y" ? 0 : 1;
          length = 1;
        }

        const minDistance =
          wheel.radius + obstacle.thickness / 2 + 2;

        wheel.x = closest.x + (nx / length) * minDistance;
        wheel.y = closest.y + (ny / length) * minDistance;

        clampWheel();

        if (Math.abs(delta) > 0.01) {
          wheel.vx = 0;
          wheel.vy = 0;
        }
      }
    });
  }

  function closestPointOnBarrier(px, py, barrier) {
    const dx = barrier.x2 - barrier.x1;
    const dy = barrier.y2 - barrier.y1;
    const lengthSquared = dx * dx + dy * dy || 1;

    const t = Math.max(
      0,
      Math.min(
        1,
        ((px - barrier.x1) * dx +
          (py - barrier.y1) * dy) / lengthSquared
      )
    );

    return {
      x: barrier.x1 + t * dx,
      y: barrier.y1 + t * dy
    };
  }

  function circleHitsBarrier(x, y, radius, barrier) {
    const point = closestPointOnBarrier(x, y, barrier);
    const distance = Math.hypot(x - point.x, y - point.y);

    return distance < radius + barrier.thickness / 2;
  }

  function positionBlocked(x, y) {
    return state.obstacles.some((obstacle) =>
      circleHitsBarrier(x, y, wheel.radius, obstacle)
    );
  }

  function moveWheelTo(x, y) {
    const oldX = wheel.x;
    const oldY = wheel.y;

    const targetX = Math.max(
      wheel.radius,
      Math.min(WIDTH - wheel.radius, x)
    );

    const targetY = Math.max(
      wheel.radius,
      Math.min(HEIGHT - wheel.radius, y)
    );

    if (!positionBlocked(targetX, oldY)) {
      wheel.x = targetX;
    }

    if (!positionBlocked(wheel.x, targetY)) {
      wheel.y = targetY;
    }

    const movedX = wheel.x - oldX;
    const movedY = wheel.y - oldY;

    wheel.vx = Math.abs(movedX) > 0.01 ? movedX * 8 : 0;
    wheel.vy = Math.abs(movedY) > 0.01 ? movedY * 8 : 0;

    return Math.hypot(movedX, movedY) > 0.01;
  }

  function drawObstacles() {
    state.obstacles.forEach((obstacle) => {
      ctx.save();

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      ctx.beginPath();
      ctx.moveTo(obstacle.x1, obstacle.y1);
      ctx.lineTo(obstacle.x2, obstacle.y2);

      ctx.lineWidth = obstacle.thickness + 8;

      ctx.strokeStyle = obstacle.moving
        ? "rgba(255,105,70,0.16)"
        : "rgba(255,177,76,0.14)";

      ctx.shadowColor = obstacle.moving
        ? "#ff684f"
        : "#ffad45";

      ctx.shadowBlur = obstacle.moving ? 18 : 12;
      ctx.stroke();

      ctx.shadowBlur = 5;
      ctx.lineWidth = obstacle.thickness;

      ctx.strokeStyle = obstacle.moving
        ? "#ff765e"
        : "#e6a34d";

      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(255,245,220,0.72)";
      ctx.stroke();

      ctx.restore();
    });
  }

  function clampWheel() {
    wheel.x = Math.max(
      wheel.radius,
      Math.min(WIDTH - wheel.radius, wheel.x)
    );

    wheel.y = Math.max(
      wheel.radius,
      Math.min(HEIGHT - wheel.radius, wheel.y)
    );
  }

  /* =====================================================
     WHEEL MOVEMENT
  ===================================================== */

  function moveWheel(dt) {
    if (!state.running || state.paused || state.completed) return;
    if (state.dragging) return;

    const up =
      keys.has("ArrowUp") || keys.has("w") || keys.has("W");

    const down =
      keys.has("ArrowDown") || keys.has("s") || keys.has("S");

    const left =
      keys.has("ArrowLeft") || keys.has("a") || keys.has("A");

    const right =
      keys.has("ArrowRight") || keys.has("d") || keys.has("D");

    let dx = Number(right) - Number(left);
    let dy = Number(down) - Number(up);

    if (dx !== 0 || dy !== 0) {
      const length = Math.hypot(dx, dy);

      dx /= length;
      dy /= length;

      wheel.vx = dx * wheel.speed;
      wheel.vy = dy * wheel.speed;
    } else {
      const damping = Math.pow(0.08, dt);

      wheel.vx *= damping;
      wheel.vy *= damping;
    }

    const oldX = wheel.x;
    const oldY = wheel.y;

    const moved = moveWheelTo(
      wheel.x + wheel.vx * dt,
      wheel.y + wheel.vy * dt
    );

    if (
      moved &&
      (
        Math.abs(wheel.x - oldX) > 0.01 ||
        Math.abs(wheel.y - oldY) > 0.01
      )
    ) {
      addTracePoint(wheel.x, wheel.y);
    }

    if (Math.abs(wheel.vx) + Math.abs(wheel.vy) > 2) {
      wheel.rotation +=
        Math.hypot(wheel.vx, wheel.vy) * dt / 30;
    }
  }

  /* =====================================================
     KEYBOARD CONTROLS
  ===================================================== */

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    const lowerKey = key.toLowerCase();

    if (key === "Enter") {
      event.preventDefault();
      event.stopPropagation();

      if (
        state.screen === "game" &&
        state.running &&
        !state.paused &&
        !state.completed &&
        !event.repeat
      ) {
        sealBoundary();
      }

      return;
    }

    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "]
        .includes(key)
    ) {
      event.preventDefault();
    }

    if (key === "Escape" && state.screen === "game") {
      event.preventDefault();

      if (state.paused) {
        resumeGame();
      } else {
        pauseGame();
      }

      return;
    }

    if (
      lowerKey === " " &&
      state.screen === "game" &&
      !state.paused
    ) {
      sealBoundary();
      return;
    }

    keys.add(key);
  }, true);

  window.addEventListener("keyup", (event) => {
    keys.delete(event.key);
  });

  window.addEventListener("blur", () => {
    keys.clear();
  });

  /* =====================================================
     MOUSE / TOUCH DRAG
  ===================================================== */

  function getCanvasPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
      x: (event.clientX - rect.left) * (WIDTH / rect.width),
      y: (event.clientY - rect.top) * (HEIGHT / rect.height)
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (!state.running || state.paused || state.completed) return;

    const position = getCanvasPosition(event);

    const distance = Math.hypot(
      position.x - wheel.x,
      position.y - wheel.y
    );

    if (distance <= wheel.radius + 14) {
      state.dragging = true;
      state.pointerId = event.pointerId;

      wheel.vx = 0;
      wheel.vy = 0;

      canvas.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    if (!state.dragging || event.pointerId !== state.pointerId) return;
    if (!state.running || state.paused || state.completed) return;

    const position = getCanvasPosition(event);

    const oldX = wheel.x;
    const oldY = wheel.y;

    moveWheelTo(position.x, position.y);

    const dx = wheel.x - oldX;
    const dy = wheel.y - oldY;

    if (Math.hypot(dx, dy) > 0.1) {
      wheel.rotation += Math.hypot(dx, dy) / 30;
      addTracePoint(wheel.x, wheel.y);
    }

    event.preventDefault();
  });

  function stopDragging(event) {
    if (!state.dragging) return;
    if (event && event.pointerId !== state.pointerId) return;

    state.dragging = false;
    state.pointerId = null;
  }

  canvas.addEventListener("pointerup", stopDragging);
  canvas.addEventListener("pointercancel", stopDragging);
  canvas.addEventListener("lostpointercapture", stopDragging);

  /* =====================================================
     NATURAL MOVING OCEAN BACKGROUND
  ===================================================== */

  function drawWaterCurrent(baseY, amplitude, speed, color, phase) {
    const t = state.animationTime * speed + phase;

    ctx.beginPath();
    ctx.moveTo(0, HEIGHT);

    for (let x = 0; x <= WIDTH; x += 6) {
      const wave =
        Math.sin(x * 0.008 + t) * amplitude +
        Math.sin(x * 0.004 - t * 0.65) * amplitude * 0.45 +
        Math.cos(x * 0.014 + t * 0.4) * amplitude * 0.16;

      ctx.lineTo(x, baseY + wave);
    }

    ctx.lineTo(WIDTH, HEIGHT);
    ctx.closePath();

    ctx.fillStyle = color;
    ctx.fill();
  }

  function drawWaterReflections() {
    for (let i = 0; i < 9; i++) {
      const speed = 18 + i * 5;

      const x =
        ((state.animationTime * speed + i * 137) % (WIDTH + 150)) - 75;

      const y =
        65 + i * 43 +
        Math.sin(state.animationTime * 0.8 + i) * 12;

      const width = 35 + (i % 3) * 20;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.08);

      const shine = ctx.createLinearGradient(
        -width, 0, width, 0
      );

      shine.addColorStop(0, "rgba(160,245,250,0)");
      shine.addColorStop(0.5, "rgba(160,245,250,0.13)");
      shine.addColorStop(1, "rgba(160,245,250,0)");

      ctx.fillStyle = shine;
      ctx.beginPath();
      ctx.ellipse(0, 0, width, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  function drawBackground() {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    const ocean = ctx.createLinearGradient(
      0, 0, WIDTH, HEIGHT
    );

    ocean.addColorStop(0, "#061b30");
    ocean.addColorStop(0.48, "#0a354b");
    ocean.addColorStop(1, "#061a2b");

    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const lightX =
      WIDTH * (0.5 + Math.sin(state.animationTime * 0.22) * 0.22);

    const lightY =
      HEIGHT * (0.3 + Math.cos(state.animationTime * 0.18) * 0.12);

    const light = ctx.createRadialGradient(
      lightX, lightY, 5,
      lightX, lightY, 440
    );

    light.addColorStop(0, "rgba(60,190,210,0.17)");
    light.addColorStop(1, "rgba(5,25,45,0)");

    ctx.fillStyle = light;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.save();

    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, HEIGHT);
    ctx.clip();

    drawWaterCurrent(
      HEIGHT * 0.65,
      24,
      0.65,
      "rgba(5,85,120,0.27)",
      0
    );

    drawWaterCurrent(
      HEIGHT * 0.76,
      18,
      -0.48,
      "rgba(15,125,155,0.23)",
      2.5
    );

    drawWaterCurrent(
      HEIGHT * 0.88,
      13,
      0.38,
      "rgba(40,165,180,0.19)",
      4.5
    );

    drawWaterReflections();

    ctx.restore();

    if (state.gridEnabled) {
      ctx.save();

      ctx.strokeStyle = "rgba(160,215,225,0.10)";
      ctx.lineWidth = 1;

      for (let x = 0; x <= WIDTH; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
      }

      for (let y = 0; y <= HEIGHT; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
      }

      ctx.restore();
    }

    ctx.strokeStyle = "rgba(120,210,220,0.30)";
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, WIDTH - 24, HEIGHT - 24);
  }

  /* =====================================================
     TRACE DRAWING
  ===================================================== */

  function drawTrace() {
    if (state.trace.length < 2) return;

    ctx.save();

    if (state.trace.length >= 3) {
      ctx.beginPath();
      ctx.moveTo(state.trace[0].x, state.trace[0].y);

      for (let i = 1; i < state.trace.length; i++) {
        ctx.lineTo(state.trace[i].x, state.trace[i].y);
      }

      ctx.closePath();

      ctx.fillStyle = "rgba(62,220,190,0.12)";
      ctx.fill();
    }

    ctx.beginPath();
    ctx.moveTo(state.trace[0].x, state.trace[0].y);

    for (let i = 1; i < state.trace.length; i++) {
      ctx.lineTo(state.trace[i].x, state.trace[i].y);
    }

    ctx.strokeStyle = "#42e6c2";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(66,230,194,0.55)";
    ctx.shadowBlur = 10;

    ctx.stroke();
    ctx.restore();
  }

  /* =====================================================
     WHEEL DRAWING
  ===================================================== */

  function drawWheel() {
    ctx.save();

    ctx.translate(wheel.x, wheel.y);
    ctx.rotate(wheel.rotation);

    ctx.beginPath();
    ctx.arc(0, 0, wheel.radius + 7, 0, Math.PI * 2);

    ctx.fillStyle = "rgba(66,230,194,0.12)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(0, 0, wheel.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#d7f7f0";
    ctx.fill();

    ctx.lineWidth = 3;
    ctx.strokeStyle = "#42e6c2";
    ctx.stroke();

    ctx.strokeStyle = "#147c78";
    ctx.lineWidth = 2;

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;

      ctx.beginPath();

      ctx.moveTo(
        Math.cos(angle) * 5,
        Math.sin(angle) * 5
      );

      ctx.lineTo(
        Math.cos(angle) * (wheel.radius - 4),
        Math.sin(angle) * (wheel.radius - 4)
      );

      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);

    ctx.fillStyle = "#0b4f58";
    ctx.fill();

    ctx.restore();
  }

  /* =====================================================
     CANVAS LABELS
  ===================================================== */

  function drawCanvasLabels() {
    ctx.save();

    ctx.font = "12px Arial";
    ctx.fillStyle = "rgba(220,245,245,0.72)";

    ctx.fillText("TRACE THE BOUNDARY", 28, 34);

    ctx.textAlign = "right";

    ctx.fillText(
      "WHEEL: DRAG OR USE WASD / ARROWS",
      WIDTH - 28,
      34
    );

    ctx.restore();
  }

  function drawGame() {
    drawBackground();
    drawObstacles();
    drawTrace();
    drawWheel();
    drawCanvasLabels();
  }

  /* =====================================================
     MAIN GAME LOOP
  ===================================================== */

  function loop(timestamp) {
    if (!state.running || state.paused || state.completed) return;

    let dt = (timestamp - state.lastFrame) / 1000;

    state.lastFrame = timestamp;
    dt = Math.min(dt, 0.04);

    state.animationTime += dt;

    updateObstacles(dt);
    moveWheel(dt);

    state.timerAccumulator += dt;

    if (state.timerAccumulator >= 1) {
      const elapsed = Math.floor(state.timerAccumulator);

      state.remaining -= elapsed;
      state.timerAccumulator -= elapsed;

      if (state.remaining <= 0) {
        state.remaining = 0;

        updateHUD();
        drawGame();

        finishLevel(false);
        return;
      }
    }

    updateHUD();
    drawGame();

    requestAnimationFrame(loop);
  }

  /* =====================================================
     BUTTON EVENTS
  ===================================================== */

  $("homeStartBtn")?.addEventListener("click", showLevels);

  $("howBtn")?.addEventListener("click", () => {
    $("howPanel")?.classList.toggle("hidden");
  });

  $("homeSettingsBtn")?.addEventListener("click", openSettings);

  $("levelBackBtn")?.addEventListener("click", showHome);
  $("levelSettingsBtn")?.addEventListener("click", openSettings);

  document.querySelectorAll("[data-level]").forEach((button) => {
    button.addEventListener("click", () => {
      const levelNumber = Number(button.dataset.level);

      if (!Number.isInteger(levelNumber)) return;

      startLevel(levelNumber - 1);
    });
  });

  $("settingsBackBtn")?.addEventListener("click", closeSettings);
  $("settingsHomeBtn")?.addEventListener("click", showHome);

  $("soundToggle")?.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;

    $("soundToggle").textContent =
      state.soundEnabled ? "ON" : "OFF";

    $("soundToggle").classList.toggle(
      "enabled",
      state.soundEnabled
    );
  });

  $("gridToggle")?.addEventListener("click", () => {
    state.gridEnabled = !state.gridEnabled;

    $("gridToggle").textContent =
      state.gridEnabled ? "ON" : "OFF";

    $("gridToggle").classList.toggle(
      "enabled",
      state.gridEnabled
    );

    drawGame();
  });

  $("gameExitBtn")?.addEventListener("click", showLevels);
  $("gamePauseBtn")?.addEventListener("click", pauseGame);
  $("gameSettingsBtn")?.addEventListener("click", openSettings);

  $("sealBtn")?.addEventListener("click", sealBoundary);
  $("clearBtn")?.addEventListener("click", clearTrace);
  $("restartBtn")?.addEventListener("click", restartLevel);

  $("resumeBtn")?.addEventListener("click", resumeGame);
  $("pauseRestartBtn")?.addEventListener("click", restartLevel);
  $("pauseExitBtn")?.addEventListener("click", showLevels);

  $("resultNextBtn")?.addEventListener("click", () => {
    if (
      state.completed &&
      state.currentLevel < levels.length - 1 &&
      isLevelUnlocked(state.currentLevel + 1)
    ) {
      startLevel(state.currentLevel + 1);
    }
  });

  $("resultReplayBtn")?.addEventListener("click", restartLevel);
  $("resultLevelsBtn")?.addEventListener("click", showLevels);
  $("resultHomeBtn")?.addEventListener("click", showHome);

  /* =====================================================
     INITIALIZATION
  ===================================================== */

  loadProgress();

  renderLevelButtons();

  if ($("soundToggle")) {
    $("soundToggle").textContent = "ON";
  }

  if ($("gridToggle")) {
    $("gridToggle").textContent = "ON";
  }

  updateHUD();
  drawGame();

  console.log("G1087 Hydra Planimeter ready.");
  console.log("Unlocked level index:", state.unlockedLevel);
})();
