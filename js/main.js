
/* =========================================
   HYDRA PLANIMETER
   PART 06 - AQUEDUCT BACKGROUND ENGINE
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;

let animationFrame = 0;

// Water particles
const particles = Array.from({ length: 65 }, () => ({
    x: Math.random() * WIDTH,
    y: Math.random() * HEIGHT,
    speed: 0.25 + Math.random() * 0.8,
    size: 1 + Math.random() * 2.5,
    alpha: 0.2 + Math.random() * 0.6
}));

// Background
function drawBackground() {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);

    gradient.addColorStop(0, "#061b30");
    gradient.addColorStop(0.5, "#0a354b");
    gradient.addColorStop(1, "#071c32");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(
        450, 260, 20,
        450, 260, 480
    );

    glow.addColorStop(0, "rgba(23,184,188,0.13)");
    glow.addColorStop(1, "rgba(2,15,30,0)");

    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

// Aqueduct stone pillars
function drawAqueductPillars() {
    const pillars = [
        { x: 80, y: 65, width: 45, height: 95 },
        { x: 280, y: 65, width: 45, height: 95 },
        { x: 540, y: 65, width: 45, height: 95 },
        { x: 790, y: 65, width: 45, height: 95 },
        { x: 80, y: 405, width: 45, height: 100 },
        { x: 280, y: 405, width: 45, height: 100 },
        { x: 540, y: 405, width: 45, height: 100 },
        { x: 790, y: 405, width: 45, height: 100 }
    ];

    pillars.forEach(pillar => {
        ctx.save();

        const stone = ctx.createLinearGradient(
            pillar.x, pillar.y,
            pillar.x + pillar.width, pillar.y
        );

        stone.addColorStop(0, "#294b59");
        stone.addColorStop(0.5, "#52717a");
        stone.addColorStop(1, "#203c4a");

        ctx.fillStyle = stone;
        ctx.fillRect(
            pillar.x,
            pillar.y,
            pillar.width,
            pillar.height
        );

        ctx.strokeStyle = "rgba(160,220,220,0.3)";
        ctx.lineWidth = 2;
        ctx.strokeRect(
            pillar.x,
            pillar.y,
            pillar.width,
            pillar.height
        );

        ctx.restore();
    });
}

// Main canal
function drawCanal() {
    ctx.save();

    ctx.beginPath();
    ctx.moveTo(-20, 180);

    ctx.bezierCurveTo(160, 180, 160, 340, 330, 310);
    ctx.bezierCurveTo(470, 285, 450, 100, 620, 145);
    ctx.bezierCurveTo(760, 175, 750, 360, 930, 365);

    ctx.lineWidth = 92;
    ctx.strokeStyle = "#142d3b";
    ctx.shadowColor = "#00e5df";
    ctx.shadowBlur = 25;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.lineWidth = 76;

    const water = ctx.createLinearGradient(0, 120, 0, 400);

    water.addColorStop(0, "#07516a");
    water.addColorStop(0.5, "#087b89");
    water.addColorStop(1, "#063c5a");

    ctx.strokeStyle = water;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-20, 180);

    ctx.bezierCurveTo(160, 180, 160, 340, 330, 310);
    ctx.bezierCurveTo(470, 285, 450, 100, 620, 145);
    ctx.bezierCurveTo(760, 175, 750, 360, 930, 365);

    ctx.strokeStyle = "rgba(76,238,222,0.45)";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 16]);
    ctx.stroke();

    ctx.restore();

    drawBranchCanal();
}

function drawBranchCanal() {
    ctx.save();

    ctx.beginPath();
    ctx.moveTo(330, 310);
    ctx.bezierCurveTo(340, 400, 460, 420, 510, 560);

    ctx.lineWidth = 48;
    ctx.strokeStyle = "#173b4b";
    ctx.stroke();

    ctx.lineWidth = 36;
    ctx.strokeStyle = "#087084";
    ctx.stroke();

    ctx.restore();
}

// Water reflections
function drawWaterReflections() {
    ctx.save();

    for (let i = 0; i < 14; i++) {
        const x = (i * 73 + animationFrame * 0.4) % WIDTH;
        const y = 150 + Math.sin(i * 1.7) * 120;

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + 18, y + 2);

        ctx.strokeStyle = "rgba(135,255,240,0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.restore();
}

// Canal nodes
function drawNode(x, y, label) {
    ctx.save();

    ctx.shadowColor = "#45fff0";
    ctx.shadowBlur = 22;

    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#0d5367";
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#65fff0";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#c1fff8";
    ctx.fill();

    ctx.fillStyle = "#b5fff6";
    ctx.font = "bold 11px Arial";
    ctx.textAlign = "left";
    ctx.fillText(label, x + 23, y + 4);

    ctx.restore();
}

// Planimeter wheel
function drawPlanimeter() {
    const x = 230;
    const y = 270;

    const pulse = Math.sin(animationFrame * 0.04) * 3;

    ctx.save();

    ctx.shadowColor = "#00fff0";
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(x, y, 29 + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#4cfff0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fillStyle = "#123f54";
    ctx.fill();

    ctx.strokeStyle = "#b3fff5";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#53f9e9";
    ctx.fill();

    for (let i = 0; i < 8; i++) {
        const angle = i * Math.PI / 4 + animationFrame * 0.01;

        ctx.beginPath();
        ctx.moveTo(
            x + Math.cos(angle) * 21,
            y + Math.sin(angle) * 21
        );

        ctx.lineTo(
            x + Math.cos(angle) * 27,
            y + Math.sin(angle) * 27
        );

        ctx.strokeStyle = "#8cfff5";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.fillStyle = "#c7fff9";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "left";
    ctx.fillText("PLANIMETER", x - 38, y + 48);

    ctx.restore();
}

// Bumpers
function drawBumpers() {
    const bumpers = [
        [480, 230, 535, 190],
        [670, 290, 720, 250],
        [390, 410, 445, 375]
    ];

    bumpers.forEach(([x1, y1, x2, y2]) => {
        ctx.save();

        ctx.shadowColor = "#ffbd65";
        ctx.shadowBlur = 14;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);

        ctx.strokeStyle = "#f4b65e";
        ctx.lineWidth = 9;
        ctx.lineCap = "round";
        ctx.stroke();

        ctx.restore();
    });
}

// Particles
function drawParticles() {
    particles.forEach(p => {
        p.x += p.speed;

        if (p.x > WIDTH) {
            p.x = 0;
            p.y = Math.random() * HEIGHT;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(116,255,240,${p.alpha})`;
        ctx.fill();
    });
}

// Decorations
function drawDecorations() {
    ctx.save();

    ctx.fillStyle = "#9ffcf0";
    ctx.font = "bold 13px Arial";
    ctx.textAlign = "left";
    ctx.fillText("DELTA AQUEDUCT // SECTOR 01", 25, 32);

    ctx.fillStyle = "rgba(153,239,231,0.7)";
    ctx.font = "11px Arial";
    ctx.fillText("HYDRA SYSTEM ONLINE", 730, 520);

    ctx.restore();
}

// Main rendering engine
function renderGame() {
    animationFrame++;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    drawBackground();
    drawAqueductPillars();
    drawCanal();
    drawWaterReflections();

    // Grid system
    drawGridSystem();
    drawGridCoordinates();

    drawNode(330, 310, "NODE A");
    drawNode(620, 145, "NODE B");
    drawNode(510, 420, "NODE C");

    drawBumpers();
    drawPlanimeter();
    drawParticles();
    drawDecorations();

    drawGameStateOverlay();

    requestAnimationFrame(renderGame);
}

// Initialize
function initializeGame() {
    if (!canvas || !ctx) {
        console.error("Canvas initialization failed!");
        return;
    }

    renderGame();

    console.log("Hydra Planimeter Canvas Initialized!");
    console.log("Part 06 Aqueduct Background Ready!");
}

initializeGame();
