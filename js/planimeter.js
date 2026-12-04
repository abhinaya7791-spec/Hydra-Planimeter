
/* =========================================
   HYDRA PLANIMETER
   PART 10 - SMOOTH WHEEL MOVEMENT
========================================= */

const PLANIMETER = {
    x: 230,
    y: 270,
    radius: 19,
    rotation: 0,
    pulse: 0,

    speed: 180,
    minX: 30,
    maxX: 870,
    minY: 30,
    maxY: 520,

    velocityX: 0,
    velocityY: 0,
    friction: 12
};

const PLANIMETER_KEYS = {
    up: false,
    down: false,
    left: false,
    right: false
};

const PLANIMETER_MOUSE = {
    dragging: false,
    pointerId: null
};

let planimeterLastTime = 0;

/* =========================================
   KEYBOARD CONTROLS
========================================= */

function handlePlanimeterKeyDown(event) {
    const key = event.key.toLowerCase();

    if (key === "arrowup" || key === "w") {
        PLANIMETER_KEYS.up = true;
        event.preventDefault();
    }

    if (key === "arrowdown" || key === "s") {
        PLANIMETER_KEYS.down = true;
        event.preventDefault();
    }

    if (key === "arrowleft" || key === "a") {
        PLANIMETER_KEYS.left = true;
        event.preventDefault();
    }

    if (key === "arrowright" || key === "d") {
        PLANIMETER_KEYS.right = true;
        event.preventDefault();
    }
}

function handlePlanimeterKeyUp(event) {
    const key = event.key.toLowerCase();

    if (key === "arrowup" || key === "w") PLANIMETER_KEYS.up = false;
    if (key === "arrowdown" || key === "s") PLANIMETER_KEYS.down = false;
    if (key === "arrowleft" || key === "a") PLANIMETER_KEYS.left = false;
    if (key === "arrowright" || key === "d") PLANIMETER_KEYS.right = false;
}

function clearPlanimeterKeys() {
    PLANIMETER_KEYS.up = false;
    PLANIMETER_KEYS.down = false;
    PLANIMETER_KEYS.left = false;
    PLANIMETER_KEYS.right = false;

    PLANIMETER.velocityX = 0;
    PLANIMETER.velocityY = 0;
}

function initializePlanimeterControls() {
    document.addEventListener("keydown", handlePlanimeterKeyDown);
    document.addEventListener("keyup", handlePlanimeterKeyUp);

    window.addEventListener("blur", clearPlanimeterKeys);

    document.addEventListener("visibilitychange", function () {
        if (document.hidden) clearPlanimeterKeys();
    });
}

/* =========================================
   MOUSE CONTROLS
========================================= */

function initializeMouseControls() {
    const canvasElement = document.getElementById("gameCanvas");

    if (!canvasElement) {
        console.error("Game canvas not found!");
        return;
    }

    canvasElement.addEventListener("pointerdown", function (event) {
        if (gameState !== "playing") return;

        const rect = canvasElement.getBoundingClientRect();

        const mouseX =
            (event.clientX - rect.left) * canvasElement.width / rect.width;

        const mouseY =
            (event.clientY - rect.top) * canvasElement.height / rect.height;

        const distance = Math.hypot(
            mouseX - PLANIMETER.x,
            mouseY - PLANIMETER.y
        );

        if (distance <= PLANIMETER.radius + 12) {
            PLANIMETER_MOUSE.dragging = true;
            PLANIMETER_MOUSE.pointerId = event.pointerId;

            clearPlanimeterKeys();

            canvasElement.setPointerCapture(event.pointerId);
            event.preventDefault();
        }
    });

    canvasElement.addEventListener("pointermove", function (event) {
        if (!PLANIMETER_MOUSE.dragging) return;
        if (event.pointerId !== PLANIMETER_MOUSE.pointerId) return;
        if (gameState !== "playing") return;

        const rect = canvasElement.getBoundingClientRect();

        PLANIMETER.x =
            (event.clientX - rect.left) * canvasElement.width / rect.width;

        PLANIMETER.y =
            (event.clientY - rect.top) * canvasElement.height / rect.height;

        PLANIMETER.velocityX = 0;
        PLANIMETER.velocityY = 0;

        clampPlanimeterPosition();

        event.preventDefault();
    });

    function stopDragging(event) {
        if (event.pointerId !== PLANIMETER_MOUSE.pointerId) return;

        PLANIMETER_MOUSE.dragging = false;
        PLANIMETER_MOUSE.pointerId = null;
    }

    canvasElement.addEventListener("pointerup", stopDragging);
    canvasElement.addEventListener("pointercancel", stopDragging);

    canvasElement.addEventListener("lostpointercapture", function () {
        PLANIMETER_MOUSE.dragging = false;
        PLANIMETER_MOUSE.pointerId = null;
    });
}

