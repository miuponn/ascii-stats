import { Jimp } from "jimp";
import { Mask, RenderConfig } from "./types";

const MAX_WIDTH_PX = 600; // max width of mask in pixels
const MAX_HEIGHT_PX = 600; // max height of mask in pixels

// load mask image and convert to grayscale (0-255) density map
async function loadMask(filePath: string, config: RenderConfig): Promise<Mask> {
    const image = await Jimp.read(filePath);
    // scale image to fit max dimensions + preserve aspect ratio
    const cellSize = config.fontSize + config.charSpacing;
    const maxCols = Math.floor(MAX_WIDTH_PX / cellSize);
    const maxRows = Math.floor(MAX_HEIGHT_PX / cellSize);
    const scale = Math.min(maxCols / image.width, maxRows / image.height);
    const newWidth = Math.floor(image.width * scale);
    const newHeight = Math.floor(image.height * scale);

    image.resize({ w: newWidth, h: newHeight });
    image.greyscale();

    const mask: Mask = [];
    for (let y = 0; y < image.height; y++) {
        const row: number[] = [];
        for (let x = 0; x < image.width; x++) {
            const hex = image.getPixelColor(x, y); // 32-bit int
            const r = (hex >>> 24) & 0xff; // bit shift to extract red channel
            row.push(r);
        }
        mask.push(row);
    }
    // histogram stretching to normalize density
    const minDensity = Math.min(...mask.flat());
    const maxDensity = Math.max(...mask.flat());
    if (maxDensity === minDensity) return mask; // avoid division by zero if image is uniform
    const gamma = config.gamma ?? 1;
    for (let y = 0; y < mask.length; y++) {
        for (let x = 0; x < mask[y].length; x++) {
            if (maxDensity === minDensity) return mask;
            const normalized = (mask[y][x] - minDensity) / (maxDensity - minDensity);
            mask[y][x] = Math.round(Math.pow(normalized, gamma) * 255);
        }
    }
    return mask;
}


export { loadMask };