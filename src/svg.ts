import { LanguageEntry, RenderConfig, RenderedCanvas } from "./types";

const escapeXml = (str: string) => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

function buildSVG(canvas: RenderedCanvas, stats: LanguageEntry[], config:RenderConfig): string {
    // calculate canvas dimensions based on char grid and font size 
    const canvasWidth = canvas.cols * (config.fontSize + config.charSpacing);
    const canvasHeight = canvas.rows * (config.fontSize + config.charSpacing);

    // calculate legend column width based on font size and spacing + max columns that fit in canvas width
    const maxEntryLen = Math.max(...stats.map(s => `${s.char} ${s.name} (${s.percentage.toFixed(1)}%)`.length));
    const colWidth = Math.ceil(maxEntryLen * config.fontSize * 0.6) + config.padding
    const maxCols = Math.floor(canvasWidth / colWidth);

    // calculate legend dimensions based on number of languages and font size
    const legendRows = Math.ceil(stats.length / maxCols);
    const legendHeight = legendRows * config.fontSize * 2 // height of legend area based on number of rows needed

    // total SVG dimensions include canvas + legend + padding
    const totalHeight = canvasHeight + legendHeight + config.padding * 2;
    const totalWidth = canvasWidth + config.padding * 2;

    // calculate cell size for positioning chars
    const cellSize = config.fontSize + config.charSpacing;

    // build SVG elements
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${totalWidth}" height="${totalHeight}">
        <rect width="100%" height="100%" fill="${config.backgroundColor}" rx="${config.borderRadius}" />`; // background
    // populate cells of canvas with chars
    for (let row = 0; row < canvas.rows; row++) {
        for (let col = 0; col < canvas.cols; col++) {
            svg += `<text x="${config.padding + col * cellSize}" y="${config.padding + (row + 1) * cellSize}" font-family="${config.fontFamily}" font-size="${config.fontSize}" fill="${config.textColor}">${canvas.grid[row][col]}</text>`;
        }
    }
    const legendY = canvasHeight + config.padding * 2;
    const legendTotalWidth = Math.min(stats.length, maxCols) * colWidth;
    const legendOffsetX = (totalWidth - legendTotalWidth) / 2;
    for (let i = 0; i < stats.length; i++) {
        const currentCol = i % maxCols;
        const currentRow = Math.floor(i / maxCols);
        const x = legendOffsetX + currentCol * colWidth;
        const y = legendY + currentRow * (config.fontSize * 2);
        svg += `<text x="${x}" y="${y}" font-family="${config.fontFamily}" font-size="${config.fontSize}" fill="${config.textColor}">${escapeXml(stats[i].char)} ${escapeXml(stats[i].name)} (${stats[i].percentage.toFixed(1)}%)</text>`;
    } 
    svg += `</svg>`;
    return svg;
}

export { buildSVG };