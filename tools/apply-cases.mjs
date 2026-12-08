// Переносит кейсы из wp-theme/ruban/inc/cases.json в статичный прототип:
// полка на главной, страница «Кейсы», логотипы на странице программы,
// страница кейса (заполняется кейсом SHOWCASE) и блок «Другие кейсы».
// Запуск: node tools/apply-cases.mjs, затем npm run build && npm run theme
import fs from 'fs';
import { parseHTML } from 'linkedom';
import { carouselAsset, exploreImg, sheetItem, coverImg, staticImage } from './case-markup.mjs';

const SHOWCASE = 'golos-domokratiya';
const cases = JSON.parse(fs.readFileSync('wp-theme/ruban/inc/cases.json', 'utf8'));
const href = (c) => `/case-studies/${c.slug}/`;
const imgs = (c) => (c.images || []).map((i) => staticImage(c.slug, i));
const cover = (c) => imgs(c)[0]?.src;
const intro = (c, n = 220) => { const t = c.content.join(' '); return t.length <= n ? t : t.slice(0, n).trimEnd() + '...'; };

function edit(file, fn) {
  const src = fs.readFileSync(file, 'utf8');
  const meta = src.match(/^<!--[\s\S]*?-->\s*/)[0];
  const { document: d } = parseHTML(`<!doctype html><html><body>${src.slice(meta.length)}</body></html>`);
  const newMeta = fn(d) || meta;
  fs.writeFileSync(file, newMeta + d.body.innerHTML);
}

// Оставить n копий: лишние удалить, недостающие склонировать с последнего
function fit(items, n) {
  if (!items.length) return [];
  items.slice(n).forEach((el) => el.remove());
  const out = items.slice(0, n);
  while (out.length < n) { const c = out[out.length - 1].cloneNode(true); out[out.length - 1].after(c); out.push(c); }
  return out;
}

// Карточка на полке
function card(el, c) {
  el.querySelectorAll('.comingsoon').forEach((x) => x.remove());
  const a = el.querySelector('a');
  a.setAttribute('href', href(c));
  a.querySelector('span').textContent = c.title;
  const ph = el.querySelector('.card__cover');
  if (ph && cover(c)) ph.outerHTML = coverImg(cover(c), 'card__cover c-case-card');
}

edit('static/src/pages/home.html', (d) => {
  fit([...d.querySelectorAll('section.case-studies .card.case-study-card')], cases.length).forEach((el, i) => card(el, cases[i]));
});

edit('static/src/pages/cases.html', (d) => {
  const ratios = ['0.6666666666666666', '0.75', '0.8'];
  fit([...d.querySelectorAll('.shelf > .card')], cases.length).forEach((el, i) => {
    // Первая карточка Collins — «Скоро» с видео-превью; заменяем её простой обложкой
    const inner = el.querySelector('.card__inner');
    if (!inner.querySelector(':scope > .ph.card__cover')) {
      const p = inner.querySelector('p:last-of-type');
      inner.innerHTML = '<div class="ph card__cover c-case-card" role="img"></div>';
      inner.append(p);
    }
    el.setAttribute('style', `--index:${i};--card-ratio:${ratios[i % 3]};`);
    card(el, cases[i]);
  });
});

edit('static/src/pages/program.html', (d) => {
  // Логотипы «Кто уже использовал» и ссылки в слайдере историй
  d.querySelectorAll('.logo-marks dd').forEach((dd, i) => {
    const c = cases[i % cases.length];
    dd.querySelector('a').setAttribute('href', href(c));
    dd.querySelector('.tooltip span').textContent = c.title;
  });
  d.querySelectorAll('.story-link').forEach((a, i) => {
    const c = cases[i % cases.length];
    a.setAttribute('href', href(c));
    a.querySelector('span').textContent = c.title;
  });
});

