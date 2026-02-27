import { CharmapEntry, LanguageEntry, LanguageStat, Mask, RenderConfig } from "./types";

// default symbol pool for density mapping
const SYMBOL_POOL = ['█', '▓', '▒', '░', '@', '#', '$', '%', '&', '*', '+','=', '~', '^']      

// map user languages to unique chars
function mapLanguagesToChars(stats: LanguageStat[]): CharmapEntry[] {
    const charMap: CharmapEntry[] = [];
    // sort languages by bytes descending
    stats.sort((a, b) => b.bytes - a.bytes);

    for (let i = 0; i < stats.length; i++) {
        // assign symbol from pool to each language, fallback to '?' if pool runs out
        const char = SYMBOL_POOL[i] ?? '?';
        charMap.push({ language: stats[i].name, char });
    }
    return charMap;
}

function buildLanguageEntries(stats: LanguageStat[], charmap: CharmapEntry[]): LanguageEntry[] {
    const totalBytes = stats.reduce((sum, stat) => sum + stat.bytes, 0);
    return stats.map(stat => {
        const charEntry = charmap.find(entry => entry.language === stat.name);
        return {
            name: stat.name,
            bytes: stat.bytes,
            percentage: totalBytes > 0 ? (stat.bytes / totalBytes) * 100 : 0,
            char: charEntry?.char ?? '?'
        };
    });
}

// map languages to chars based on frequency matching with char distribution in mask
function mapLanguagesByFrequency(mask: Mask, stats: LanguageStat[], config: RenderConfig): LanguageEntry[] {
    const rampLen = config.densityRamp.length;
    let totalPixels = 0;
    const charCounts = new Map<string, number>();
    for (const row of mask) {
        for (const val of row) {
            const index = Math.floor((1 - val / 255) * (rampLen - 1));
            const char = config.densityRamp[index];
            charCounts.set(char, (charCounts.get(char) ?? 0) + 1);
            totalPixels++;
        }
    }
    const charPct = new Map<string, number>();
    for (const [char, count] of charCounts) {
        charPct.set(char, (count / totalPixels) * 100);
    }
    const sortedStats = [...stats].sort((a, b) => b.bytes - a.bytes);
    const totalBytes = sortedStats.reduce((sum, s) => sum + s.bytes, 0);
    const available = new Map(charPct);
    return sortedStats.map(stat => {
        const langPct = totalBytes > 0 ? (stat.bytes / totalBytes) * 100 : 0;
        let bestChar = '?';
        let bestDiff = Infinity;
        for (const [char, pct] of available) {
            const diff = Math.abs(pct - langPct);
            if (diff < bestDiff) { bestDiff = diff; bestChar = char; }
        }
        available.delete(bestChar);
        return { name: stat.name, bytes: stat.bytes, percentage: langPct, char: bestChar };
    });
}

export { mapLanguagesToChars, buildLanguageEntries, mapLanguagesByFrequency };