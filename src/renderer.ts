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

    return { grid, rows, cols };
}

export { renderCanvas };