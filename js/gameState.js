
/* =========================================
   HYDRA PLANIMETER
   PART 27 - WIN / LOSE SCREENS
========================================= */

let gameState = "menu";
let currentLevel = 1;
let gameScore = 0;
let gameMoves = 0;
let gameStartTime = 0;

let gameElapsedSeconds = 0;
let gameLastStartedAt = 0;

// Format timer
function formatGameTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return String(mins).padStart(2, "0") + ":" +
           String(secs).padStart(2, "0");
}

// Get elapsed game time
function getGameTime() {
    if (gameState === "playing" && gameLastStartedAt > 0) {
        return gameElapsedSeconds +
            (Date.now() - gameLastStartedAt) / 1000;
    }

    return gameElapsedSeconds;
}

// Create HUD
function createGameHUD() {
    if (document.getElementById("gameStatsPanel")) {
        return;
    }

    const canvas = document.getElementById("gameCanvas");

    if (!canvas || !canvas.parentElement) {
        return;
    }

    const panel = document.createElement("div");
    panel.id = "gameStatsPanel";

    panel.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        justify-content: space-around;
        align-items: center;
        gap: 12px;
        margin: 12px auto;
        padding: 12px;
        width: 95%;
        box-sizing: border-box;
        background: rgba(8, 28, 45, 0.95);
        border: 1px solid #35d9c2;
        border-radius: 10px;
        color: #ffffff;
        font-family: Arial, sans-serif;
        text-align: center;
    `;

    const stats = [
        ["hudLevel", "LEVEL", "1"],
        ["hudScore", "SCORE", "0"],
        ["hudMoves", "MOVES", "0"],
        ["hudTimer", "TIME", "00:00"],
        ["hudStatus", "STATUS", "MENU"]
    ];

    stats.forEach(function(stat) {
        const item = document.createElement("div");

        item.style.cssText = `
            min-width: 75px;
            padding: 5px;
        `;

        const label = document.createElement("div");
        label.textContent = stat[1];

        label.style.cssText = `
            color: #55f5d2;
            font-size: 11px;
            font-weight: bold;
            letter-spacing: 1px;
            margin-bottom: 5px;
        `;

        const value = document.createElement("div");
        value.id = stat[0];
        value.textContent = stat[2];

        value.style.cssText = `
            font-size: 18px;
            font-weight: bold;
        `;

        item.appendChild(label);
        item.appendChild(value);
        panel.appendChild(item);
    });

    canvas.insertAdjacentElement("afterend", panel);

    console.log("Hydra Planimeter: HUD Created!");
}

// Update HUD
function updateGameHUD() {
    const level = document.getElementById("hudLevel");
    const score = document.getElementById("hudScore");
    const moves = document.getElementById("hudMoves");
    const timer = document.getElementById("hudTimer");
    const status = document.getElementById("hudStatus");

    if (level) level.textContent = currentLevel;
    if (score) score.textContent = gameScore;
    if (moves) moves.textContent = gameMoves;

    if (timer) {
        timer.textContent = formatGameTime(getGameTime());
    }

    if (status) {
        status.textContent = gameState.toUpperCase();
    }
}

// Change Game State
function changeGameState(newState) {
    gameState = newState;
    updateGameInterface();
    updateGameHUD();
}

// Start Game
function startGame() {
    if (gameState === "menu" || gameState === "paused") {

        if (gameState === "menu") {
            currentLevel = 1;
            gameStartTime = Date.now();
            gameElapsedSeconds = 0;

            if (typeof initializeLevelMap === "function") {
                initializeLevelMap(currentLevel);
            }

            if (typeof startBoundaryTrace === "function") {
                startBoundaryTrace();
            }
        }

        gameLastStartedAt = Date.now();
        changeGameState("playing");
    }
}

// Pause Game
function pauseGame() {
    if (gameState === "playing") {
        gameElapsedSeconds +=
            (Date.now() - gameLastStartedAt) / 1000;

        gameLastStartedAt = 0;

        changeGameState("paused");
    }
}

// Start Level 2
function startLevelTwo() {
    if (gameState !== "won" || currentLevel !== 1) {
        return;
    }

    currentLevel = 2;
    gameMoves = 0;
    gameElapsedSeconds = 0;

    if (typeof resetPlanimeter === "function") {
        resetPlanimeter();
    }

    if (typeof resetGrid === "function") {
        resetGrid();
    }

    if (typeof clearBoundaryTrace === "function") {
        clearBoundaryTrace();
    }

    if (typeof resetAreaValidation === "function") {
        resetAreaValidation();
    }

    if (typeof resetFloodgates === "function") {
        resetFloodgates();
    }

    if (typeof initializeLevelMap === "function") {
        initializeLevelMap(2);
    }

    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }

    if (typeof startBoundaryTrace === "function") {
        startBoundaryTrace();
    }

    gameStartTime = Date.now();
    gameLastStartedAt = Date.now();

    changeGameState("playing");

    console.log("Hydra Planimeter: Level 2 Started!");
}

// Restart Game
function restartGame() {
    currentLevel = 1;
    gameScore = 0;
    gameMoves = 0;
    gameElapsedSeconds = 0;

    gameStartTime = Date.now();
    gameLastStartedAt = Date.now();

    if (typeof resetPlanimeter === "function") {
        resetPlanimeter();
    }

    if (typeof resetGrid === "function") {
        resetGrid();
    }

    if (typeof clearBoundaryTrace === "function") {
        clearBoundaryTrace();
    }

    if (typeof resetAreaValidation === "function") {
        resetAreaValidation();
    }

    if (typeof resetFloodgates === "function") {
        resetFloodgates();
    }

    if (typeof initializeLevelMap === "function") {
        initializeLevelMap(1);
    }

    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }

    changeGameState("playing");

    if (typeof startBoundaryTrace === "function") {
        startBoundaryTrace();
    }
}

// Update Game Interface
function updateGameInterface() {
    const startButton = document.getElementById("startButton");
    const restartButton = document.getElementById("restartButton");
    const message = document.getElementById("gameMessage");
    const levelDisplay = document.getElementById("levelDisplay");

    if (levelDisplay) {
        levelDisplay.textContent = currentLevel;
    }

    if (startButton) {
        startButton.textContent =
            gameState === "playing" ? "Playing..." :
            gameState === "paused" ? "Resume Game" :
            "Start Game";

        startButton.disabled = gameState === "playing";
    }

    if (restartButton) {
        restartButton.disabled = false;
    }

    if (message) {
        let messageText = "";

        if (gameState === "menu") {
            messageText = "Press Start Game to begin!";
        } else if (gameState === "playing") {
            messageText = currentLevel === 2
                ? "Level 2 - Floodgate Challenge!"
                : "Game in progress!";
        } else if (gameState === "paused") {
            messageText = "Game Paused";
        } else if (gameState === "won") {
            messageText = currentLevel === 1
                ? "Level 1 Complete! Press N for Level 2"
                : "Level 2 Completed!";
        } else if (gameState === "lost") {
            messageText = "Game Over! Press R to restart.";
        }

        message.textContent = messageText;
    }

    updateGameHUD();
}

// Draw Result Screen
function drawGameStateOverlay() {
    if (gameState === "playing") {
        return;
    }

    // Level 1 has its own special win screen
    if (
        gameState === "won" &&
        currentLevel === 1 &&
        typeof drawLevel1WinScreen === "function"
    ) {
        return;
    }

    ctx.save();

    ctx.fillStyle = "rgba(2, 10, 22, 0.88)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const centerX = WIDTH / 2;
    const centerY = HEIGHT / 2;

    const isWon = gameState === "won";
    const isLost = gameState === "lost";

    // Result panel
    const panelWidth = 460;
    const panelHeight = 300;
    const panelX = centerX - panelWidth / 2;
    const panelY = centerY - panelHeight / 2;

    ctx.fillStyle = "rgba(8, 28, 45, 0.98)";
    ctx.strokeStyle = isLost ? "#ff667a" : "#55f5d2";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.roundRect(
        panelX,
        panelY,
        panelWidth,
        panelHeight,
        18
    );

    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Title
    let title = "HYDRA PLANIMETER";
    let subtitle = "Press START GAME to begin";
    let titleColor = "#55f5d2";

    if (gameState === "paused") {
        title = "GAME PAUSED";
        subtitle = "Press P or Resume Game";
        titleColor = "#ffd166";
    }

    if (isWon) {
        title = "LEVEL 2 COMPLETED!";
        subtitle = "Excellent work! You cleared the challenge.";
        titleColor = "#55f5d2";
    }

    if (isLost) {
        title = "GAME OVER";
        subtitle = "The challenge has ended.";
        titleColor = "#ff667a";
    }

    ctx.fillStyle = titleColor;
    ctx.font = "bold 30px Arial";
    ctx.fillText(title, centerX, panelY + 48);

    ctx.fillStyle = "#b8d5e5";
    ctx.font = "15px Arial";
    ctx.fillText(subtitle, centerX, panelY + 88);

    if (isWon || isLost) {
        ctx.strokeStyle = "rgba(85, 245, 210, 0.25)";
        ctx.beginPath();
        ctx.moveTo(panelX + 35, panelY + 115);
        ctx.lineTo(panelX + panelWidth - 35, panelY + 115);
        ctx.stroke();

        const resultRows = [
            ["LEVEL", currentLevel],
            ["FINAL SCORE", gameScore],
            ["TOTAL MOVES", gameMoves],
            ["TIME", formatGameTime(getGameTime())]
        ];

        resultRows.forEach((item, index) => {
            const y = panelY + 145 + index * 29;

            ctx.textAlign = "left";
            ctx.fillStyle = "#8aa9bb";
            ctx.font = "13px Arial";
            ctx.fillText(item[0], panelX + 65, y);

            ctx.textAlign = "right";
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 15px Arial";
            ctx.fillText(String(item[1]), panelX + panelWidth - 65, y);
        });

        ctx.textAlign = "center";
        ctx.fillStyle = "#55f5d2";
        ctx.font = "bold 14px Arial";

        const actionText = isWon
            ? "Press R to play again"
            : "Press R to restart";

        ctx.fillText(
            actionText,
            centerX,
            panelY + panelHeight - 20
        );
    }

    if (gameState === "paused") {
        ctx.fillStyle = "#ffffff";
        ctx.font = "16px Arial";
        ctx.fillText(
            "Press P to resume your game",
            centerX,
            panelY + 165
        );
    }

    ctx.restore();
}

// Button and Keyboard Events
document.addEventListener("DOMContentLoaded", function() {
    const startButton = document.getElementById("startButton");
    const restartButton = document.getElementById("restartButton");
    const canvas = document.getElementById("gameCanvas");

    createGameHUD();

    if (startButton) {
        startButton.addEventListener("click", startGame);
    }

    if (restartButton) {
        restartButton.addEventListener("click", restartGame);
    }

    document.addEventListener("keydown", function(event) {
        const key = event.key.toLowerCase();

        if (
            gameState === "playing" &&
            ["arrowup", "arrowdown", "arrowleft", "arrowright",
             "w", "a", "s", "d"].includes(key) &&
            !event.repeat
        ) {
            gameMoves++;
            updateGameHUD();
        }

        if (key === "p") {
            if (gameState === "playing") {
                pauseGame();
            } else if (gameState === "paused") {
                startGame();
            }
        }

        if (event.key === "Enter" && gameState === "menu") {
            startGame();
        }

        if (event.key === "Escape" && gameState === "playing") {
            pauseGame();
        }

        if (key === "n" && gameState === "won" && currentLevel === 1) {
            startLevelTwo();
        }

        if (key === "r" && gameState !== "playing") {
            restartGame();
        }
    });

    if (canvas) {
        canvas.addEventListener("pointerdown", function() {
            if (gameState === "playing") {
                gameMoves++;
                updateGameHUD();
            }
        });
    }

    setInterval(updateGameHUD, 250);

    updateGameInterface();
});

// Complete Level
window.completeCurrentLevel = function() {
    if (gameState !== "playing") {
        return;
    }

    if (gameLastStartedAt > 0) {
        gameElapsedSeconds +=
            (Date.now() - gameLastStartedAt) / 1000;

        gameLastStartedAt = 0;
    }

    if (currentLevel === 1) {
        gameScore += 100;
    } else {
        gameScore += 200;
    }

    changeGameState("won");

    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }

    console.log("Hydra Planimeter: Level Completed!");
};

// Fail Level
window.failCurrentLevel = function() {
    if (gameState !== "playing") {
        return;
    }

    if (gameLastStartedAt > 0) {
        gameElapsedSeconds +=
            (Date.now() - gameLastStartedAt) / 1000;

        gameLastStartedAt = 0;
    }

    changeGameState("lost");

    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }

    console.log("Hydra Planimeter: Game Over!");
};

console.log("Hydra Planimeter Part 27: Win / Lose Screens Ready!");
