import { Mask, RenderConfig, RenderedCanvas, LanguageEntry } from "./types";

// const WHITE_THRESHOLD = 250; 

// render the mask to a grid of chars based on density ramp
function renderCanvas(mask: Mask, config: RenderConfig): RenderedCanvas {
    const rows = mask.length;
    const cols = mask[0].length;
    const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(' '));

    const rampMap = (value: number) => {
        const index = Math.floor((1 - value / 255) * (config.densityRamp.length - 1)); // invert density for ramp indexing
        return config.densityRamp[index];
    }

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            grid[y][x] = rampMap(mask[y][x]);
        }
    }

    /* 
    // build histogram
    const histogram = new Map<number, number>();
    for (const row of mask) {
        for (const value of row) {
            if (value >= WHITE_THRESHOLD) continue; // skip near-white pixels
            histogram.set(value, (histogram.get(value) ?? 0) + 1);
        }
    }
    // sort by frequency descending
    const sortedValues = [...histogram.entries()].sort((a, b) => b[1] - a[1]); 
    const rejectedValues = new Set(sortedValues.slice(0, config.rejectTopN).map(([v]) => v)); // reject top N most common values if configured
    const assignable = sortedValues.filter(([v]) => !rejectedValues.has(v));

    // assign top N values to languages:
    const valueToChar = new Map<number, string>();
    const sortedEntries = [...entries].sort((a, b) => b.percentage - a.percentage); // sort languages by percentage descending
    for (let i = 0; i < Math.min(sortedEntries.length, assignable.length); i++) {
        const primaryValue = assignable[i][0];
        const rampIndex = Math.floor((primaryValue / 255) * (config.densityRamp.length - 1))
        const symbol = config.densityRamp[rampIndex];
        valueToChar.set(primaryValue, symbol); // assign symbol based on density ramp
    }
    // proximity blending for unassigned vals
    const assignedValues = [...valueToChar.keys()];
    for (const [value] of assignable) {
        if (!valueToChar.has(value)) {
            const nearest = assignedValues.reduce((a, b) => Math.abs(b - value) < Math.abs(a - value) ? b : a);
            valueToChar.set(value, valueToChar.get(nearest)!);
        }
    } 
    // fill grid with chars based on
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const val = mask[y][x];
            if (!rejectedValues.has(val)) {
                grid[y][x] = valueToChar.get(val) ?? ' ';
            }
        }
    } */

    return { grid, rows, cols };
}

export { renderCanvas };