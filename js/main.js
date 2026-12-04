
/* =========================================
   HYDRA PLANIMETER
   PART 26 - LIVE HUD SYSTEM
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

window.WIDTH = canvas.width;
window.HEIGHT = canvas.height;

let animationFrame = 0;
let lastFrameTime = 0;

// HUD movement tracking
let previousWheelX = null;
let previousWheelY = null;
let wheelWasMoving = false;

// Water particles
const particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.6 + 0.2,
    alpha: Math.random() * 0.5 + 0.2
}));

// Background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);

    gradient.addColorStop(0, "#071b2b");
    gradient.addColorStop(1, "#020b16");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function drawAqueductPillars() {
    for (let x = 80; x < WIDTH; x += 180) {
        ctx.fillStyle = "rgba(35, 85, 105, 0.25)";
        ctx.fillRect(x, 80, 18, HEIGHT - 160);

        ctx.fillStyle = "rgba(70, 150, 170, 0.12)";
        ctx.fillRect(x + 4, 80, 4, HEIGHT - 160);
    }
}

function drawWaterReflections() {
    ctx.save();

    for (let i = 0; i < 18; i++) {
        const y = 100 + i * 25;
        const offset = Math.sin(animationFrame * 0.02 + i) * 15;

        ctx.strokeStyle = "rgba(30, 180, 210, 0.12)";
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(0, y + offset);
        ctx.lineTo(WIDTH, y + offset);
        ctx.stroke();
    }

    ctx.restore();
}

function drawCanal() {
    ctx.save();

    ctx.strokeStyle = "#124b63";
    ctx.lineWidth = 90;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(40, 270);
    ctx.bezierCurveTo(250, 180, 420, 380, 620, 270);
    ctx.bezierCurveTo(730, 210, 800, 230, 870, 180);
    ctx.stroke();

    ctx.strokeStyle = "rgba(30, 190, 220, 0.25)";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(40, 270);
    ctx.bezierCurveTo(250, 180, 420, 380, 620, 270);
    ctx.bezierCurveTo(730, 210, 800, 230, 870, 180);
    ctx.stroke();

    ctx.restore();
}

function drawBranchCanal() {
    ctx.save();

    ctx.strokeStyle = "#103c53";
    ctx.lineWidth = 55;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(350, 300);
    ctx.bezierCurveTo(320, 370, 280, 430, 230, 500);
    ctx.stroke();

    ctx.restore();
}

// Multiple Nodes
function drawNodes() {
    if (typeof getLevelNodes !== "function") {
        return;
    }

    const nodes = getLevelNodes();

    ctx.save();

    nodes.forEach((node, index) => {
        const pulse = Math.sin(animationFrame * 0.06 + index) * 2;
        const radius = 9 + pulse;

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 6, 0, Math.PI * 2);

        ctx.fillStyle = "rgba(0, 229, 255, 0.12)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);

        ctx.fillStyle = "#00e5ff";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 15;
        ctx.fill();

        ctx.shadowBlur = 0;

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.textAlign = "center";

        ctx.fillText(
            node.id || String.fromCharCode(65 + index),
            node.x,
            node.y - 17
        );
    });

    ctx.restore();
}

// Water Particles
function drawWaterParticles(deltaTime) {
    ctx.save();

    particles.forEach(particle => {
        particle.x += particle.speed * 15 * deltaTime;

        if (particle.x > WIDTH) {
            particle.x = 0;
        }

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(80, 220, 255, ${particle.alpha})`;

        ctx.fill();
    });

    ctx.restore();
}

// Grid Decorations
function drawDecorations() {
    ctx.save();

    ctx.strokeStyle = "rgba(0, 220, 255, 0.12)";
    ctx.lineWidth = 1;

    for (let x = 0; x < WIDTH; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, HEIGHT);
        ctx.stroke();
    }

    for (let y = 0; y < HEIGHT; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(WIDTH, y);
        ctx.stroke();
    }

    ctx.restore();
}

// PART 26: Track movement episodes
function updateHUDMovementCount() {
    if (
        typeof PLANIMETER === "undefined" ||
        typeof gameMoves === "undefined"
    ) {
        return;
    }

    const currentX = PLANIMETER.x;
    const currentY = PLANIMETER.y;

    if (previousWheelX === null || previousWheelY === null) {
        previousWheelX = currentX;
        previousWheelY = currentY;
        return;
    }

    const distance = Math.hypot(
        currentX - previousWheelX,
        currentY - previousWheelY
    );

    const isMoving = distance > 0.15;

    if (isMoving && !wheelWasMoving && gameState === "playing") {
        gameMoves++;
    }

    wheelWasMoving = isMoving;

    previousWheelX = currentX;
    previousWheelY = currentY;

    if (gameState !== "playing") {
        wheelWasMoving = false;
    }
}

// Format elapsed time
function getElapsedGameTime() {
    if (!gameStartTime) {
        return "00:00";
    }

    const elapsed = gameState === "playing" || gameState === "paused"
        ? Math.floor((Date.now() - gameStartTime) / 1000)
        : 0;

    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;

    return (
        String(minutes).padStart(2, "0") +
        ":" +
        String(seconds).padStart(2, "0")
    );
}

// PART 26: Draw Live HUD
function drawLiveHUD() {
    const levelText = typeof currentLevel !== "undefined"
        ? currentLevel
        : 1;

    const scoreText = typeof gameScore !== "undefined"
        ? gameScore
        : 0;

    const movesText = typeof gameMoves !== "undefined"
        ? gameMoves
        : 0;

    const targetElement = document.getElementById("targetArea");
    const currentElement = document.getElementById("currentArea");

    const targetText = targetElement
        ? targetElement.textContent
        : "--";

    const currentText = currentElement
        ? currentElement.textContent
        : "0.00";

    const timeText = getElapsedGameTime();

    const panelX = 16;
    const panelY = 16;
    const panelWidth = 210;
    const panelHeight = 142;

    ctx.save();

    // HUD Panel
    ctx.fillStyle = "rgba(2, 15, 29, 0.88)";
    ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(
        panelX,
        panelY,
        panelWidth,
        panelHeight,
        10
    );

    ctx.fill();
    ctx.stroke();

    // HUD Heading
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#55f5d2";
    ctx.font = "bold 14px Arial";
    ctx.fillText("GAME STATUS", panelX + 14, panelY + 19);

    ctx.strokeStyle = "rgba(85, 245, 210, 0.25)";
    ctx.beginPath();
    ctx.moveTo(panelX + 12, panelY + 36);
    ctx.lineTo(panelX + panelWidth - 12, panelY + 36);
    ctx.stroke();

    const rows = [
        ["LEVEL", levelText],
        ["TARGET AREA", targetText],
        ["CURRENT AREA", currentText],
        ["SCORE", scoreText],
        ["MOVES", movesText],
        ["TIME", timeText]
    ];

    rows.forEach((row, index) => {
        const column = index < 3 ? 0 : 1;
        const rowIndex = index < 3 ? index : index - 3;

        const x = column === 0
            ? panelX + 14
            : panelX + 116;

        const y = panelY + 53 + rowIndex * 27;

        ctx.fillStyle = "#8aa9bb";
        ctx.font = "10px Arial";
        ctx.fillText(row[0], x, y - 6);

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 13px Arial";
        ctx.fillText(String(row[1]), x, y + 8);
    });

    ctx.restore();
}

// Main Render Loop
function renderGame(timestamp) {
    const deltaTime = lastFrameTime === 0
        ? 1 / 60
        : Math.min((timestamp - lastFrameTime) / 1000, 0.05);

    lastFrameTime = timestamp;
    animationFrame++;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawBackground();
    drawAqueductPillars();
    drawWaterReflections();
    drawCanal();
    drawBranchCanal();
    drawDecorations();

    drawNodes();
    drawWaterParticles(deltaTime);

    if (typeof updatePhysics === "function") {
        updatePhysics(deltaTime);
    }

    if (typeof updatePlanimeterMovement === "function") {
        updatePlanimeterMovement(deltaTime);
    }

    if (typeof updatePlanimeter === "function") {
        updatePlanimeter();
    }

    updateHUDMovementCount();

    if (typeof drawAngledBumpers === "function") {
        drawAngledBumpers(ctx);
    }

    if (typeof drawFloodgates === "function") {
        drawFloodgates(ctx);
    }

    if (typeof updateBoundaryArea === "function") {
        updateBoundaryArea();
    }

    if (typeof drawBoundaryArea === "function") {
        drawBoundaryArea(ctx);
    }

    if (typeof drawBoundaryTrace === "function") {
        drawBoundaryTrace(ctx);
    }

    if (typeof drawPlanimeterWheel === "function") {
        drawPlanimeterWheel(ctx);
    }

    if (typeof drawGrid === "function") {
        drawGrid(ctx);
    }

    // Draw live HUD
    drawLiveHUD();

    if (typeof drawGameStateOverlay === "function") {
        drawGameStateOverlay();
    }

    if (typeof drawLevelInstructions === "function") {
        drawLevelInstructions(ctx);
    }

    if (typeof drawLevel1WinScreen === "function") {
        drawLevel1WinScreen(ctx);
    }

    animationFrame = animationFrame % 100000;

    requestAnimationFrame(renderGame);
}

// Start Canvas Engine
renderGame(0);

console.log("Hydra Planimeter Part 26: Live HUD Ready!");
