
/* =========================================
   HYDRA PLANIMETER
   PART 19 - LEVEL 1 INSTRUCTIONS
========================================= */

const LEVEL_INSTRUCTIONS = {
    visible: true,

    title: "LEVEL 1 - DELTA AQUEDUCT",

    objective: "Create a boundary to reach Target Area 10",

    controls: [
        "W / A / S / D  - Move Wheel",
        "Arrow Keys       - Move Wheel",
        "Mouse Drag       - Move Wheel",
        "P                     - Pause / Resume",
        "H                     - Show / Hide Help",
        "R                     - Restart Game"
    ]
};

// Toggle instruction panel
function toggleLevelInstructions() {
    LEVEL_INSTRUCTIONS.visible =
        !LEVEL_INSTRUCTIONS.visible;
}

// Draw instruction panel
function drawLevelInstructions(ctx) {
    if (!LEVEL_INSTRUCTIONS.visible) return;

    if (typeof gameState !== "undefined" &&
        gameState !== "playing") return;

    const canvasWidth = ctx.canvas.width;

    const panelX = canvasWidth - 285;
    const panelY = 20;
    const panelWidth = 265;
    const panelHeight = 220;

    ctx.save();

    // Panel background
    ctx.fillStyle = "rgba(3, 15, 30, 0.88)";
    ctx.strokeStyle = "#18e0c2";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(
        panelX,
        panelY,
        panelWidth,
        panelHeight,
        12
    );

    ctx.fill();
    ctx.stroke();

    // Title
    ctx.fillStyle = "#55f5d2";
    ctx.font = "bold 16px Arial";
    ctx.textAlign = "left";

    ctx.fillText(
        LEVEL_INSTRUCTIONS.title,
        panelX + 15,
        panelY + 27
    );

    // Objective
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";

    ctx.fillText(
        "OBJECTIVE:",
        panelX + 15,
        panelY + 55
    );

    ctx.fillStyle = "#ffe66d";

    ctx.fillText(
        "Reach Target Area 10",
        panelX + 15,
        panelY + 73
    );

    // Controls heading
    ctx.fillStyle = "#55f5d2";
    ctx.font = "bold 13px Arial";

    ctx.fillText(
        "CONTROLS",
        panelX + 15,
        panelY + 103
    );

    // Control list
    ctx.fillStyle = "#ffffff";
    ctx.font = "12px Arial";

    LEVEL_INSTRUCTIONS.controls.forEach(
        (control, index) => {
            ctx.fillText(
                control,
                panelX + 15,
                panelY + 125 + index * 16
            );
        }
    );

    ctx.restore();
}

// Keyboard shortcut
document.addEventListener("keydown", function(event) {
    if (
        event.key.toLowerCase() === "h" &&
        !event.repeat
    ) {
        toggleLevelInstructions();
    }
});

console.log("Hydra Planimeter Part 19: Level Instructions Ready!");
