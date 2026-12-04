
/* =========================================
   HYDRA PLANIMETER
   PART 12 - COLLISION DETECTION
========================================= */

const PHYSICS = {
    friction: 0.92,
    acceleration: 900,
    maxSpeed: 180,

    velocityX: 0,
    velocityY: 0,

    deltaTime: 1 / 60,
    lastTime: 0,
    initialized: false
};

const COLLISION = {
    detected: false,
    count: 0,
    lastObject: null,
    boundaryHit: false
};

/* =========================================
   INITIALIZE PHYSICS
========================================= */

function initializePhysics() {
    PHYSICS.velocityX = 0;
    PHYSICS.velocityY = 0;
    PHYSICS.lastTime = 0;
    PHYSICS.initialized = true;

    console.log("Hydra Planimeter Physics Engine Ready!");
}

/* =========================================
   APPLY FORCE
========================================= */

function applyPhysicsForce(forceX, forceY) {
    PHYSICS.velocityX += forceX;
    PHYSICS.velocityY += forceY;

    limitPhysicsSpeed();
}

/* =========================================
   LIMIT SPEED
========================================= */

function limitPhysicsSpeed() {
    const speed = Math.hypot(
        PHYSICS.velocityX,
        PHYSICS.velocityY
    );

    if (speed > PHYSICS.maxSpeed) {
        const scale = PHYSICS.maxSpeed / speed;

        PHYSICS.velocityX *= scale;
        PHYSICS.velocityY *= scale;
    }
}

/* =========================================
   APPLY FRICTION
========================================= */

function applyPhysicsFriction(deltaTime) {
    const factor = Math.pow(
        PHYSICS.friction,
        deltaTime * 60
    );

    PHYSICS.velocityX *= factor;
    PHYSICS.velocityY *= factor;

    if (Math.abs(PHYSICS.velocityX) < 0.1) {
        PHYSICS.velocityX = 0;
    }

    if (Math.abs(PHYSICS.velocityY) < 0.1) {
        PHYSICS.velocityY = 0;
    }
}

/* =========================================
   CIRCLE COLLISION
========================================= */

function checkCircleCollision(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;

    const distance = Math.hypot(dx, dy);
    const minimumDistance = a.radius + b.radius;

    return distance < minimumDistance;
}

/* =========================================
   RECTANGLE COLLISION
========================================= */

function checkRectangleCollision(circle, rectangle) {
    const closestX = Math.max(
        rectangle.x,
        Math.min(circle.x, rectangle.x + rectangle.width)
    );

    const closestY = Math.max(
        rectangle.y,
        Math.min(circle.y, rectangle.y + rectangle.height)
    );

    const dx = circle.x - closestX;
    const dy = circle.y - closestY;

    return (dx * dx + dy * dy) <
        (circle.radius * circle.radius);
}

/* =========================================
   BOUNDARY COLLISION
========================================= */

function checkBoundaryCollision(object, bounds) {
    return (
        object.x - object.radius < bounds.left ||
        object.x + object.radius > bounds.right ||
        object.y - object.radius < bounds.top ||
        object.y + object.radius > bounds.bottom
    );
}

/* =========================================
   HANDLE BOUNDARY
========================================= */

function resolveBoundaryCollision(object, bounds) {
    let hit = false;

    if (object.x - object.radius < bounds.left) {
        object.x = bounds.left + object.radius;
        hit = true;
    }

    if (object.x + object.radius > bounds.right) {
        object.x = bounds.right - object.radius;
        hit = true;
    }

    if (object.y - object.radius < bounds.top) {
        object.y = bounds.top + object.radius;
        hit = true;
    }

    if (object.y + object.radius > bounds.bottom) {
        object.y = bounds.bottom - object.radius;
        hit = true;
    }

    COLLISION.boundaryHit = hit;

    if (hit) {
        COLLISION.detected = true;
        COLLISION.count++;
        COLLISION.lastObject = "boundary";
    }

    return hit;
}

/* =========================================
   GENERAL COLLISION STATUS
========================================= */

function registerCollision(objectName) {
    COLLISION.detected = true;
    COLLISION.count++;
    COLLISION.lastObject = objectName;
}

function clearCollisionStatus() {
    COLLISION.detected = false;
    COLLISION.boundaryHit = false;
}

/* =========================================
   UPDATE PHYSICS
========================================= */

function updatePhysics(deltaTime = 1 / 60) {
    if (!PHYSICS.initialized) {
        initializePhysics();
    }

    const dt = Math.min(Math.max(deltaTime, 0), 0.05);

    PHYSICS.deltaTime = dt;

    applyPhysicsFriction(dt);
    limitPhysicsSpeed();
}

/* =========================================
   RESET PHYSICS
========================================= */

function resetPhysics() {
    PHYSICS.velocityX = 0;
    PHYSICS.velocityY = 0;
    PHYSICS.deltaTime = 1 / 60;
    PHYSICS.lastTime = 0;

    COLLISION.detected = false;
    COLLISION.count = 0;
    COLLISION.lastObject = null;
    COLLISION.boundaryHit = false;
}

/* =========================================
   GET SPEED
========================================= */

function getPhysicsSpeed() {
    return Math.hypot(
        PHYSICS.velocityX,
        PHYSICS.velocityY
    );
}

/* =========================================
   INITIALIZATION
========================================= */

initializePhysics();

console.log("Hydra Planimeter Part 12 Ready!");
