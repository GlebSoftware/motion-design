// Builds review images (contact sheets, onion skins, comparisons, charts) by laying
// screenshots out in a throwaway browser page and screenshotting that page.
// Doing it in the browser keeps labels crisp and needs no image libraries or fonts setup.
// The output format follows the file name: .jpg/.jpeg writes JPEG (quality 85 unless given), anything else PNG.
// Review sheets go out as JPEG at 1600 px wide or less: a 12-frame PNG sheet runs 5 to 10 MB, the JPEG about 0.5 MB,
// and every sheet gets read back into an agent's context.

const CSS = `
  * { box-sizing: border-box; margin: 0; }
  body { background: #161616; color: #e8e6e1; font: 500 13px/1.3 ui-monospace, 'Cascadia Mono', Consolas, monospace; padding: 14px; }
  h1 { font-size: 14px; font-weight: 600; margin-bottom: 10px; color: #fff; }
  h1 span { color: #9a968e; font-weight: 500; }
  .grid { display: grid; gap: 10px; }
  figure { background: #0c0c0c; border-radius: 4px; overflow: hidden; }
  figure img { display: block; width: 100%; height: auto; }
  figcaption { padding: 5px 8px; display: flex; flex-wrap: wrap; justify-content: space-between; color: #c9c5bd; }
  figcaption b { color: #fff; }
  figcaption .should { flex-basis: 100%; margin-top: 3px; color: #e9c58f; font-weight: 400; white-space: normal; }
  .stack { position: relative; }
  .stack img { position: absolute; inset: 0; width: 100%; height: auto; }
  .stack img:first-child { position: relative; }
  .note { margin-top: 8px; color: #9a968e; }
`;

