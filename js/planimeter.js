
/* =========================================
   HYDRA PLANIMETER
   PART 07 - PLANIMETER WHEEL SYSTEM
========================================= */

const PLANIMETER = {
    x: 230,
    y: 270,
    radius: 19,
    rotation: 0,
    pulse: 0,
    speed: 3,
    minX: 30,
    maxX: 870,
    minY: 30,
    maxY: 520
};

// Update wheel animation
function updatePlanimeter() {
    PLANIMETER.rotation += 0.025;
    PLANIMETER.pulse += 0.04;

    if (PLANIMETER.rotation >= Math.PI * 2) {
        PLANIMETER.rotation -= Math.PI * 2;
    }
}

// Draw planimeter wheel
function drawPlanimeterWheel(ctx) {
    const x = PLANIMETER.x;
    const y = PLANIMETER.y;

    const pulse = Math.sin(PLANIMETER.pulse) * 3;

    ctx.save();

    // Outer glowing ring
    ctx.shadowColor = "#00fff0";
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(x, y, 29 + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#4cfff0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Main wheel
    ctx.beginPath();
    ctx.arc(x, y, PLANIMETER.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#123f54";
    ctx.fill();

    ctx.strokeStyle = "#b3fff5";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating marks
    for (let i = 0; i < 8; i++) {
        const angle =
            i * Math.PI / 4 + PLANIMETER.rotation;

        ctx.beginPath();

        ctx.moveTo(
            x + Math.cos(angle) * 9,
            y + Math.sin(angle) * 9
        );

        ctx.lineTo(
            x + Math.cos(angle) * 16,
            y + Math.sin(angle) * 16
        );

        ctx.strokeStyle = "#8cfff5";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Center
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#53f9e9";
    ctx.fill();

    // Label
    ctx.fillStyle = "#c7fff9";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PLANIMETER", x, y + 48);

    ctx.restore();
}

// Reset wheel
function resetPlanimeter() {
    PLANIMETER.x = 230;
    PLANIMETER.y = 270;
    PLANIMETER.rotation = 0;
    PLANIMETER.pulse = 0;
}

// Keep wheel inside canvas
function clampPlanimeterPosition() {
    PLANIMETER.x = Math.max(
        PLANIMETER.minX,
        Math.min(PLANIMETER.maxX, PLANIMETER.x)
    );

    PLANIMETER.y = Math.max(
        PLANIMETER.minY,
        Math.min(PLANIMETER.maxY, PLANIMETER.y)
    );
}

console.log("Hydra Planimeter Wheel System Ready!");
