import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const root = path.resolve(fileURLToPath(new URL('..', import.meta.url)));
const res = path.join(root, 'android', 'app', 'src', 'main', 'res');
const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const leaf = `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
  <rect width="64" height="64" rx="18" fill="#166534"/>
  <path d="M18 46c0-15 11-26 30-28-1 17-10 29-26 32" fill="#facc15"/>
  <path d="M18 48c8-10 15-17 28-24" stroke="#14532d" stroke-width="3.5" stroke-linecap="round"/>
</svg>`;

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: 'new',
  args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none'],
});

async function render(html, width, height, file, { transparent = false } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.setContent(`<style>
    *{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}
    .wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center}
  </style>${html}`, { waitUntil: 'load' });
  await page.screenshot({ path: file, omitBackground: transparent });
  await page.close();
}

const iconHtml = (size) => `<div class="wrap">
  <div style="width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.22)}px;overflow:hidden;box-shadow:0 ${size * 0.06}px ${size * 0.14}px rgba(0,0,0,.18)">
    ${leaf}
  </div>
</div>`;

const mipmaps = [
  ['mdpi', 48],
  ['hdpi', 72],
  ['xhdpi', 96],
  ['xxhdpi', 144],
  ['xxxhdpi', 192],
];

for (const [density, size] of mipmaps) {
  const dir = path.join(res, `mipmap-${density}`);
  fs.mkdirSync(dir, { recursive: true });
  await render(iconHtml(size), size, size, path.join(dir, 'ic_launcher.png'), { transparent: true });
  await render(iconHtml(size), size, size, path.join(dir, 'ic_launcher_round.png'), { transparent: true });
}

const splashHtml = (width, height) => {
  const side = Math.min(width, height);
  const logo = Math.round(side * 0.23);
  const title = Math.max(16, Math.round(side * 0.075));
  return `<div class="wrap" style="
    background:
      radial-gradient(${side * 0.85}px ${side * 0.5}px at 80% 8%, rgba(250,204,21,.26), transparent 62%),
      radial-gradient(${side * 0.7}px ${side * 0.55}px at 4% 100%, rgba(132,204,22,.28), transparent 64%),
      linear-gradient(145deg,#14532d 0%,#166534 52%,#0d3b20 100%);
    flex-direction:column;gap:${Math.round(side * 0.035)}px;position:relative">
    <div style="position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.13) 1px,transparent 1px);background-size:22px 22px;mask-image:linear-gradient(120deg,rgba(0,0,0,.4),transparent 60%)"></div>
    <div style="width:${logo}px;height:${logo}px;border-radius:${Math.round(logo * 0.28)}px;overflow:hidden;box-shadow:0 ${Math.round(side * 0.03)}px ${Math.round(side * 0.08)}px rgba(0,0,0,.28);position:relative;z-index:1">
      ${leaf}
    </div>
    <div style="font-family:Arial,sans-serif;font-weight:800;font-size:${title}px;letter-spacing:-.04em;color:#f8fafc;position:relative;z-index:1">AgroAcopio</div>
    <div style="font-family:Arial,sans-serif;font-size:${Math.round(title * 0.42)}px;color:rgba(240,253,244,.65);position:relative;z-index:1">Entregas, calidad y pagos</div>
  </div>`;
};

const splashes = [
  ['drawable', 480, 320],
  ['drawable-land-mdpi', 480, 320],
  ['drawable-land-hdpi', 800, 480],
  ['drawable-land-xhdpi', 1280, 720],
  ['drawable-land-xxhdpi', 1600, 960],
  ['drawable-land-xxxhdpi', 1920, 1280],
  ['drawable-port-mdpi', 320, 480],
  ['drawable-port-hdpi', 480, 800],
  ['drawable-port-xhdpi', 720, 1280],
  ['drawable-port-xxhdpi', 960, 1600],
  ['drawable-port-xxxhdpi', 1280, 1920],
];

for (const [dirName, width, height] of splashes) {
  const dir = path.join(res, dirName);
  fs.mkdirSync(dir, { recursive: true });
  await render(splashHtml(width, height), width, height, path.join(dir, 'splash.png'));
}

await browser.close();
console.log(`Arte generado en ${res}`);
