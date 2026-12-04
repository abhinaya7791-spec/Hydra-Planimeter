
/* =========================================
   HYDRA PLANIMETER
   PART 15 - GAME STATE MANAGEMENT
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

function startGame() {
    if (gameState === "menu" || gameState === "paused") {

        if (gameState === "menu") {
            gameStartTime = Date.now();
        }

        // Start boundary tracing
        if (typeof startBoundaryTrace === "function") {
            startBoundaryTrace();
        }

        changeGameState("playing");
    }
}

function pauseGame() {
    if (gameState === "playing") {
        changeGameState("paused");
    }
}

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
    
    if (typeof resetAreaValidation === "function") {
    resetAreaValidation();
    } 
    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0";
    }

    changeGameState("playing");

    // Start a fresh trace
    if (typeof startBoundaryTrace === "function") {
        startBoundaryTrace();
    }
}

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

window.completeCurrentLevel = function() {
    changeGameState("won");
    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }
};

window.failCurrentLevel = function() {
    changeGameState("lost");
    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }
};

console.log("Hydra Planimeter Game State Ready!");
