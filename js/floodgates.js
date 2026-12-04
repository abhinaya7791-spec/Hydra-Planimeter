
/* =========================================
   HYDRA PLANIMETER
   PART 23 - FLOODGATE OBSTACLES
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

        // Gate base
        ctx.fillStyle = "#704c2d";
        ctx.fillRect(
            -gate.width / 2,
            -gate.height / 2,
            gate.width,
            gate.height
        );

        // Metal border
        ctx.strokeStyle = "#c49a62";
        ctx.lineWidth = 3;
        ctx.strokeRect(
            -gate.width / 2,
            -gate.height / 2,
            gate.width,
            gate.height
        );

        // Gate bars
        ctx.strokeStyle = "#e0b878";
        ctx.lineWidth = 3;

        for (let x = -gate.width / 2 + 12;
             x < gate.width / 2;
             x += 18) {

            ctx.beginPath();
            ctx.moveTo(x, -gate.height / 2);
            ctx.lineTo(x, gate.height / 2);
            ctx.stroke();
        }

        // Silt indicator
        if (gate.silted) {
            ctx.fillStyle = "#d5a45b";
            ctx.font = "bold 11px Arial";
            ctx.textAlign = "center";

            ctx.fillText(
                "SILTED",
                0,
                -gate.height
            );
        }

        ctx.restore();
    });
}

function getFloodgates() {
    return FLOODGATES;
}

function resetFloodgates() {
    FLOODGATES.forEach(gate => {
        gate.silted = true;
    });
}

console.log("Hydra Planimeter Part 23: Floodgate System Ready!");
