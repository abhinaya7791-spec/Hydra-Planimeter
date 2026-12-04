
/* =========================================
   HYDRA PLANIMETER
   PART 14 - PLANIMETER REBOUND MOVEMENT
========================================= */

const PLANIMETER = {
    x: 230,
    y: 270,

    radius: 19,
    rotation: 0,
    pulse: 0,

    speed: 180,
    velocityX: 0,
    velocityY: 0,

    minX: 30,
    maxX: 870,
    minY: 30,
    maxY: 520
};

const PLANIMETER_KEYS = {
    up: false,
    down: false,
    left: false,
    right: false
};

const PLANIMETER_MOUSE = {
    dragging: false,
    pointerId: null,
    lastX: 0,
    lastY: 0
};

// Keyboard controls
function initializePlanimeterControls() {
    window.addEventListener("keydown", function(event) {
        const key = event.key.toLowerCase();

        if (
            ["arrowup", "arrowdown", "arrowleft", "arrowright",
             "w", "a", "s", "d"].includes(key)
        ) {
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
    });

    window.addEventListener("keyup", function(event) {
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
    });

    window.addEventListener("blur", clearPlanimeterKeys);
    document.addEventListener("visibilitychange", function() {
        if (document.hidden) {
            clearPlanimeterKeys();
        }
    });
}

function clearPlanimeterKeys() {
    Object.keys(PLANIMETER_KEYS).forEach(key => {
        PLANIMETER_KEYS[key] = false;
    });
}

// Convert pointer coordinates to canvas coordinates
function getCanvasPointerPosition(event, canvas) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
            (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
            (canvas.height / rect.height)
    };
}

// Mouse controls
function initializeMouseControls() {
    const canvas = document.getElementById("gameCanvas");

    if (!canvas) return;

    canvas.addEventListener("pointerdown", function(event) {
        if (typeof gameState !== "undefined" &&
            gameState !== "playing") return;

        const pointer = getCanvasPointerPosition(event, canvas);

        const dx = pointer.x - PLANIMETER.x;
        const dy = pointer.y - PLANIMETER.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= PLANIMETER.radius + 12) {
            PLANIMETER_MOUSE.dragging = true;
            PLANIMETER_MOUSE.pointerId = event.pointerId;

            PLANIMETER_MOUSE.lastX = PLANIMETER.x;
            PLANIMETER_MOUSE.lastY = PLANIMETER.y;

            clearPlanimeterKeys();
            canvas.setPointerCapture(event.pointerId);
        }
    });

    canvas.addEventListener("pointermove", function(event) {
        if (!PLANIMETER_MOUSE.dragging) return;

        if (event.pointerId !== PLANIMETER_MOUSE.pointerId) return;

        const pointer = getCanvasPointerPosition(event, canvas);

        const previousX = PLANIMETER.x;
        const previousY = PLANIMETER.y;

        PLANIMETER.x = pointer.x;
        PLANIMETER.y = pointer.y;

        PLANIMETER.velocityX =
            (PLANIMETER.x - previousX) * 8;

        PLANIMETER.velocityY =
            (PLANIMETER.y - previousY) * 8;

        clampPlanimeterPosition();

        if (typeof resolveBumperRebounds === "function") {
            resolveBumperRebounds(PLANIMETER);
        }
    });

    function stopDragging(event) {
        if (
            PLANIMETER_MOUSE.pointerId !== null &&
            event.pointerId !== PLANIMETER_MOUSE.pointerId
        ) return;

        PLANIMETER_MOUSE.dragging = false;
        PLANIMETER_MOUSE.pointerId = null;

        PLANIMETER.velocityX = 0;
        PLANIMETER.velocityY = 0;
    }

    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
    canvas.addEventListener("lostpointercapture", stopDragging);
}

// Keyboard movement and bumper rebound
function updatePlanimeterMovement(deltaTime = 1 / 60) {
    if (
        typeof gameState !== "undefined" &&
        gameState !== "playing"
    ) return;

    if (PLANIMETER_MOUSE.dragging) return;

    let directionX = 0;
    let directionY = 0;

    if (PLANIMETER_KEYS.left) directionX--;
    if (PLANIMETER_KEYS.right) directionX++;
    if (PLANIMETER_KEYS.up) directionY--;
    if (PLANIMETER_KEYS.down) directionY++;

    const magnitude = Math.sqrt(
        directionX * directionX +
        directionY * directionY
    );

    if (magnitude > 0) {
        directionX /= magnitude;
        directionY /= magnitude;

        PLANIMETER.velocityX = directionX * PLANIMETER.speed;
        PLANIMETER.velocityY = directionY * PLANIMETER.speed;
    } else {
        PLANIMETER.velocityX *= Math.pow(0.08, deltaTime);
        PLANIMETER.velocityY *= Math.pow(0.08, deltaTime);
    }

    PLANIMETER.x += PLANIMETER.velocityX * deltaTime;
    PLANIMETER.y += PLANIMETER.velocityY * deltaTime;

    clampPlanimeterPosition();

    // Apply indirect rebound
    if (typeof resolveBumperRebounds === "function") {
        resolveBumperRebounds(PLANIMETER);
    }
}

// Wheel animation
function updatePlanimeter(deltaTime = 1 / 60) {
    PLANIMETER.rotation += deltaTime * 2.5;
    PLANIMETER.pulse += deltaTime * 3;
}

// Draw planimeter wheel
function drawPlanimeterWheel(ctx) {
    ctx.save();

    ctx.translate(PLANIMETER.x, PLANIMETER.y);
    ctx.rotate(PLANIMETER.rotation);

    ctx.beginPath();
    ctx.arc(
        0,
        0,
        PLANIMETER.radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#18e0c2";
    ctx.shadowColor = "#18e0c2";
    ctx.shadowBlur = 18;
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(
        0,
        0,
        PLANIMETER.radius - 6,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(10, 0);
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
}

// Keep wheel inside canvas boundaries
function clampPlanimeterPosition() {
    if (PLANIMETER.x < PLANIMETER.minX) {
        PLANIMETER.x = PLANIMETER.minX;
        PLANIMETER.velocityX = 0;
    }

    if (PLANIMETER.x > PLANIMETER.maxX) {
        PLANIMETER.x = PLANIMETER.maxX;
        PLANIMETER.velocityX = 0;
    }

    if (PLANIMETER.y < PLANIMETER.minY) {
        PLANIMETER.y = PLANIMETER.minY;
        PLANIMETER.velocityY = 0;
    }

    if (PLANIMETER.y > PLANIMETER.maxY) {
        PLANIMETER.y = PLANIMETER.maxY;
        PLANIMETER.velocityY = 0;
    }
}

// Reset wheel
function resetPlanimeter() {
    PLANIMETER.x = 230;
    PLANIMETER.y = 270;

    PLANIMETER.velocityX = 0;
    PLANIMETER.velocityY = 0;

    PLANIMETER.rotation = 0;
    PLANIMETER.pulse = 0;

    clearPlanimeterKeys();

    PLANIMETER_MOUSE.dragging = false;
    PLANIMETER_MOUSE.pointerId = null;
}

// Initialize controls
initializePlanimeterControls();

document.addEventListener("DOMContentLoaded", function() {
    initializeMouseControls();
});

console.log("Hydra Planimeter Part 14 Ready!");