const b64 = (buf) => `data:image/png;base64,${Buffer.from(buf).toString('base64')}`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function shoot(browser, html, width, out, { quality = 85 } = {}) {
  const page = await browser.newPage({ viewport: { width, height: 200 }, deviceScaleFactor: 1 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${html}</body></html>`);
  await page.evaluate(async () => { await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
  const jpeg = /\.jpe?g$/i.test(out);
  await page.screenshot({ path: out, fullPage: true, ...(jpeg ? { type: 'jpeg', quality } : {}) });
  await page.close();
}

// items: [{ png: Buffer, label: 'f 0084', sub: '1.400 s', should?: 'what the viewer should see' }]
// `should` adds a second caption line ("should see ..."), used by named stills. Cells shrink so the sheet stays
// within maxWidth (1600 px by default).
export async function grid(browser, items, { cols = 4, cellWidth = 420, maxWidth = 1600, title = '', note = '', out, quality }) {
  const cell = Math.max(120, Math.min(cellWidth, Math.floor((maxWidth - 28 - (cols - 1) * 10) / cols)));
  const cap = (it) => `<figcaption><b>${it.label}</b><span>${it.sub ?? ''}</span>${it.should ? `<span class="should">should see ${esc(it.should)}</span>` : ''}</figcaption>`;
  const cells = items.map((it) => `<figure><img src="${b64(it.png)}">${cap(it)}</figure>`).join('');
  const width = cols * cell + (cols - 1) * 10 + 28;
  await shoot(browser, `${title ? `<h1>${title}</h1>` : ''}<div class="grid" style="grid-template-columns:repeat(${cols},1fr)">${cells}</div>${note ? `<p class="note">${note}</p>` : ''}`, width, out, { quality });
}

// Onion skin: the first frame solid, the rest layered on top at `opacity`.
// mode 'darken' (light backgrounds) or 'lighten' (dark backgrounds) keeps every pose crisp.
export async function onion(browser, items, { width = 1080, opacity = 0.25, mode = 'normal', title = '', out }) {
  const layers = items.map((it, i) => `<img src="${b64(it.png)}" style="${i ? `opacity:${mode === 'normal' ? opacity : 1};mix-blend-mode:${mode}` : ''}">`).join('');
  await shoot(browser, `${title ? `<h1>${title}</h1>` : ''}<div class="stack">${layers}</div><p class="note">${items.map((i) => i.label).join(' · ')}</p>`, width + 28, out);
}

// Pixel diff of two same-size PNGs, computed in a canvas. Returns stats and a heatmap PNG
// (changed pixels in red over a dimmed grayscale of A).
export async function diff(browser, pngA, pngB, { threshold = 8 } = {}) {
  const page = await browser.newPage();
  const res = await page.evaluate(async ({ a, b, threshold }) => {
    const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
    const [ia, ib] = await Promise.all([load(a), load(b)]);
    const w = ia.width, h = ia.height;
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true });
    x.drawImage(ia, 0, 0); const A = x.getImageData(0, 0, w, h);
    x.clearRect(0, 0, w, h); x.drawImage(ib, 0, 0); const B = x.getImageData(0, 0, w, h);
    const out = x.createImageData(w, h);
    let changed = 0, maxD = 0, sum = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0, p = 0; i < A.data.length; i += 4, p++) {
      const d = Math.max(Math.abs(A.data[i] - B.data[i]), Math.abs(A.data[i + 1] - B.data[i + 1]), Math.abs(A.data[i + 2] - B.data[i + 2]));
      const g = (A.data[i] * 0.3 + A.data[i + 1] * 0.59 + A.data[i + 2] * 0.11) * 0.35;
      sum += d; if (d > maxD) maxD = d;
      if (d > threshold) {
        changed++;
        const px = p % w, py = (p / w) | 0;
        if (px < x0) x0 = px; if (py < y0) y0 = py; if (px > x1) x1 = px; if (py > y1) y1 = py;
        out.data[i] = 255; out.data[i + 1] = 40 + g * 0.3; out.data[i + 2] = 40 + g * 0.3;
      } else { out.data[i] = out.data[i + 1] = out.data[i + 2] = g; }
      out.data[i + 3] = 255;
    }
    x.putImageData(out, 0, 0);
    return {
      width: w, height: h, changed, changedPct: (100 * changed) / (w * h), meanDiff: sum / (w * h), maxDiff: maxD,
      bbox: x1 >= 0 ? { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } : null,
      heatmap: c.toDataURL('image/png'),
    };
  }, { a: b64(pngA), b: b64(pngB), threshold });
  await page.close();
  const heat = Buffer.from(res.heatmap.split(',')[1], 'base64');
  delete res.heatmap;
  return { ...res, heatmap: heat };
}

// Line chart of per-frame series. series: { name: number[] }, one value per frame.
export async function chart(browser, series, { fps = 30, title = '', out, width = 1400, rowHeight = 180, marks = [], start = 0 }) {
  const names = Object.keys(series);
  const N = Math.max(...names.map((n) => series[n].length));
  const W = width - 28, pad = 46;
  const rows = names.map((name) => {
    const v = series[name];
    const lo = Math.min(...v), hi = Math.max(...v), span = hi - lo || 1;
    const X = (i) => pad + (i / Math.max(1, N - 1)) * (W - pad - 10);
    const Y = (val) => 12 + (1 - (val - lo) / span) * (rowHeight - 34);
    const path = v.map((val, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(val).toFixed(1)}`).join('');
    const vel = v.map((val, i) => (i ? val - v[i - 1] : 0));
    const vlo = Math.min(...vel), vhi = Math.max(...vel), vspan = vhi - vlo || 1;
    const VY = (val) => 12 + (1 - (val - vlo) / vspan) * (rowHeight - 34);
    const vpath = vel.map((val, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${VY(val).toFixed(1)}`).join('');
    const ticks = [];
    for (let f = 0; f < N; f += Math.max(1, Math.round(fps / 2))) {
      ticks.push(`<line x1="${X(f)}" x2="${X(f)}" y1="8" y2="${rowHeight - 20}" stroke="#2a2a2a"/><text x="${X(f)}" y="${rowHeight - 6}" fill="#77736c" font-size="10" text-anchor="middle">${f + start}</text>`);
    }
    const markLines = marks.map((f) => `<line x1="${X(f)}" x2="${X(f)}" y1="8" y2="${rowHeight - 20}" stroke="#d97757" stroke-dasharray="3 3"/>`).join('');
    return `<figure style="margin-bottom:10px"><figcaption><b>${name}</b><span>min ${lo.toFixed(2)} · max ${hi.toFixed(2)} · <span style="color:#6aa7ff">velocity (dashed blue)</span></span></figcaption>
      <svg width="${W}" height="${rowHeight}" style="display:block">${ticks.join('')}${markLines}
      <path d="${vpath}" fill="none" stroke="#6aa7ff" stroke-width="1.2" stroke-dasharray="4 3" opacity=".8"/>
      <path d="${path}" fill="none" stroke="#f2efe9" stroke-width="2"/></svg></figure>`;
  }).join('');
  await shoot(browser, `${title ? `<h1>${title}</h1>` : ''}${rows}<p class="note">x axis: frames at ${fps} fps. Straight segments = linear motion. Sharp corners in the white line = dead starts/stops. Smooth velocity humps = eased motion.</p>`, width, out);
}
