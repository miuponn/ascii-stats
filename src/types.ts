
export type LanguageStat = {
    name: string;
    bytes: number;
}

export type LanguageEntry = {
    name: string;
    bytes: number;
    percentage: number;
    char: string;
}

export type Mask = number[][];

export type RenderConfig = {
    fontSize: number;
    fontFamily: string;
    textColor: string;

    backgroundColor: string;
    borderColor: string;
    borderWidth: number;
    borderRadius: number;
    padding: number;

    showLanguageNames: boolean;
    showPercentages: boolean;

    // charSet: 1 | 2 | 3;
    symbolPool: string[];
    charSpacing: number;
    rejectTopN: number;
    densityRamp: string[];
    gamma ?: number;
    // invert: boolean;
    
}

export type CharmapEntry = {
    language: string;
    char: string;
}

export type RenderedCanvas = {
    grid: string[][];
    rows: number;
    cols: number;
}