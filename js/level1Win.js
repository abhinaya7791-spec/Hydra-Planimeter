
/* =========================================
   HYDRA PLANIMETER
   PART 20 - LEVEL 1 WIN SCREEN
========================================= */

let winAnimationFrame = 0;

function drawLevel1WinScreen(ctx) {
    if (typeof gameState === "undefined" ||
        gameState !== "won" ||
        currentLevel !== 1) {
        return;
    }

    const canvas = ctx.canvas;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.save();

    // Dark background overlay
    ctx.fillStyle = "rgba(0, 8, 18, 0.82)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Animated celebration particles
    for (let i = 0; i < 35; i++) {
        const x = (i * 83 + winAnimationFrame * 1.5) % canvas.width;
        const y = (i * 47 + winAnimationFrame * 2) % canvas.height;

        ctx.fillStyle = i % 2 === 0 ? "#00e5ff" : "#ffd54f";
        ctx.globalAlpha = 0.7;

        ctx.beginPath();
        ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.globalAlpha = 1;

    // Main panel
    const panelWidth = 440;
    const panelHeight = 270;
    const panelX = centerX - panelWidth / 2;
    const panelY = centerY - panelHeight / 2;

    ctx.fillStyle = "#09283b";
    ctx.strokeStyle = "#00e5ff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.rect(panelX, panelY, panelWidth, panelHeight);
    ctx.fill();
    ctx.stroke();

    // Heading
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffd54f";
    ctx.font = "bold 34px Arial";
    ctx.fillText("LEVEL COMPLETE!", centerX, panelY + 65);

    // Subtitle
    ctx.fillStyle = "#ffffff";
    ctx.font = "18px Arial";
    ctx.fillText("DELTA AQUEDUCT CLEARED", centerX, panelY + 105);

    // Score and moves
    const score = typeof gameScore !== "undefined" ? gameScore : 0;
    const moves = typeof gameMoves !== "undefined" ? gameMoves : 0;

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 20px Arial";
    ctx.fillText("Score: " + score, centerX, panelY + 155);
    ctx.fillText("Moves: " + moves, centerX, panelY + 190);

    // Footer
    ctx.fillStyle = "#b8dce8";
    ctx.font = "14px Arial";
    ctx.fillText("Press R to restart the game", centerX, panelY + 235);

    ctx.restore();

    winAnimationFrame++;
}

// Add win screen after the normal game-state overlay
const previousGameStateOverlay = window.drawGameStateOverlay;

if (typeof previousGameStateOverlay === "function") {
    window.drawGameStateOverlay = function () {
        previousGameStateOverlay();

        const canvas = document.getElementById("gameCanvas");
        const context = canvas ? canvas.getContext("2d") : null;

        if (context) {
            drawLevel1WinScreen(context);
        }
    };
}

console.log("Hydra Planimeter Part 20: Level 1 Win Screen Ready!");
