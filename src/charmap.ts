import { CharmapEntry, LanguageEntry, LanguageStat } from "./types";
import { RenderConfig } from "./types";

// map user languages to unique chars
function mapLanguagesToChars(stats: LanguageStat[], config: RenderConfig): CharmapEntry[] {
    const charMap: CharmapEntry[] = [];
    // sort languages by bytes descending
    stats.sort((a, b) => b.bytes - a.bytes);

    for (let i = 0; i < stats.length; i++) {
        // assign symbol from pool to each language, fallback to '?' if pool runs out
        const char = config.symbolPool[i] ?? [' ']
        charMap.push({ language: stats[i].name, ramp: config.symbolPool[i] ?? [' '] });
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
            ramp: charEntry?.ramp ?? [' ']
        };
    });
}

export { mapLanguagesToChars, buildLanguageEntries };