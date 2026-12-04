
/* =========================================
   HYDRA PLANIMETER
   PART 28 - RESTART AND NAVIGATION SYSTEM
========================================= */

// Return to Main Menu
function returnToMenu() {

    // Stop current game
    if (typeof stopBoundaryTrace === "function") {
        stopBoundaryTrace();
    }

    // Reset game values
    currentLevel = 1;
    gameScore = 0;
    gameMoves = 0;
    gameElapsedSeconds = 0;
    gameStartTime = 0;
    gameLastStartedAt = 0;

    // Reset planimeter
    if (typeof resetPlanimeter === "function") {
        resetPlanimeter();
    }

    // Reset grid
    if (typeof resetGrid === "function") {
        resetGrid();
    }

    // Reset boundary
    if (typeof clearBoundaryTrace === "function") {
        clearBoundaryTrace();
    }

    if (typeof resetBoundaryArea === "function") {
        resetBoundaryArea();
    }

    // Reset validation
    if (typeof resetAreaValidation === "function") {
        resetAreaValidation();
    }

    // Reset floodgates
    if (typeof resetFloodgates === "function") {
        resetFloodgates();
    }

    // Load Level 1 map
    if (typeof initializeLevelMap === "function") {
        initializeLevelMap(1);
    }

    // Reset HUD
    const currentAreaElement =
        document.getElementById("currentArea");

    if (currentAreaElement) {
        currentAreaElement.textContent = "0";
    }

    // Change game state
    if (typeof changeGameState === "function") {
        changeGameState("menu");
    } else {
        gameState = "menu";
    }

    if (typeof updateGameHUD === "function") {
        updateGameHUD();
    }

    console.log("Returned to Main Menu!");
}


// Restart Current Game
function restartCurrentGame() {

    if (typeof restartGame === "function") {
        restartGame();
    }

    console.log("Game Restarted!");
}


// Navigation Keyboard Controls
function initializeNavigationControls() {

    document.addEventListener("keydown", function(event) {

        const key = event.key.toLowerCase();

        // M = Main Menu
        if (key === "m") {

            event.preventDefault();
            returnToMenu();
        }

        // R = Restart
        if (key === "r") {

            if (gameState !== "playing") {
                event.preventDefault();
                restartCurrentGame();
            }
        }

    });

    // Optional Main Menu button support
    const menuButton =
        document.getElementById("menuButton");

    if (menuButton) {
        menuButton.addEventListener("click", returnToMenu);
    }

    // Optional Restart button support
    const restartButton =
        document.getElementById("restartButton");

    if (restartButton) {
        restartButton.addEventListener(
            "click",
            restartCurrentGame
        );
    }

    console.log("Navigation Controls Ready!");
}


// Initialize navigation
document.addEventListener(
    "DOMContentLoaded",
    initializeNavigationControls
);
