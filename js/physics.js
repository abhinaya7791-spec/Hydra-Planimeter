
/* =========================================
   HYDRA PLANIMETER
   PART 11 - PHYSICS ENGINE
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
    const frictionFactor = Math.pow(
        PHYSICS.friction,
        deltaTime * 60
    );

    PHYSICS.velocityX *= frictionFactor;
    PHYSICS.velocityY *= frictionFactor;

    if (Math.abs(PHYSICS.velocityX) < 0.1) {
        PHYSICS.velocityX = 0;
    }

    if (Math.abs(PHYSICS.velocityY) < 0.1) {
        PHYSICS.velocityY = 0;
    }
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
}

/* =========================================
   PHYSICS INFORMATION
========================================= */

function getPhysicsSpeed() {
    return Math.hypot(
        PHYSICS.velocityX,
        PHYSICS.velocityY
    );
}

initializePhysics();
