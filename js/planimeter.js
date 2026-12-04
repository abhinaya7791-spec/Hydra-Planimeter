
/* =========================================
   HYDRA PLANIMETER
   PART 08 - PLANIMETER & KEYBOARD CONTROLS
========================================= */

const PLANIMETER = {
    x: 230,
    y: 270,
    radius: 19,
    rotation: 0,
    pulse: 0,
    speed: 3,
    minX: 30,
    maxX: 870,
    minY: 30,
    maxY: 520
};

// Keyboard state
const PLANIMETER_KEYS = {
    up: false,
    down: false,
    left: false,
    right: false
};

// Read keyboard input
function handlePlanimeterKeyDown(event) {
    const key = event.key.toLowerCase();

    const movementKeys = [
        "arrowup", "arrowdown",
        "arrowleft", "arrowright",
        "w", "a", "s", "d"
    ];

    if (movementKeys.includes(key)) {
        event.preventDefault();
    }

    if (key === "arrowup" || key === "w") {
        PLANIMETER_KEYS.up = true;
    }

    if (key === "arrowdown" || key === "s") {
        PLANIMETER_KEYS.down = true;
    }

    if (key === "arrowleft" || key === "a") {
        PLANIMETER_KEYS.left = true;
    }

    if (key === "arrowright" || key === "d") {
        PLANIMETER_KEYS.right = true;
    }
}

// Release keyboard keys
function handlePlanimeterKeyUp(event) {
    const key = event.key.toLowerCase();

    if (key === "arrowup" || key === "w") {
        PLANIMETER_KEYS.up = false;
    }

    if (key === "arrowdown" || key === "s") {
        PLANIMETER_KEYS.down = false;
    }

    if (key === "arrowleft" || key === "a") {
        PLANIMETER_KEYS.left = false;
    }

    if (key === "arrowright" || key === "d") {
        PLANIMETER_KEYS.right = false;
    }
}

// Clear keys when window loses focus
function clearPlanimeterKeys() {
    PLANIMETER_KEYS.up = false;
    PLANIMETER_KEYS.down = false;
    PLANIMETER_KEYS.left = false;
    PLANIMETER_KEYS.right = false;
}

// Initialize keyboard listeners
function initializePlanimeterControls() {
    window.addEventListener(
        "keydown",
        handlePlanimeterKeyDown
    );

    window.addEventListener(
        "keyup",
        handlePlanimeterKeyUp
    );

    window.addEventListener(
        "blur",
        clearPlanimeterKeys
    );

    document.addEventListener(
        "visibilitychange",
        () => {
            if (document.hidden) {
                clearPlanimeterKeys();
            }
        }
    );

    console.log("Planimeter Keyboard Controls Ready!");
}

// Move wheel
function updatePlanimeterMovement() {
    if (typeof gameState !== "undefined" &&
        gameState !== "playing") {
        return;
    }

    let moveX = 0;
    let moveY = 0;

    if (PLANIMETER_KEYS.left) moveX -= 1;
    if (PLANIMETER_KEYS.right) moveX += 1;
    if (PLANIMETER_KEYS.up) moveY -= 1;
    if (PLANIMETER_KEYS.down) moveY += 1;

    // Normalize diagonal movement
    if (moveX !== 0 && moveY !== 0) {
        moveX *= Math.SQRT1_2;
        moveY *= Math.SQRT1_2;
    }

    PLANIMETER.x += moveX * PLANIMETER.speed;
    PLANIMETER.y += moveY * PLANIMETER.speed;

    clampPlanimeterPosition();
}

// Wheel animation
function updatePlanimeter() {
    PLANIMETER.rotation += 0.025;
    PLANIMETER.pulse += 0.04;

    if (PLANIMETER.rotation >= Math.PI * 2) {
        PLANIMETER.rotation -= Math.PI * 2;
    }
}

// Draw wheel
function drawPlanimeterWheel(ctx) {
    const x = PLANIMETER.x;
    const y = PLANIMETER.y;

    const pulse = Math.sin(PLANIMETER.pulse) * 3;

    ctx.save();

    // Outer glowing ring
    ctx.shadowColor = "#00fff0";
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(x, y, 29 + pulse, 0, Math.PI * 2);
    ctx.strokeStyle = "#4cfff0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.shadowBlur = 0;

    // Main wheel
    ctx.beginPath();
    ctx.arc(x, y, PLANIMETER.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#123f54";
    ctx.fill();

    ctx.strokeStyle = "#b3fff5";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Rotating marks
    for (let i = 0; i < 8; i++) {
        const angle =
            i * Math.PI / 4 + PLANIMETER.rotation;

        ctx.beginPath();

        ctx.moveTo(
            x + Math.cos(angle) * 9,
            y + Math.sin(angle) * 9
        );

        ctx.lineTo(
            x + Math.cos(angle) * 16,
            y + Math.sin(angle) * 16
        );

        ctx.strokeStyle = "#8cfff5";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    // Center
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#53f9e9";
    ctx.fill();

    // Label
    ctx.fillStyle = "#c7fff9";
    ctx.font = "bold 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PLANIMETER", x, y + 48);

    ctx.restore();
}

// Keep wheel inside canvas
function clampPlanimeterPosition() {
    PLANIMETER.x = Math.max(
        PLANIMETER.minX,
        Math.min(PLANIMETER.maxX, PLANIMETER.x)
    );

    PLANIMETER.y = Math.max(
        PLANIMETER.minY,
        Math.min(PLANIMETER.maxY, PLANIMETER.y)
    );
}

// Reset wheel
function resetPlanimeter() {
    PLANIMETER.x = 230;
    PLANIMETER.y = 270;
    PLANIMETER.rotation = 0;
    PLANIMETER.pulse = 0;

    clearPlanimeterKeys();
}

initializePlanimeterControls();

console.log("Hydra Planimeter Part 08 Ready!");
