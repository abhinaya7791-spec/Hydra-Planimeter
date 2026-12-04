
/* =========================================
   HYDRA PLANIMETER
   PART 18 - GAME STATE MANAGEMENT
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
            gameStartTime = Date.now();

            // Initialize Level 1 map
            if (typeof initializeLevelMap === "function") {
                initializeLevelMap(currentLevel);
            }

            // Start boundary tracing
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

    // Clear previous boundary trace
    if (typeof clearBoundaryTrace === "function") {
        clearBoundaryTrace();
    }

    // Reset area validation
    if (typeof resetAreaValidation === "function") {
        resetAreaValidation();
    }

    // Reinitialize Level 1 map
    if (typeof initializeLevelMap === "function") {
        initializeLevelMap(currentLevel);
    }

    // Reset current area display
    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }

    changeGameState("playing");

    // Start a fresh boundary trace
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
        const messages = {
            menu: "Press Start Game to begin!",
            playing: "Game in progress!",
            paused: "Game Paused",
            won: "Level Completed!",
            lost: "Game Over!"
        };

        message.textContent = messages[gameState] || "";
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
        title = "LEVEL COMPLETED!";
        subtitle = "Press Restart to play again";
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
        if (event.key.toLowerCase() === "p") {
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

console.log("Hydra Planimeter Part 18: Game State Ready!");
