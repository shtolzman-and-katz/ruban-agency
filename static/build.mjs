// Сборка статичного прототипа: src/pages/*.html + src/partials → dist/<route>/index.html
// Запуск: node static/build.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, 'src');
const DIST = path.join(ROOT, 'dist');

const THEMES = {
  light: '--color-background: #f8f8f7; --color-foreground: #140700; --color-key: light; --color-mid: #5e5855; --color-html: #f8f8f7;',
  dark: '--color-background: #140700; --color-foreground: #f8f8f7; --color-key: dark; --color-mid: #d0d0c8; --color-html: #140700;',
  alt: '--color-background: #ffffff; --color-foreground: #000000; --color-key: alt; --color-mid: #5e5855; --color-html: #ffffff;',
};

const partial = (name) => fs.readFileSync(path.join(SRC, 'partials', `${name}.html`), 'utf8');

function page({ title, theme, body, mark }) {
  return `<!doctype html>
<html lang="ru" data-theme="${theme}" style="${THEMES[theme]}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${title} — RUBAN</title>
  <link rel="preload" href="/assets/fonts/spectral-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/inter-normal-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/assets/css/fonts.css">
  <link rel="stylesheet" href="/assets/css/main.css">
  <script src="/assets/js/main.js" defer></script>
</head>
<body>
<div id="app">
<div class="root c-layout">
${mark(partial('header'))}
<main class="c-layout">
${body}
</main>
${mark(partial('footer'))}
</div>
</div>
</body>
</html>
`;
}

fs.rmSync(DIST, { recursive: true, force: true });
for (const file of fs.readdirSync(path.join(SRC, 'pages'))) {
  const raw = fs.readFileSync(path.join(SRC, 'pages', file), 'utf8');
  const meta = raw.match(/<!--\s*title:\s*(.+?)\s*\|\s*theme:\s*(\w+)\s*\|\s*route:\s*(\S+)\s*-->/);
  if (!meta) throw new Error(`Нет шапки-комментария в ${file}`);
  const [, title, theme, route] = meta;
  const body = raw.slice(meta[0].length);
  // Подсветка текущего раздела в меню и подвале (у Collins это router-link-exact-active)
  const mark = (html) => html.replace(/<a href="([^"]+)" class="c-(menu|footer)">/g, (m, href, c) => href === route ? `<a href="${href}" class="router-link-exact-active c-${c}" aria-current="page">` : m);
  const out = path.join(DIST, route, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page({ title, theme, body, mark }));
  console.log(`${route.padEnd(32)} ← ${file}`);
}
fs.cpSync(path.join(ROOT, 'assets'), path.join(DIST, 'assets'), { recursive: true });
