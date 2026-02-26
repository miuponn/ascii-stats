import { CharmapEntry, LanguageEntry, LanguageStat } from "./types";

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

export { mapLanguagesToChars, buildLanguageEntries };