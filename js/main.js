
/* =========================================
   HYDRA PLANIMETER
   PART 19 - MAIN CANVAS ENGINE
   Level Instructions Integration
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

window.WIDTH = canvas.width;
window.HEIGHT = canvas.height;

let animationFrame = 0;
let lastFrameTime = 0;

// Water particles
const particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 0.6 + 0.2,
    alpha: Math.random() * 0.5 + 0.2
}));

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

function drawNodes() {
    const nodes = [
        { x: 374, y: 398 },
        { x: 638, y: 248 },
        { x: 538, y: 498 }
    ];

    nodes.forEach((node, index) => {
        ctx.save();

        ctx.beginPath();
        ctx.arc(node.x, node.y, 9, 0, Math.PI * 2);
        ctx.fillStyle = "#00e5ff";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 15;
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.fillStyle = "#ffffff";
        ctx.font = "12px Arial";
        ctx.fillText(String.fromCharCode(65 + index), node.x + 14, node.y - 12);

        ctx.restore();
    });
}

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

        ctx.fillStyle = `rgba(80, 220, 255, ${particle.alpha})`;
        ctx.fill();
    });

    ctx.restore();
}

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

    if (typeof drawAngledBumpers === "function") {
        drawAngledBumpers(ctx);
    }

    if (typeof drawBoundaryArea === "function") {
        updateBoundaryArea();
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

    if (typeof drawGameStateOverlay === "function") {
        drawGameStateOverlay();
    }

    // PART 19: Level instructions panel
    if (typeof drawLevelInstructions === "function") {
        drawLevelInstructions(ctx);
    }

    animationFrame++;
    animationFrame %= 100000;

    animationFrame = requestAnimationFrame(renderGame);
}

// Start canvas engine
renderGame(0);

console.log("Hydra Planimeter Part 19: Main Canvas Ready!");
