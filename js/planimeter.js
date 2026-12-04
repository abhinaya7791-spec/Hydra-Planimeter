
/* =========================================
   HYDRA PLANIMETER
   PART 24 - PLANIMETER + FLOODGATE COLLISION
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
    pointerId: null
};

const BOUNDARY_TRACE = {
    points: [],
    active: false,
    maxPoints: 2000,
    minimumDistance: 4,
    completed: false
};

/* =========================================
   BOUNDARY TRACING
========================================= */

function startBoundaryTrace() {
    BOUNDARY_TRACE.points = [];
    BOUNDARY_TRACE.active = true;
    BOUNDARY_TRACE.completed = false;

    recordBoundaryPoint(PLANIMETER.x, PLANIMETER.y);

    console.log("Boundary tracing started!");
}

function recordBoundaryPoint(x, y) {
    if (!BOUNDARY_TRACE.active) return;

    const points = BOUNDARY_TRACE.points;
    const lastPoint = points[points.length - 1];

    if (lastPoint) {
        const dx = x - lastPoint.x;
        const dy = y - lastPoint.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < BOUNDARY_TRACE.minimumDistance) {
            return;
        }
    }

    if (points.length >= BOUNDARY_TRACE.maxPoints) {
        BOUNDARY_TRACE.active = false;
        console.warn("Boundary trace point limit reached.");
        return;
    }

    points.push({ x, y });
}

function stopBoundaryTrace() {
    BOUNDARY_TRACE.active = false;
    BOUNDARY_TRACE.completed = true;

    console.log(
        "Boundary tracing stopped:",
        BOUNDARY_TRACE.points.length,
        "points"
    );
}

function drawBoundaryTrace(ctx) {
    const points = BOUNDARY_TRACE.points;

    if (points.length < 2) return;

    ctx.save();

    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);

    for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
    }

    ctx.strokeStyle = "#ffe66d";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.shadowColor = "#ffe66d";
    ctx.shadowBlur = 10;

    ctx.stroke();
    ctx.restore();
}

function clearBoundaryTrace() {
    BOUNDARY_TRACE.points = [];
    BOUNDARY_TRACE.active = false;
    BOUNDARY_TRACE.completed = false;
}

/* =========================================
   KEYBOARD CONTROLS
========================================= */

function initializePlanimeterControls() {
    window.addEventListener("keydown", function(event) {
        const key = event.key.toLowerCase();

        if (
            [
                "arrowup",
                "arrowdown",
                "arrowleft",
                "arrowright",
                "w",
                "a",
                "s",
                "d"
            ].includes(key)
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
}

function clearPlanimeterKeys() {
    Object.keys(PLANIMETER_KEYS).forEach(key => {
        PLANIMETER_KEYS[key] = false;
    });
}

/* =========================================
   MOUSE CONTROLS
========================================= */

function getCanvasPointerPosition(event, canvas) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) *
            (canvas.width / rect.width),

        y: (event.clientY - rect.top) *
            (canvas.height / rect.height)
    };
}

