
/* =========================================
   HYDRA PLANIMETER
   PART 13 - ANGLED BUMPER SYSTEM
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

/* =========================================
   DRAW BUMPERS
========================================= */

function drawAngledBumpers(ctx) {
    BUMPERS.forEach(function (bumper) {
        ctx.save();

        ctx.lineCap = "round";
        ctx.lineWidth = bumper.thickness + 5;
        ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";

        ctx.beginPath();
        ctx.moveTo(bumper.x1 + 3, bumper.y1 + 4);
        ctx.lineTo(bumper.x2 + 3, bumper.y2 + 4);
        ctx.stroke();

        ctx.shadowColor = "#ffad42";
        ctx.shadowBlur = 12;

        ctx.lineWidth = bumper.thickness;
        ctx.strokeStyle = "#c77b32";

        ctx.beginPath();
        ctx.moveTo(bumper.x1, bumper.y1);
        ctx.lineTo(bumper.x2, bumper.y2);
        ctx.stroke();

        ctx.shadowBlur = 0;

        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ffe0a3";

        ctx.beginPath();
        ctx.moveTo(bumper.x1, bumper.y1);
        ctx.lineTo(bumper.x2, bumper.y2);
        ctx.stroke();

        ctx.restore();
    });
}

/* =========================================
   POINT TO SEGMENT DISTANCE
========================================= */

function pointToSegmentDistance(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;

    const lengthSquared = dx * dx + dy * dy;

    if (lengthSquared === 0) {
        return Math.hypot(px - x1, py - y1);
    }

    let t = (
        (px - x1) * dx +
        (py - y1) * dy
    ) / lengthSquared;

    t = Math.max(0, Math.min(1, t));

    const closestX = x1 + t * dx;
    const closestY = y1 + t * dy;

    return Math.hypot(
        px - closestX,
        py - closestY
    );
}

/* =========================================
   BUMPER COLLISION DETECTION
========================================= */

function checkBumperCollision(wheel, bumper) {
    const distance = pointToSegmentDistance(
        wheel.x,
        wheel.y,
        bumper.x1,
        bumper.y1,
        bumper.x2,
        bumper.y2
    );

    return distance <= wheel.radius + bumper.thickness / 2;
}

/* =========================================
   CHECK ALL BUMPERS
========================================= */

function checkAllBumperCollisions() {
    if (typeof PLANIMETER === "undefined") {
        return [];
    }

    const wheel = {
        x: PLANIMETER.x,
        y: PLANIMETER.y,
        radius: PLANIMETER.radius
    };

    return BUMPERS.filter(function (bumper) {
        return checkBumperCollision(wheel, bumper);
    });
}

/* =========================================
   INITIALIZATION
========================================= */

console.log("Hydra Planimeter Part 13 Ready!");
