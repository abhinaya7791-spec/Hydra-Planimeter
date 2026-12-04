
/* =========================================
   HYDRA PLANIMETER
   PART 14 - INDIRECT REBOUND SYSTEM
========================================= */

const BUMPERS = [
    {
        id: 1,
        x1: 390,
        y1: 150,
        x2: 510,
        y2: 220,
        thickness: 12
    },
    {
        id: 2,
        x1: 560,
        y1: 320,
        x2: 690,
        y2: 245,
        thickness: 12
    },
    {
        id: 3,
        x1: 320,
        y1: 410,
        x2: 440,
        y2: 345,
        thickness: 12
    }
];

// Draw angled bumpers
function drawAngledBumpers(ctx) {
    BUMPERS.forEach(bumper => {
        ctx.save();

        ctx.beginPath();
        ctx.moveTo(bumper.x1, bumper.y1);
        ctx.lineTo(bumper.x2, bumper.y2);

        ctx.lineWidth = bumper.thickness;
        ctx.lineCap = "round";
        ctx.strokeStyle = "#ff9f43";

        ctx.shadowColor = "#ff7b00";
        ctx.shadowBlur = 15;

        ctx.stroke();
        ctx.restore();
    });
}

// Find closest point on a line segment
function getClosestPointOnSegment(px, py, bumper) {
    const dx = bumper.x2 - bumper.x1;
    const dy = bumper.y2 - bumper.y1;

    const lengthSquared = dx * dx + dy * dy;

    if (lengthSquared === 0) {
        return {
            x: bumper.x1,
            y: bumper.y1
        };
    }

    let t =
        ((px - bumper.x1) * dx +
        (py - bumper.y1) * dy) / lengthSquared;

    t = Math.max(0, Math.min(1, t));

    return {
        x: bumper.x1 + t * dx,
        y: bumper.y1 + t * dy
    };
}

// Check wheel collision with bumper
function checkBumperCollision(wheel, bumper) {
    const closest = getClosestPointOnSegment(
        wheel.x,
        wheel.y,
        bumper
    );

    const dx = wheel.x - closest.x;
    const dy = wheel.y - closest.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    const collisionDistance =
        wheel.radius + bumper.thickness / 2;

    return distance < collisionDistance;
}

// Resolve collision and reflect wheel velocity
function resolveBumperRebounds(wheel) {
    if (!wheel || !BUMPERS) return;

    BUMPERS.forEach(bumper => {
        const closest = getClosestPointOnSegment(
            wheel.x,
            wheel.y,
            bumper
        );

        let dx = wheel.x - closest.x;
        let dy = wheel.y - closest.y;

        let distance = Math.sqrt(dx * dx + dy * dy);

        const minDistance =
            wheel.radius + bumper.thickness / 2;

        if (distance >= minDistance) return;

        // Calculate collision normal
        let normalX;
        let normalY;

        if (distance > 0.001) {
            normalX = dx / distance;
            normalY = dy / distance;
        } else {
            const lineX = bumper.x2 - bumper.x1;
            const lineY = bumper.y2 - bumper.y1;
            const lineLength = Math.sqrt(
                lineX * lineX + lineY * lineY
            ) || 1;

            normalX = -lineY / lineLength;
            normalY = lineX / lineLength;
        }

        // Move wheel outside the bumper
        const overlap = minDistance - distance + 0.5;

        wheel.x += normalX * overlap;
        wheel.y += normalY * overlap;

        // Reflect velocity when moving into bumper
        const velocityX = wheel.velocityX || 0;
        const velocityY = wheel.velocityY || 0;

        const dotProduct =
            velocityX * normalX +
            velocityY * normalY;

        if (dotProduct < 0) {
            const bounceStrength = 1.35;

            wheel.velocityX =
                (velocityX -
                2 * dotProduct * normalX) *
                bounceStrength;

            wheel.velocityY =
                (velocityY -
                2 * dotProduct * normalY) *
                bounceStrength;
        }
    });
}

// Check all bumper collisions
function checkAllBumperCollisions() {
    if (typeof PLANIMETER === "undefined") {
        return [];
    }

    return BUMPERS.filter(bumper =>
        checkBumperCollision(PLANIMETER, bumper)
    );
}

console.log("Hydra Planimeter Part 14: Rebound System Ready!");