function initializeMouseControls() {
    const canvas = document.getElementById("gameCanvas");

    if (!canvas) return;

    canvas.addEventListener("pointerdown", function(event) {
        if (
            typeof gameState !== "undefined" &&
            gameState !== "playing"
        ) return;

        const pointer = getCanvasPointerPosition(event, canvas);

        const dx = pointer.x - PLANIMETER.x;
        const dy = pointer.y - PLANIMETER.y;

        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance <= PLANIMETER.radius + 12) {
            PLANIMETER_MOUSE.dragging = true;
            PLANIMETER_MOUSE.pointerId = event.pointerId;

            clearPlanimeterKeys();

            canvas.setPointerCapture(event.pointerId);
        }
    });

    canvas.addEventListener("pointermove", function(event) {
        if (!PLANIMETER_MOUSE.dragging) return;

        if (event.pointerId !== PLANIMETER_MOUSE.pointerId) return;

        const pointer = getCanvasPointerPosition(event, canvas);

        const oldX = PLANIMETER.x;
        const oldY = PLANIMETER.y;

        PLANIMETER.x = pointer.x;
        PLANIMETER.y = pointer.y;

        PLANIMETER.velocityX = (PLANIMETER.x - oldX) * 8;
        PLANIMETER.velocityY = (PLANIMETER.y - oldY) * 8;

        clampPlanimeterPosition();

        if (typeof resolveBumperRebounds === "function") {
            resolveBumperRebounds(PLANIMETER);
        }

        if (typeof resolveFloodgateCollisions === "function") {
            resolveFloodgateCollisions(PLANIMETER);
        }

        recordBoundaryPoint(PLANIMETER.x, PLANIMETER.y);
    });

    function stopDragging(event) {
        if (event.pointerId !== PLANIMETER_MOUSE.pointerId) return;

        PLANIMETER_MOUSE.dragging = false;
        PLANIMETER_MOUSE.pointerId = null;

        PLANIMETER.velocityX = 0;
        PLANIMETER.velocityY = 0;
    }

    canvas.addEventListener("pointerup", stopDragging);
    canvas.addEventListener("pointercancel", stopDragging);
    canvas.addEventListener("lostpointercapture", stopDragging);
}

/* =========================================
   MOVEMENT + COLLISION SYSTEM
========================================= */

function updatePlanimeterMovement(deltaTime = 1 / 60) {
    if (
        typeof gameState !== "undefined" &&
        gameState !== "playing"
    ) return;

    if (PLANIMETER_MOUSE.dragging) return;

    let dx = 0;
    let dy = 0;

    if (PLANIMETER_KEYS.left) dx--;
    if (PLANIMETER_KEYS.right) dx++;
    if (PLANIMETER_KEYS.up) dy--;
    if (PLANIMETER_KEYS.down) dy++;

    const magnitude = Math.sqrt(dx * dx + dy * dy);

    if (magnitude > 0) {
        dx /= magnitude;
        dy /= magnitude;

        PLANIMETER.velocityX = dx * PLANIMETER.speed;
        PLANIMETER.velocityY = dy * PLANIMETER.speed;
    } else {
        PLANIMETER.velocityX *= Math.pow(0.08, deltaTime);
        PLANIMETER.velocityY *= Math.pow(0.08, deltaTime);
    }

    PLANIMETER.x += PLANIMETER.velocityX * deltaTime;
    PLANIMETER.y += PLANIMETER.velocityY * deltaTime;

    clampPlanimeterPosition();

    // Angled bumper collision
    if (typeof resolveBumperRebounds === "function") {
        resolveBumperRebounds(PLANIMETER);
    }

    // Floodgate collision - Level 2
    if (
        typeof resolveFloodgateCollisions === "function" &&
        typeof currentLevel !== "undefined"
    ) {
        resolveFloodgateCollisions(PLANIMETER);
    }

    // Record wheel movement
    recordBoundaryPoint(PLANIMETER.x, PLANIMETER.y);
}

/* =========================================
   WHEEL ANIMATION
========================================= */

function updatePlanimeter(deltaTime = 1 / 60) {
    PLANIMETER.rotation += deltaTime * 2.5;
    PLANIMETER.pulse += deltaTime * 3;
}

function drawPlanimeterWheel(ctx) {
    ctx.save();

    ctx.translate(PLANIMETER.x, PLANIMETER.y);
    ctx.rotate(PLANIMETER.rotation);

    ctx.beginPath();
    ctx.arc(0, 0, PLANIMETER.radius, 0, Math.PI * 2);

    ctx.fillStyle = "#18e0c2";
    ctx.shadowColor = "#18e0c2";
    ctx.shadowBlur = 18;
    ctx.fill();

    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.arc(0, 0, PLANIMETER.radius - 6, 0, Math.PI * 2);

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

/* =========================================
   POSITION LIMITS
========================================= */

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

/* =========================================
   RESET SYSTEM
========================================= */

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

    clearBoundaryTrace();
}

/* =========================================
   INITIALIZATION
========================================= */

initializePlanimeterControls();

document.addEventListener("DOMContentLoaded", function() {
    initializeMouseControls();
});

console.log("Hydra Planimeter Part 24 Ready!");
