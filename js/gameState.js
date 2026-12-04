
/* =========================================
   HYDRA PLANIMETER
   PART 26 - GAME HUD ENHANCEMENT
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

    if (level) {
        level.textContent = currentLevel;
    }

    if (score) {
        score.textContent = gameScore;
    }

    if (moves) {
        moves.textContent = gameMoves;
    }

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
            messageText = "Game Over!";
        }

        message.textContent = messageText;
    }

    updateGameHUD();
}

// Draw Game Overlay
function drawGameStateOverlay() {
    if (gameState === "playing") return;

    ctx.save();

    ctx.fillStyle = "rgba(3, 12, 25, 0.72)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    let title = "HYDRA PLANIMETER";
    let subtitle = "Press START GAME to begin";

    if (gameState === "paused") {
        title = "GAME PAUSED";
        subtitle = "Press P or Resume Game";
    } else if (gameState === "won") {
        title = currentLevel === 1
            ? "LEVEL 1 COMPLETED!"
            : "LEVEL 2 COMPLETED!";

        subtitle = currentLevel === 1
            ? "Press N to enter Level 2"
            : "Press R to play again";
    } else if (gameState === "lost") {
        title = "GAME OVER";
        subtitle = "Press Restart to try again";
    }

    ctx.fillStyle = "#55f5d2";
    ctx.font = "bold 36px Arial";
    ctx.fillText(title, WIDTH / 2, HEIGHT / 2 - 25);

    ctx.fillStyle = "#ffffff";
    ctx.font = "17px Arial";
    ctx.fillText(subtitle, WIDTH / 2, HEIGHT / 2 + 25);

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

    // Refresh HUD timer
    setInterval(updateGameHUD, 250);

    updateGameInterface();
});

// Complete Level
window.completeCurrentLevel = function() {
    if (gameState === "playing" && gameLastStartedAt > 0) {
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
};

// Fail Level
window.failCurrentLevel = function() {
    if (gameState === "playing" && gameLastStartedAt > 0) {
        gameElapsedSeconds +=
            (Date.now() - gameLastStartedAt) / 1000;

        gameLastStartedAt = 0;
    }

    changeGameState("lost");

    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }
};

console.log("Hydra Planimeter Part 26: Game HUD Ready!");
