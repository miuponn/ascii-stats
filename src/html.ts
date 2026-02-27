import { CharGrid, RenderConfig } from "./types";

// standalone html for display stufffff
function buildHTML(charGrid: CharGrid, config: RenderConfig): string {
    const { fontSize, fontFamily, textColor, animDuration } = config;
    const charW = fontSize * 0.55;
    const lineH = fontSize * 1.2;
    // actual dims (aspect ratio preserved)
    const gridPxW = Math.ceil(charGrid.width * charW);
    const gridPxH = Math.ceil(charGrid.height * lineH);

    const layerData = JSON.stringify(charGrid.layers.map(l => ({
        name: l.name,
        pct: l.percentage,
        threshold: l.cumThreshold,
        cells: l.cells.map(c => [c.x, c.y, c.char]),
    })));

    return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>github stats</title>
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{background:#fff;color:#111;font-family:monospace;display:flex;flex-direction:column;align-items:center;padding:48px 24px;min-height:100vh}
  #grid{
    white-space:pre;
    font-family:${fontFamily};
    font-size:${fontSize}px;
    line-height:${lineH}px;
    letter-spacing:0;
    color:${textColor};
    width:${gridPxW}px;
    height:${gridPxH}px;
    overflow:hidden;
    cursor:default;
  }
  #ctrl{margin-top:28px;width:${gridPxW}px}
  #slider{
    width:100%;appearance:none;-webkit-appearance:none;
    height:1px;background:#111;outline:none;cursor:pointer;display:block;
  }
  #slider::-webkit-slider-thumb{appearance:none;width:10px;height:10px;background:#111;border-radius:50%}
  #slider::-moz-range-thumb{width:10px;height:10px;background:#111;border:none;border-radius:50%}
  #toggle{
    background:none;border:none;cursor:pointer;
    font-size:11px;color:#111;padding:0;line-height:1;
    font-family:monospace;opacity:0.5;display:block;margin-top:10px;
  }
  #toggle:hover{opacity:1}
  #langs{position:relative;height:36px;margin-top:10px;overflow:visible}
  .ll{position:absolute;text-align:center;font-size:9px;line-height:1.4;color:#bbb;transition:color 0.15s;white-space:nowrap}
  .ll b{display:block;color:#bbb;font-weight:600;transition:color 0.15s}
  .ll.active{color:#111}
  .ll.active b{color:#111}
</style>
</head>
<body>
<pre id="grid"></pre>
<div id="ctrl">
  <input type="range" id="slider" min="0" max="100" step="0.1" value="0">
  <div id="langs"></div>
  <button id="toggle" title="play/pause">▶</button>
</div>
<script>
const layers = ${layerData};
const W = ${charGrid.width};
const H = ${charGrid.height};
const DUR = ${animDuration}; // seconds, matches SVG anim

function render(val) {
  const grid = Array.from({length:H}, () => new Array(W).fill(' '));
  for (const l of layers) {
    if (l.threshold < val) {
      for (const [x,y,c] of l.cells) grid[y][x] = c;
    }
  }
  return grid.map(r => r.join('')).join('\\n');
}

const gridEl  = document.getElementById('grid');
const slider   = document.getElementById('slider');
const langsEl  = document.getElementById('langs');
const toggleBtn = document.getElementById('toggle');

langsEl.innerHTML = layers.map((l, i) => {
  const tx = i === 0 ? '0%' : i === layers.length - 1 ? '-100%' : '-50%';
  return \`<div class="ll" style="left:\${l.threshold}%;transform:translateX(\${tx})"><b>\${l.name}</b>\${l.pct.toFixed(1)}%</div>\`;
}).join('');

const labelEls = Array.from(langsEl.children);

// highlight the most recently revealed language label
function setActive(val) {
  let activeIdx = -1;
  for (let i = 0; i < layers.length; i++) {
    if (layers[i].threshold < val) activeIdx = i;
  }
  labelEls.forEach((el, i) => el.classList.toggle('active', i === activeIdx));
}

let offset = 0;
let lastTs = null;
let playing = true;

function setToggleIcon() { toggleBtn.textContent = playing ? '⏸' : '▶'; }
setToggleIcon();

toggleBtn.addEventListener('click', () => {
  playing = !playing;
  if (playing) offset = (parseFloat(slider.value) / 100) * DUR;
  setToggleIcon();
});

function tick(ts) {
  if (playing) {
    if (lastTs !== null) offset += (ts - lastTs) / 1000;
    lastTs = ts;
    const val = (offset % DUR) / DUR * 100;
    slider.value = val;
    gridEl.textContent = render(val);
    setActive(val);
  } else {
    lastTs = null;
  }
  requestAnimationFrame(tick);
}

// manual drag while paused
slider.addEventListener('input', () => {
  if (!playing) {
    const val = parseFloat(slider.value);
    gridEl.textContent = render(val);
    setActive(val);
  }
});

gridEl.textContent = render(0);
requestAnimationFrame(tick);
</script>
</body>
</html>`;
}

export { buildHTML };
