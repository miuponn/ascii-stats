import path from 'path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchLanguageStats } from '../src/github';
import { mapLanguagesToChars, buildLanguageEntries } from '../src/charmap';
import { loadMask } from '../src/mask';
import { renderCanvas } from '../src/renderer';
import { buildSVG } from '../src/svg';
import { DEFAULT_CONFIG } from '../src/config';

// API route handler for fetching GitHub language stats, rendering ASCII art, and returning SVG
export default async function handler(req: VercelRequest, res: VercelResponse) {
    const username = req.query.username as string;
    if (!username) {
        return res.status(400).send('Missing username');
    }
    const maskPath = path.join(__dirname, '../src/assets/mask.png'); // path to mask image
    const [entries, mask] = await Promise.all([
        fetchLanguageStats(username).then(stats => {
            const charmap = mapLanguagesToChars(stats);
            return buildLanguageEntries(stats, charmap);
        }),
        loadMask(maskPath)
    ]);
    const canvas = renderCanvas(mask, DEFAULT_CONFIG);
    const svg = buildSVG(canvas, entries, DEFAULT_CONFIG);
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
}

