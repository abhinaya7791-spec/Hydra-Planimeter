
/* =========================================
   HYDRA PLANIMETER
   PART 21 - LEVEL 2 MAP SYSTEM
========================================= */

const LEVEL_MAPS = {
    1: {
        name: "DELTA AQUEDUCT",
        sector: "SECTOR 01",
        targetArea: 10,

        startPosition: {
            x: 230,
            y: 270
        },

        boundaries: {
            minX: 30,
            maxX: 870,
            minY: 30,
            maxY: 520
        },

        nodes: [
            { id: "A", x: 374, y: 398 },
            { id: "B", x: 638, y: 248 },
            { id: "C", x: 538, y: 498 }
        ]
    },

    2: {
        name: "FLOODGATE CHALLENGE",
        sector: "SECTOR 02",
        targetArea: 15,

        startPosition: {
            x: 120,
            y: 270
        },

        boundaries: {
            minX: 30,
            maxX: 870,
            minY: 30,
            maxY: 520
        },

        nodes: [
            { id: "A", x: 190, y: 130 },
            { id: "B", x: 450, y: 120 },
            { id: "C", x: 720, y: 180 },
            { id: "D", x: 720, y: 430 },
            { id: "E", x: 430, y: 460 },
            { id: "F", x: 180, y: 390 }
        ]
    }
};

function initializeLevelMap(levelNumber = 1) {
    const level = LEVEL_MAPS[levelNumber];

    if (!level) {
        console.error("Level map not found:", levelNumber);
        return false;
    }

    // Update level target area
    const targetElement = document.getElementById("targetArea");

    if (targetElement) {
        targetElement.textContent = level.targetArea;
    }

    // Update level name
    const levelElement = document.getElementById("levelDisplay");

    if (levelElement) {
        levelElement.textContent =
            levelNumber + " - " + level.name;
    }

    // Update planimeter position
    if (typeof PLANIMETER !== "undefined") {
        PLANIMETER.x = level.startPosition.x;
        PLANIMETER.y = level.startPosition.y;

        PLANIMETER.minX = level.boundaries.minX;
        PLANIMETER.maxX = level.boundaries.maxX;
        PLANIMETER.minY = level.boundaries.minY;
        PLANIMETER.maxY = level.boundaries.maxY;

        PLANIMETER.velocityX = 0;
        PLANIMETER.velocityY = 0;
    }

    // Reset displayed area
    const areaElement = document.getElementById("currentArea");

    if (areaElement) {
        areaElement.textContent = "0.00";
    }

    console.log(
        "Loaded Level " + levelNumber + ": " + level.name
    );

    return true;
}

function getCurrentLevelMap() {
    return LEVEL_MAPS[currentLevel] || LEVEL_MAPS[1];
}

function getLevelNodes(levelNumber = currentLevel) {
    const level = LEVEL_MAPS[levelNumber];

    return level ? level.nodes : [];
}

console.log("Hydra Planimeter Part 21: Level 2 Map Ready!");
