
/* =========================================
   HYDRA PLANIMETER
   PART 17 - TARGET AREA VALIDATION
========================================= */

const AREA_VALIDATION = {
    tolerance: 0.5,
    completed: false
};

// Read target area from HUD
function getTargetArea() {
    const targetElement = document.getElementById("targetArea");

    if (!targetElement) {
        console.error("Target Area element not found!");
        return 0;
    }

    const target = parseFloat(targetElement.textContent);

    return Number.isFinite(target) ? target : 0;
}

// Validate calculated area
function validateTargetArea() {
    if (gameState !== "playing") return false;

    if (AREA_VALIDATION.completed) return true;

    if (typeof BOUNDARY_TRACE === "undefined" ||
        BOUNDARY_TRACE.points.length < 3) {
        showValidationMessage("Trace a larger boundary first!");
        return false;
    }

    const currentArea = calculateBoundaryArea();
    const targetArea = getTargetArea();

    const difference = Math.abs(currentArea - targetArea);

    if (difference <= AREA_VALIDATION.tolerance) {
        AREA_VALIDATION.completed = true;

        if (typeof stopBoundaryTrace === "function") {
            stopBoundaryTrace();
        }

        showValidationMessage("Target Area Achieved!");

        if (typeof window.completeCurrentLevel === "function") {
            window.completeCurrentLevel();
        }

        console.log("Part 17: Target Area Successfully Achieved!");

        return true;
    }

    showValidationMessage(
        "Not yet! Current: " +
        currentArea.toFixed(2) +
        " | Target: " +
        targetArea.toFixed(2)
    );

    return false;
}

// Display validation feedback
function showValidationMessage(messageText) {
    const message = document.getElementById("gameMessage");

    if (message) {
        message.textContent = messageText;
    }
}

// Reset validation
function resetAreaValidation() {
    AREA_VALIDATION.completed = false;
}

// Enter key completes the boundary attempt
document.addEventListener("keydown", function(event) {
    if (
        event.key === "Enter" &&
        gameState === "playing" &&
        !event.repeat
    ) {
        event.preventDefault();
        validateTargetArea();
    }
});

console.log("Hydra Planimeter Part 17: Target Validation Ready!");