/* =========================================
   SMOOTH MOVEMENT
========================================= */

function updatePlanimeterMovement(deltaTime = 1 / 60) {
    if (gameState !== "playing") {
        clearPlanimeterKeys();
        return;
    }

    if (PLANIMETER_MOUSE.dragging) return;

    const dt = Math.min(deltaTime, 0.05);

    let inputX = 0;
    let inputY = 0;

    if (PLANIMETER_KEYS.left) inputX--;
    if (PLANIMETER_KEYS.right) inputX++;
    if (PLANIMETER_KEYS.up) inputY--;
    if (PLANIMETER_KEYS.down) inputY++;

    if (inputX !== 0 && inputY !== 0) {
        inputX *= Math.SQRT1_2;
        inputY *= Math.SQRT1_2;
    }

    PLANIMETER.velocityX = inputX * PLANIMETER.speed;
    PLANIMETER.velocityY = inputY * PLANIMETER.speed;

    PLANIMETER.x += PLANIMETER.velocityX * dt;
    PLANIMETER.y += PLANIMETER.velocityY * dt;

    clampPlanimeterPosition();
}

/* =========================================
   WHEEL ANIMATION
========================================= */

function updatePlanimeter(deltaTime = 1 / 60) {
    const dt = Math.min(deltaTime, 0.05);

    PLANIMETER.rotation += 1.5 * dt;
    PLANIMETER.pulse += 2.4 * dt;
}

/* =========================================
   DRAW WHEEL
========================================= */

function drawPlanimeterWheel(ctx) {
    const pulseSize = Math.sin(PLANIMETER.pulse) * 3;

    ctx.save();

    ctx.shadowColor = "#42f5d7";
    ctx.shadowBlur = 18;

    ctx.beginPath();
    ctx.arc(
        PLANIMETER.x,
        PLANIMETER.y,
        PLANIMETER.radius + pulseSize,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#173f50";
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(
        PLANIMETER.x,
        PLANIMETER.y,
        PLANIMETER.radius,
        0,
        Math.PI * 2
    );

    ctx.strokeStyle = "#55f5d2";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.translate(PLANIMETER.x, PLANIMETER.y);
    ctx.rotate(PLANIMETER.rotation);

    for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);

        ctx.beginPath();
        ctx.moveTo(0, -5);
        ctx.lineTo(0, -15);

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    ctx.restore();

    ctx.beginPath();
    ctx.arc(
        PLANIMETER.x,
        PLANIMETER.y,
        5,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.restore();
}

/* =========================================
   BOUNDARY
========================================= */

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

/* =========================================
   RESET
========================================= */

function resetPlanimeter() {
    PLANIMETER.x = 230;
    PLANIMETER.y = 270;

    PLANIMETER.rotation = 0;
    PLANIMETER.pulse = 0;

    clearPlanimeterKeys();

    PLANIMETER_MOUSE.dragging = false;
    PLANIMETER_MOUSE.pointerId = null;
}

/* =========================================
   INITIALIZATION
========================================= */

initializePlanimeterControls();

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeMouseControls);
} else {
    initializeMouseControls();
}

console.log("Hydra Planimeter Part 10 Ready!");
