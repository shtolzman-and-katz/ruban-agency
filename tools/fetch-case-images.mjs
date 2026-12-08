// Скачивает картинки кейсов со страниц shik.agency/project/<slug>/ в static/assets/img/cases/<slug>/
// и записывает список в wp-theme/ruban/inc/cases.json (поле images: файл, размеры, во всю ширину или в половину).
// Нужен Playwright: npx playwright install chromium. Картинки ужимаются до 1600 px утилитой sips (macOS).
// Запуск: node tools/fetch-case-images.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import { chromium } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const JSON_PATH = path.join(ROOT, 'wp-theme/ruban/inc/cases.json');
const OUT = path.join(ROOT, 'static/assets/img/cases');
const SOURCE = { ugmk: 'ygmk' }; // slug на shik.agency, если отличается
const MAX = 12; // картинок на кейс

const cases = JSON.parse(fs.readFileSync(JSON_PATH, 'utf8'));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });

for (const c of cases) {
  const src = SOURCE[c.slug] || c.slug;
  await p.goto(`https://shik.agency/project/${src}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await p.waitForTimeout(2500);
  for (let i = 0; i < 20; i++) { await p.mouse.wheel(0, 1200); await p.waitForTimeout(150); }
  // Картинки самого кейса: до блока «похожие проекты» (там карточки 440 px шириной)
  const imgs = await p.evaluate(() => [...document.querySelectorAll('img')]
    .map((el) => ({ url: el.currentSrc || el.src, w: Math.round(el.getBoundingClientRect().width), nw: el.naturalWidth, nh: el.naturalHeight }))
    .filter((x) => x.w >= 600 && x.nw > 0 && /\.jpe?g/i.test(x.url) && x.url.includes('/wp-content/uploads/')));
  const seen = new Set();
  const list = imgs.filter((x) => (seen.has(x.url) ? false : seen.add(x.url))).slice(0, MAX);
  const dir = path.join(OUT, c.slug);
  fs.mkdirSync(dir, { recursive: true });
  c.images = [];
  for (const [i, x] of list.entries()) {
    const file = `${String(i + 1).padStart(2, '0')}.jpg`;
    const res = await fetch(x.url);
    if (!res.ok) { console.log('skip', x.url, res.status); continue; }
    fs.writeFileSync(path.join(dir, file), Buffer.from(await res.arrayBuffer()));
    execFileSync('sips', ['-Z', '1600', '-s', 'formatOptions', '80', path.join(dir, file)], { stdio: 'ignore' });
    const info = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', path.join(dir, file)]).toString();
    const w = +info.match(/pixelWidth: (\d+)/)[1];
    const h = +info.match(/pixelHeight: (\d+)/)[1];
    c.images.push({ file, w, h, full: x.w >= 1000 });
  }
  console.log(c.slug, c.images.length, 'images');
}
await b.close();
fs.writeFileSync(JSON_PATH, JSON.stringify(cases, null, 2) + '\n');
