import { Mask, RenderConfig, RenderedCanvas, LanguageEntry } from "./types";

// const WHITE_THRESHOLD = 250; 

// render the mask to a grid of chars based on density ramp
function renderCanvas(mask: Mask, entries: LanguageEntry[], config: RenderConfig): RenderedCanvas {
    const rows = mask.length;
    const cols = mask[0].length;
    const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(' '));
    const totalCells = rows * cols;
    const sortedEntries = [...entries].sort((a, b) => b.percentage - a.percentage);

    // build flat array mapping cell index -> lang ramp
    const cellRamps: string[][] = [];
    for (const entry of sortedEntries) {
        const count = Math.floor((entry.percentage / 100) * totalCells);
        for (let i = 0; i < count; i++) {
            cellRamps.push(entry.ramp);
        }
    }
    // fill remaining cells w last lang's ramp (rounded)
    while (cellRamps.length < totalCells) {
        cellRamps.push(sortedEntries[sortedEntries.length - 1].ramp);
    }

    // render grid with each cell's ramp
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const cellIndex = y * cols + x;
            const ramp = cellRamps[cellIndex];
            const value = mask[y][x];
            const index = Math.floor((1 - value / 255) * (ramp.length - 1)); // invert density for ramp indexing
            grid[y][x] = ramp[index];
        }
    }
    return { grid, rows, cols };
}

export { renderCanvas };