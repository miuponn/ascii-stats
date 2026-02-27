import path from 'path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { fetchLanguageStats } from '../src/github';
import { mapLanguagesByFrequency } from '../src/charmap';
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
    const maskPath = path.join(__dirname, '../src/assets/mask.png');
    const [rawStats, mask] = await Promise.all([
        fetchLanguageStats(username),
        loadMask(maskPath, DEFAULT_CONFIG)
    ]);
    rawStats.sort((a, b) => b.bytes - a.bytes);
    const totalBytes = rawStats.reduce((sum, s) => sum + s.bytes, 0);
    const filtered = rawStats.filter(s => (s.bytes / totalBytes) * 100 >= MIN_PERCENT).slice(0, MAX_LANGUAGES);
    const entries = mapLanguagesByFrequency(mask, filtered, DEFAULT_CONFIG);
    const canvas = renderCanvas(mask, DEFAULT_CONFIG);
    const svg = buildSVG(canvas, entries, DEFAULT_CONFIG);
    res.setHeader('Content-Type', 'image/svg+xml');
    res.send(svg);
}

