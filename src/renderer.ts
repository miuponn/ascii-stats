import { Mask, RenderConfig, RenderedCanvas } from "./types";

// render the mask to a grid of chars based on density ramp
function renderCanvas(mask: Mask, config: RenderConfig): RenderedCanvas {
    const rows = mask.length;
    const cols = mask[0].length;
    const grid: string[][] = Array.from({ length: rows }, () => Array(cols).fill(' '));

    // create density ramp mapping (0-255) to chars
    const rampLength = config.densityRamp.length;
    const rampMap = (value: number) => {
        const index = Math.floor((1 - value / 255) * (rampLength - 1)); // invert value so higher density maps to "darker" char
        return config.densityRamp[index];
    };

    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            grid[y][x] = rampMap(mask[y][x]);
        }
    }

    return { grid, rows, cols };
}

export { renderCanvas };