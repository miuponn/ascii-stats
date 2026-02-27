import path from 'path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchLanguageStats } from '../src/github';
import { mapLanguagesToChars, buildLanguageEntries } from '../src/charmap';
import { loadMask } from '../src/mask';
import { renderCanvas } from '../src/renderer';
import { buildSVG } from '../src/svg';
import { DEFAULT_CONFIG } from '../src/config';

const MAX_LANGUAGES = 8;
const MIN_PERCENT = 1.0;

// API route handler for fetching GitHub language stats, rendering ASCII art, and returning SVG
export default async function handler(req: VercelRequest, res: VercelResponse) {
    const username = req.query.username as string;
    if (!username) {
        return res.status(400).send('Missing username');
    }
    const maskPath = path.join(__dirname, '../src/assets/mask.png'); // path to mask image
    const [entries, mask] = await Promise.all([
        fetchLanguageStats(username).then(stats => {
            stats.sort((a, b) => b.bytes - a.bytes);
            const totalBytes = stats.reduce((sum, stat) => sum + stat.bytes, 0);
            const filtered = stats.filter(stat => (stat.bytes / totalBytes) * 100 >= MIN_PERCENT)
                                  .slice(0, MAX_LANGUAGES);
            const charmap = mapLanguagesToChars(filtered, DEFAULT_CONFIG);
            return buildLanguageEntries(filtered, charmap);
        }),
        loadMask(maskPath, DEFAULT_CONFIG)
    ]);
    const canvas = renderCanvas(mask, entries, DEFAULT_CONFIG);
    const svg = buildSVG(canvas, entries, DEFAULT_CONFIG);
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
}

