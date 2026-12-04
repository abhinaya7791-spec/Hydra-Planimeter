
/* =========================================
   HYDRA PLANIMETER
   PART 13 - MAIN CANVAS ENGINE
========================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas ? canvas.getContext("2d") : null;

if (!canvas || !ctx) {
    console.error("Hydra Planimeter: Canvas not found!");
} else {

    window.WIDTH = canvas.width;
    window.HEIGHT = canvas.height;

    let animationFrame = 0;
    let lastFrameTime = 0;

    // Water particles
    const particles = Array.from({ length: 65 }, () => ({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        speed: 0.25 + Math.random() * 0.8,
        size: 1 + Math.random() * 2.5,
        alpha: 0.2 + Math.random() * 0.6
    }));

    /* =====================================
       BACKGROUND
    ===================================== */

    function drawBackground() {
        const gradient = ctx.createLinearGradient(
            0, 0, WIDTH, HEIGHT
        );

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

    /* =====================================
       AQUEDUCT PILLARS
    ===================================== */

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

        pillars.forEach(p => {
            const stone = ctx.createLinearGradient(
                p.x, p.y,
                p.x + p.width, p.y
            );

            stone.addColorStop(0, "#294b59");
            stone.addColorStop(0.5, "#52717a");
            stone.addColorStop(1, "#203c4a");

            ctx.fillStyle = stone;
            ctx.fillRect(p.x, p.y, p.width, p.height);

            ctx.strokeStyle = "rgba(160,220,220,0.3)";
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, p.y, p.width, p.height);
        });
    }

    /* =====================================
       MAIN CANAL
    ===================================== */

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

    /* =====================================
       BRANCH CANAL
    ===================================== */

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

    /* =====================================
       WATER REFLECTIONS
    ===================================== */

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

    /* =====================================
       CANAL NODES
    ===================================== */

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

    /* =====================================
       WATER PARTICLES
    ===================================== */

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

    /* =====================================
       DECORATIONS
    ===================================== */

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

    /* =====================================
       MAIN RENDERING ENGINE
    ===================================== */

    function renderGame(timestamp) {

        // Frame timing
        const deltaTime = lastFrameTime === 0
            ? 1 / 60
            : Math.min((timestamp - lastFrameTime) / 1000, 0.05);

        lastFrameTime = timestamp;

        animationFrame++;

        // Physics and wheel updates
        updatePhysics(deltaTime);
        updatePlanimeter(deltaTime);
        updatePlanimeterMovement(deltaTime);

        // Clear canvas
        ctx.clearRect(0, 0, WIDTH, HEIGHT);

        // Background
        drawBackground();
        drawAqueductPillars();
        drawCanal();
        drawWaterReflections();

        // Grid
        drawGridSystem();
        drawGridCoordinates();

        // Nodes
        drawNode(330, 310, "NODE A");
        drawNode(620, 145, "NODE B");
        drawNode(510, 420, "NODE C");

        // Part 13 angled bumpers
        drawAngledBumpers(ctx);

        // Planimeter wheel
        updateBoundaryArea();
        drawBoundaryArea(ctx);
        drawBoundaryTrace(ctx);
        drawPlanimeterWheel(ctx);

        // Water effects
        drawParticles();
        drawDecorations();

        // Game state overlay
        drawGameStateOverlay();

        requestAnimationFrame(renderGame);
    }

    /* =====================================
       INITIALIZE GAME
    ===================================== */

    function initializeGame() {

        if (typeof updatePhysics !== "function" ||
            typeof updatePlanimeter !== "function" ||
            typeof updatePlanimeterMovement !== "function" ||
            typeof drawGridSystem !== "function" ||
            typeof drawGridCoordinates !== "function" ||
            typeof drawAngledBumpers !== "function" ||
            typeof drawPlanimeterWheel !== "function" ||
            typeof drawGameStateOverlay !== "function") {

            console.error(
                "Hydra Planimeter: Required game functions are missing. Check script order."
            );

            return;
        }

        requestAnimationFrame(renderGame);

        console.log("Hydra Planimeter Canvas Initialized!");
        console.log("Part 13 Angled Bumpers Connected!");
    }

    initializeGame();
}
