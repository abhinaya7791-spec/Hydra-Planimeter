
/* =========================================
   HYDRA PLANIMETER
   PART 24 - FLOODGATE COLLISION
========================================= */

const FLOODGATES = [
    {
        id: 1,
        x: 300,
        y: 170,
        width: 120,
        height: 18,
        rotation: 0,
        silted: true
    },
    {
        id: 2,
        x: 550,
        y: 340,
        width: 140,
        height: 18,
        rotation: -0.35,
        silted: true
    },
    {
        id: 3,
        x: 350,
        y: 440,
        width: 110,
        height: 18,
        rotation: 0.25,
        silted: true
    }
];

function drawFloodgates(ctx) {
    if (typeof currentLevel !== "undefined" && currentLevel !== 2) {
        return;
    }

    FLOODGATES.forEach(gate => {
        ctx.save();
        ctx.translate(gate.x, gate.y);
        ctx.rotate(gate.rotation);

        ctx.fillStyle = "#704c2d";
        ctx.fillRect(
            -gate.width / 2,
            -gate.height / 2,
            gate.width,
            gate.height
        );

        ctx.strokeStyle = "#c49a62";
        ctx.lineWidth = 3;
        ctx.strokeRect(
            -gate.width / 2,
            -gate.height / 2,
            gate.width,
            gate.height
        );

        ctx.strokeStyle = "#e0b878";
        ctx.lineWidth = 3;

        for (
            let x = -gate.width / 2 + 12;
            x < gate.width / 2;
            x += 18
        ) {
            ctx.beginPath();
            ctx.moveTo(x, -gate.height / 2);
            ctx.lineTo(x, gate.height / 2);
            ctx.stroke();
        }

        if (gate.silted) {
            ctx.fillStyle = "#d5a45b";
            ctx.font = "bold 11px Arial";
            ctx.textAlign = "center";
            ctx.fillText("SILTED", 0, -gate.height);
        }

        ctx.restore();
    });
}

function getFloodgates() {
    return FLOODGATES;
}

/* -----------------------------------------
   FLOODGATE COLLISION DETECTION
----------------------------------------- */

function checkFloodgateCollision(wheel, gate) {
    const dx = wheel.x - gate.x;
    const dy = wheel.y - gate.y;

    const cos = Math.cos(-gate.rotation);
    const sin = Math.sin(-gate.rotation);

    // Convert wheel position to gate-local coordinates
    const localX = dx * cos - dy * sin;
    const localY = dx * sin + dy * cos;

    const halfWidth = gate.width / 2;
    const halfHeight = gate.height / 2;

    const closestX = Math.max(
        -halfWidth,
        Math.min(localX, halfWidth)
    );

    const closestY = Math.max(
        -halfHeight,
        Math.min(localY, halfHeight)
    );

    const distanceX = localX - closestX;
    const distanceY = localY - closestY;

    const distance = Math.sqrt(
        distanceX * distanceX +
        distanceY * distanceY
    );

    return distance < wheel.radius;
}

/* -----------------------------------------
   RESOLVE FLOODGATE COLLISION
----------------------------------------- */

function resolveFloodgateCollisions(wheel) {
    if (currentLevel !== 2) {
        return;
    }

    FLOODGATES.forEach(gate => {
        if (!checkFloodgateCollision(wheel, gate)) {
            return;
        }

        const dx = wheel.x - gate.x;
        const dy = wheel.y - gate.y;

        const cos = Math.cos(-gate.rotation);
        const sin = Math.sin(-gate.rotation);

        const localX = dx * cos - dy * sin;
        const localY = dx * sin + dy * cos;

        const halfWidth = gate.width / 2;
        const halfHeight = gate.height / 2;

        const closestX = Math.max(
            -halfWidth,
            Math.min(localX, halfWidth)
        );

        const closestY = Math.max(
            -halfHeight,
            Math.min(localY, halfHeight)
        );

        let normalX = localX - closestX;
        let normalY = localY - closestY;

        let distance = Math.sqrt(
            normalX * normalX +
            normalY * normalY
        );

        if (distance < 0.001) {
            normalX = 0;
            normalY = localY >= 0 ? 1 : -1;
            distance = 1;
        }

        normalX /= distance;
        normalY /= distance;

        // Convert collision normal to canvas coordinates
        const worldNormalX =
            normalX * Math.cos(gate.rotation) -
            normalY * Math.sin(gate.rotation);

        const worldNormalY =
            normalX * Math.sin(gate.rotation) +
            normalY * Math.cos(gate.rotation);

        // Keep wheel outside the floodgate
        const overlap = wheel.radius - distance;

        wheel.x += worldNormalX * (overlap + 0.5);
        wheel.y += worldNormalY * (overlap + 0.5);

        // Stop velocity into the obstacle
        const velocityX = wheel.velocityX || 0;
        const velocityY = wheel.velocityY || 0;

        const velocityAlongNormal =
            velocityX * worldNormalX +
            velocityY * worldNormalY;

        if (velocityAlongNormal < 0) {
            wheel.velocityX =
                velocityX - velocityAlongNormal * worldNormalX;

            wheel.velocityY =
                velocityY - velocityAlongNormal * worldNormalY;
        }
    });
}

function resetFloodgates() {
    FLOODGATES.forEach(gate => {
        gate.silted = true;
    });
}

console.log("Hydra Planimeter Part 24: Floodgate Collision Ready!");
