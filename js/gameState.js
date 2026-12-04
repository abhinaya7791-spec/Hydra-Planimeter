
/* =========================================
   HYDRA PLANIMETER
   PART 25 - LEVEL 2 REPOSITIONING
========================================= */

let gameState = "menu";
let currentLevel = 1;
let gameScore = 0;
let gameMoves = 0;
let gameStartTime = 0;

function changeGameState(newState) {
    gameState = newState;
    updateGameInterface();
}

// Start Game
function startGame() {
    if (gameState === "menu" || gameState === "paused") {

        if (gameState === "menu") {
            currentLevel = 1;
            gameStartTime = Date.now();

            if (typeof initializeLevelMap === "function") {
                initializeLevelMap(currentLevel);
            }

            if (typeof startBoundaryTrace === "function") {
                startBoundaryTrace();
            }
        }

        changeGameState("playing");
    }
}

// Pause Game
function pauseGame() {
    if (gameState === "playing") {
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

    // Reset wheel and movement
    if (typeof resetPlanimeter === "function") {
        resetPlanimeter();
    }

    // Reset grid
    if (typeof resetGrid === "function") {
        resetGrid();
    }

    // Clear old boundary
    if (typeof clearBoundaryTrace === "function") {
        clearBoundaryTrace();
    }

    // Reset area validation
    if (typeof resetAreaValidation === "function") {
        resetAreaValidation();
    }

    // Reset floodgates
    if (typeof resetFloodgates === "function") {
        resetFloodgates();
    }

    // Load Level 2 map and starting position
    if (typeof initializeLevelMap === "function") {
        initializeLevelMap(2);
    }

    // Reset displayed area
    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }

    // Start a fresh boundary trace
    if (typeof startBoundaryTrace === "function") {
        startBoundaryTrace();
    }

    gameStartTime = Date.now();

    changeGameState("playing");

    console.log("Hydra Planimeter: Level 2 Started!");
}

// Restart Game
function restartGame() {
    currentLevel = 1;
    gameScore = 0;
    gameMoves = 0;
    gameStartTime = Date.now();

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

    if (startButton) {
        startButton.addEventListener("click", startGame);
    }

    if (restartButton) {
        restartButton.addEventListener("click", restartGame);
    }

    document.addEventListener("keydown", function(event) {
        const key = event.key.toLowerCase();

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

    updateGameInterface();
});

// Complete Level
window.completeCurrentLevel = function() {
    changeGameState("won");

    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }
};

// Fail Level
window.failCurrentLevel = function() {
    changeGameState("lost");

    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }
};

console.log("Hydra Planimeter Part 25: Level 2 Repositioning Ready!");
