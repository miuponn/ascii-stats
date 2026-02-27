import { RenderConfig } from "./types";

// default render config
const DEFAULT_CONFIG: RenderConfig = {
    fontSize: 7, 
    fontFamily: 'monospace',
    textColor: '#000000',
    backgroundColor: 'none',
    borderColor: '#000000',
    borderWidth: 0,
    borderRadius: 6,
    padding: 16,
    charSpacing: 0,
    rejectTopN: 0,
    // invert: false,
    densityRamp: [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'],
    symbolPool: ['█', '▓', '▒', '░', '@', '#', '$', '%', '&', '*', '+','=', '~', '^'],
    showLanguageNames: true,
    showPercentages: true,
    gamma: 1.8,
}

export { DEFAULT_CONFIG };