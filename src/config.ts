import { RenderConfig } from "./types";

// default render config
const DEFAULT_CONFIG: RenderConfig = {
    fontSize: 10, 
    fontFamily: 'monospace',
    textColor: '#000000',
    backgroundColor: 'none',
    borderColor: '#000000',
    borderWidth: 0,
    borderRadius: 6,
    padding: 16,
    charSpacing: 0,
    densityRamp: ' .,:;+*#%@█', // light to dark
    symbolPool: ['█', '▓', '▒', '░', '@', '#', '$', '%', '&', '*', '+','=', '~', '^'],
    showLanguageNames: true,
    showPercentages: true,
}

export { DEFAULT_CONFIG };