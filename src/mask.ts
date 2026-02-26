import { Jimp } from "jimp";
import { Mask } from "./types";

const MAX_COLS = 50; // max width of mask in chars
const MAX_ROWS = 30;

// load mask image and convert to grayscale (0-255) density map
async function loadMask(filePath: string): Promise<Mask> {
    const image = await Jimp.read(filePath);
    // scale image to fit max dimensions + preserve aspect ratio
    const scale = Math.min(MAX_COLS / image.width, MAX_ROWS / image.height);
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
    for (let y = 0; y < mask.length; y++) {
        for (let x = 0; x < mask[y].length; x++) {
            if (maxDensity === minDensity) return mask; // avoid division by zero if image is uniform
            mask[y][x] = Math.round((mask[y][x] - minDensity) / (maxDensity - minDensity) * 255);
        }
    }
    return mask;
}


export { loadMask };