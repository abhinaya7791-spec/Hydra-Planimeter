
/* =========================================
   HYDRA PLANIMETER
   PART 05 - GRID SYSTEM
========================================= */

const GRID = {
    size: 40,
    columns: 22,
    rows: 13,
    startX: 10,
    startY: 15,
    hoveredCell: null,
    selectedCells: new Set()
};

// Canvas mouse coordinates

function getCanvasMousePosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: (event.clientX - rect.left) * (canvas.width / rect.width),
        y: (event.clientY - rect.top) * (canvas.height / rect.height)
    };
}

// Convert position to grid cell

function getGridCell(x, y) {
    const col = Math.floor((x - GRID.startX) / GRID.size);
    const row = Math.floor((y - GRID.startY) / GRID.size);

    if (
        col < 0 || row < 0 ||
        col >= GRID.columns || row >= GRID.rows
    ) {
        return null;
    }

    return { col, row };
}

// Cell center

function getCellCenter(col, row) {
    return {
        x: GRID.startX + col * GRID.size + GRID.size / 2,
        y: GRID.startY + row * GRID.size + GRID.size / 2
    };
}

// Draw grid

function drawGridSystem() {
    ctx.save();

    for (let row = 0; row < GRID.rows; row++) {
        for (let col = 0; col < GRID.columns; col++) {

            const x = GRID.startX + col * GRID.size;
            const y = GRID.startY + row * GRID.size;
            const key = `${col},${row}`;

            if (GRID.selectedCells.has(key)) {
                ctx.fillStyle = "rgba(34, 225, 190, 0.28)";
                ctx.fillRect(x, y, GRID.size, GRID.size);
            }

            if (
                GRID.hoveredCell &&
                GRID.hoveredCell.col === col &&
                GRID.hoveredCell.row === row
            ) {
                ctx.fillStyle = "rgba(88, 255, 226, 0.25)";
                ctx.fillRect(x, y, GRID.size, GRID.size);

                ctx.strokeStyle = "#7ffff0";
                ctx.lineWidth = 2;
                ctx.strokeRect(
                    x + 1, y + 1,
                    GRID.size - 2, GRID.size - 2
                );
            }

            ctx.strokeStyle = "rgba(105, 220, 225, 0.17)";
            ctx.lineWidth = 1;
            ctx.strokeRect(x, y, GRID.size, GRID.size);
        }
    }

    ctx.restore();
}

// Draw coordinate labels

function drawGridCoordinates() {
    ctx.save();

    ctx.fillStyle = "rgba(155, 239, 232, 0.65)";
    ctx.font = "10px Arial";
    ctx.textAlign = "center";

    for (let col = 0; col < GRID.columns; col++) {
        const x = GRID.startX + col * GRID.size + GRID.size / 2;
        ctx.fillText(col, x, GRID.startY - 4);
    }

    ctx.textAlign = "right";

    for (let row = 0; row < GRID.rows; row++) {
        const y = GRID.startY + row * GRID.size + GRID.size / 2 + 3;
        ctx.fillText(row, GRID.startX - 5, y);
    }

    ctx.restore();
}

// Initialize grid mouse controls

function initializeGridInput() {

    canvas.addEventListener("mousemove", function(event) {
        const mouse = getCanvasMousePosition(event);
        GRID.hoveredCell = getGridCell(mouse.x, mouse.y);
    });

    canvas.addEventListener("mouseleave", function() {
        GRID.hoveredCell = null;
    });
}

// Select cell

function selectGridCell(col, row) {
    if (
        col < 0 || row < 0 ||
        col >= GRID.columns || row >= GRID.rows
    ) {
        return false;
    }

    GRID.selectedCells.add(`${col},${row}`);
    return true;
}

// Deselect cell

function deselectGridCell(col, row) {
    GRID.selectedCells.delete(`${col},${row}`);
}

// Clear selected cells

function clearSelectedCells() {
    GRID.selectedCells.clear();
}

// Calculate area

function calculateGridArea() {
    return GRID.selectedCells.size;
}

// Total grid area

function getTotalGridArea() {
    return GRID.columns * GRID.rows;
}

// Selected coordinates

function getSelectedCellCoordinates() {
    return Array.from(GRID.selectedCells).map(key => {
        const [col, row] = key.split(",").map(Number);
        return { col, row };
    });
}

// Reset grid

function resetGrid() {
    GRID.hoveredCell = null;
    GRID.selectedCells.clear();
}

console.log("Hydra Planimeter Grid System Ready!");
document.addEventListener("DOMContentLoaded", function() {
    initializeGridInput();
});