edit('static/src/pages/case.html', (d) => {
  const c = cases.find((x) => x.slug === SHOWCASE);
  const others = cases.filter((x) => x !== c).slice(0, 5);
  d.querySelector('h1').textContent = c.title;
  d.querySelector('hgroup .excerpt').textContent = c.excerpt;
  for (const div of [...d.querySelectorAll('section.meta dl > div')]) {
    const label = div.querySelector('dt').textContent.trim();
    const dd = div.querySelector('dd');
    if (label === 'Программа') {
      const lis = fit([...dd.querySelectorAll('li')], c.program.split(',').length);
      c.program.split(',').forEach((p, i) => { const a = lis[i].querySelector('a'); a.textContent = p.trim(); a.setAttribute('href', '/programs/'); });
    } else if (label === 'Отрасль') {
      dd.textContent = c.industry;
    } else if (label === 'Стадия') {
      if (c.stage) dd.textContent = c.stage; else div.remove();
    }
  }
  const fill = d.querySelector('section.story .text-scroll-fill span');
  if (fill) fill.textContent = intro(c);
  const body = d.querySelector('dialog.storysheet .storysheet__body');
  if (body) body.innerHTML = c.content.map((p) => `<p>${p.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`).join('');
  const credits = d.querySelector('.storysheet__credits');
  if (credits) {
    const rows = fit([...credits.querySelectorAll(':scope > div')], c.team.length);
    c.team.forEach(([role, names], i) => {
      rows[i].querySelector('dt').textContent = role;
      const ddEl = rows[i].querySelector('dd');
      const spans = fit([...ddEl.querySelectorAll('span')], names.split(',').length);
      names.split(',').forEach((n, j) => { spans[j].textContent = n.trim(); });
    });
  }
  const impact = d.querySelector('section.impact');
  if (impact) {
    const numbered = [...impact.querySelectorAll('article.impact-card')].filter((a) => a.querySelector('.impact-card__impact p'));
    [...impact.querySelectorAll('article.impact-card')].filter((a) => !numbered.includes(a)).forEach((a) => a.remove());
    fit(numbered, c.results.length).forEach((a, i) => {
      const [v, t, x] = c.results[i];
      a.querySelector('.impact-card__impact p').textContent = v;
      a.querySelector('.impact-card__title').textContent = t;
      a.querySelector('.impact-card__excerpt').textContent = x;
    });
  }
  d.querySelectorAll('[href="/case-studies/redwingshoes/"]').forEach((a) => a.setAttribute('href', href(c)));
  const slides = fit([...d.querySelectorAll('.flipbook .slide')], others.length);
  slides.forEach((s, i) => { const a = s.querySelector('a'); a.setAttribute('href', href(others[i])); a.querySelector('p').textContent = others[i].title; });
  const stack = fit([...d.querySelectorAll('.flipbook .stack .card')], others.length);
  stack.forEach((s, i) => {
    s.querySelector('.card__title').textContent = others[i].title;
    const box = s.querySelector('.card__cover');
    if (box && cover(others[i])) box.innerHTML = coverImg(cover(others[i]), 'c-flipbook');
  });
  // Галерея: лента, карточка «Открыть галерею», шторка
  const g = imgs(c);
  if (g.length) {
    const assets = [...d.querySelectorAll('section.gallery .carousel > .asset')];
    assets[0].insertAdjacentHTML('beforebegin', g.slice(0, 4).map(carouselAsset).join(''));
    assets.forEach((a) => a.remove());
    const stackEl = d.querySelector('.explore-gallery__stack');
    stackEl.innerHTML = [4, 5, 6].map((k) => exploreImg(g[k % g.length])).join('');
    d.querySelector('.gallerysheet__content').innerHTML = g.map((im) => sheetItem(im, im.full ? 'gallerysheet__media--full' : '')).join('');
  }
  return `<!-- title: ${c.title} | theme: light | route: ${href(c)} -->\n`;
});

console.log('ok:', cases.map((c) => c.slug).join(', '));
