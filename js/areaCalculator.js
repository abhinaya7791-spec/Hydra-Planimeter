
/* =========================================
   HYDRA PLANIMETER
   PART 16 - AREA CALCULATION SYSTEM
========================================= */

// Calculate polygon area using Shoelace Formula
function calculateBoundaryArea() {
    if (
        typeof BOUNDARY_TRACE === "undefined" ||
        BOUNDARY_TRACE.points.length < 3
    ) {
        return 0;
    }

    const points = BOUNDARY_TRACE.points;
    let total = 0;

    for (let i = 0; i < points.length; i++) {
        const current = points[i];
        const next = points[(i + 1) % points.length];

        total +=
            current.x * next.y -
            next.x * current.y;
    }

    const pixelArea = Math.abs(total) / 2;

    const cellSize =
        typeof GRID !== "undefined" && GRID.size
            ? GRID.size
            : 40;

    const cellArea = cellSize * cellSize;

    return pixelArea / cellArea;
}

// Update Current Area HUD
function updateBoundaryArea() {
    const area = calculateBoundaryArea();

    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = area.toFixed(2);
    }

    return area;
}

// Draw calculated area
function drawBoundaryArea(ctx) {
    if (
        typeof BOUNDARY_TRACE === "undefined" ||
        BOUNDARY_TRACE.points.length < 3
    ) {
        return;
    }

    const points = BOUNDARY_TRACE.points;

    ctx.save();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }

    // Close polygon automatically
    ctx.closePath();

    ctx.fillStyle = "rgba(24, 224, 194, 0.16)";
    ctx.fill();

    ctx.strokeStyle = "rgba(24, 224, 194, 0.8)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
}

function resetBoundaryArea() {
    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }
}

console.log("Hydra Planimeter Part 16: Area Calculator Ready!");
