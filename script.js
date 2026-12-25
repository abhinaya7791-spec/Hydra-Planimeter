
"use strict";

/* =========================================================
   G1087 HYDRA PLANIMETER
   FULL REPLACEMENT GAME ENGINE
   5 Levels | Ocean Water Animation | Live Area
   Free Wheel Movement | Enter = Seal Boundary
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
     PREVENT ACCIDENTAL FORM SUBMISSION / PAGE RELOAD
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
     LEVEL SELECTION
  ===================================================== */

  function renderLevelButtons() {
    document.querySelectorAll("[data-level]").forEach((button) => {
      const number = Number(button.dataset.level);
      const unlocked = number <= state.unlockedLevel + 1;

      button.disabled = !unlocked;
      button.classList.toggle("locked", !unlocked);
      button.classList.toggle("unlocked", unlocked);

      const lock = button.querySelector(".lock-icon");

      if (lock) {
        lock.textContent = unlocked ? "" : "🔒";
      }
    });
  }

  function startLevel(levelIndex) {
    if (levelIndex < 0 || levelIndex >= levels.length) return;
    if (levelIndex > state.unlockedLevel) return;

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

    keys.clear();

    wheel.x = 180;
    wheel.y = 270;
    wheel.vx = 0;
    wheel.vy = 0;
    wheel.rotation = 0;

    state.trace.push({ x: wheel.x, y: wheel.y });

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
      state.unlockedLevel = Math.max(
        state.unlockedLevel,
        Math.min(state.currentLevel + 1, levels.length - 1)
      );

      try {
        localStorage.setItem(
          "hydraUnlockedLevel",
          String(state.unlockedLevel)
        );
      } catch (error) {
        console.warn("Progress save failed.", error);
      }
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
        ? `${level.name} has been successfully measured.`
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
      const hasNext = won && state.currentLevel < levels.length - 1;

      nextButton.disabled = !hasNext;
      nextButton.textContent = "NEXT LEVEL";
    }

    renderLevelButtons();
    showOverlay("resultScreen");
  }

  /* =====================================================
     WHEEL MOVEMENT
  ===================================================== */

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

    wheel.x += wheel.vx * dt;
    wheel.y += wheel.vy * dt;

    clampWheel();

    if (
      Math.abs(wheel.x - oldX) > 0.01 ||
      Math.abs(wheel.y - oldY) > 0.01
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

    wheel.x = position.x;
    wheel.y = position.y;

    clampWheel();

    const dx = wheel.x - oldX;
    const dy = wheel.y - oldY;

    wheel.vx = dx * 8;
    wheel.vy = dy * 8;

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
     Canvas-only water animation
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

      const y = baseY + wave;

      ctx.lineTo(x, y);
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

    // Deep sea base
    const ocean = ctx.createLinearGradient(
      0, 0, WIDTH, HEIGHT
    );

    ocean.addColorStop(0, "#061b30");
    ocean.addColorStop(0.48, "#0a354b");
    ocean.addColorStop(1, "#061a2b");

    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Soft moving underwater sunlight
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

    // Clip the water layers inside the play area
    ctx.save();

    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, HEIGHT);
    ctx.clip();

    drawWaterCurrent(
      HEIGHT * 0.65, 24, 0.65,
      "rgba(5,85,120,0.27)", 0
    );

    drawWaterCurrent(
      HEIGHT * 0.76, 18, -0.48,
      "rgba(15,125,155,0.23)", 2.5
    );

    drawWaterCurrent(
      HEIGHT * 0.88, 13, 0.38,
      "rgba(40,165,180,0.19)", 4.5
    );

    drawWaterReflections();

    ctx.restore();

    // Optional grid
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

    // Play area border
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
      state.currentLevel < state.unlockedLevel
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

  try {
    const saved = Number(
      localStorage.getItem("hydraUnlockedLevel")
    );

    if (Number.isFinite(saved) && saved >= 0) {
      state.unlockedLevel = Math.min(
        saved,
        levels.length - 1
      );
    }
  } catch (error) {
    console.warn("Could not load saved progress.", error);
  }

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
})();
