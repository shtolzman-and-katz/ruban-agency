// Генератор темы WordPress из статичного прототипа (static/src).
// Запуск: node tools/make-theme.mjs
// Перезаписывает шаблоны в wp-theme/ruban. После перехода на WordPress
// правьте тему напрямую, а генератор больше не запускайте.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseHTML } from 'linkedom';
import { carouselAsset, exploreImg, sheetItem, coverImg } from './case-markup.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'static/src');
const THEME = path.join(ROOT, 'wp-theme/ruban');

// ---------- PHP-вставки через маркеры (linkedom не должен экранировать PHP) ----------
let n = 0;
const php = new Map();
const P = (code) => { const k = `PHPMARK${n++}X`; php.set(k, code); return k; };
const unmark = (s) => s.replace(/PHPMARK\d+X/g, (k) => php.get(k));

const read = (f) => fs.readFileSync(path.join(SRC, f), 'utf8');
const body = (f) => read(f).replace(/^<!--[\s\S]*?-->\s*/, '').replace(/^<!--[\s\S]*?-->\s*/, '');
const dom = (html) => parseHTML(`<!doctype html><html><body>${html}</body></html>`).document;
const html = (doc) => doc.body.innerHTML;

// Все внутренние ссылки → home_url()
function links(doc) {
  doc.querySelectorAll('[href]').forEach((a) => {
    const h = a.getAttribute('href');
    if (h && h.startsWith('/')) a.setAttribute('href', P(`<?php echo esc_url( home_url( '${h}' ) ); ?>`));
  });
}

const esc = (expr) => P(`<?php echo esc_html( ${expr} ); ?>`);
const url = (expr) => P(`<?php echo esc_url( ${expr} ); ?>`);

// Заменить элемент циклом: шаблон берётся из первого элемента, остальные удаляются
function loop(items, { query, setup }) {
  if (!items.length) return;
  const first = items[0];
  items.slice(1).forEach((el) => el.remove());
  setup(first);
  first.before(P(`<?php ${query} while ( $q->have_posts() ) : $q->the_post(); $i = $q->current_post; ?>`));
  first.after(P('<?php endwhile; wp_reset_postdata(); ?>'));
}

// Заглушка-картинка → миниатюра записи, если она есть
function thumb(ph, size = 'large') {
  const cls = (ph.getAttribute('class') || '').replace(/\bph\b/, '').trim();
  ph.before(P(`<?php if ( has_post_thumbnail() ) { the_post_thumbnail( '${size}', array( 'class' => '${cls}' ) ); } else { ?>`));
  ph.after(P('<?php } ?>'));
}

const programItem = (li) => {
  li.querySelector('a').setAttribute('href', url('get_permalink()'));
  li.querySelector('.program__title').textContent = esc('get_the_title()');
  li.querySelector('.program__excerpt').textContent = esc('get_the_excerpt()');
};
const caseCard = (card) => {
  card.setAttribute('style', P(`--index:<?php echo (int) $i; ?>;--card-ratio:<?php echo esc_attr( ruban_card_ratio( $i ) ); ?>;`));
  const a = card.querySelector('a');
  a.setAttribute('href', url('get_permalink()'));
  a.querySelector('span').textContent = esc('get_the_title()');
  const cov = card.querySelector('.card__cover');
  if (cov) cov.replaceWith(caseCover('card__cover c-case-card'));
};
// Обложка кейса: миниатюра или первая картинка галереи, иначе серая плашка
const caseCover = (cls) => P(`<?php $cover = ruban_case_cover(); if ( $cover ) : ?>${coverImg('<?php echo esc_url( $cover ); ?>', cls)}<?php else : ?><div class="ph ${cls}" role="img"></div><?php endif; ?>`);
// Картинка галереи кейса в PHP-цикле: значения из $im
const phpImage = {
  src: "<?php echo esc_url( $im['url'] ); ?>",
  w: "<?php echo (int) $im['w']; ?>",
  h: "<?php echo (int) $im['h']; ?>",
  ratio: "<?php echo esc_attr( $im['w'] / max( 1, $im['h'] ) ); ?>",
  orientation: "<?php echo $im['w'] >= $im['h'] ? 'landscape' : 'portrait'; ?>",
};

const templates = {};
const wrap = (inner, extra = '') => `<?php\n/**\n * ${extra}\n * Сгенерировано из static/src (tools/make-theme.mjs).\n */\nget_header();\n?>\n${inner}\n<?php get_footer();\n`;

// ---------- Главная ----------
{
  const d = dom(body('pages/home.html'));
  links(d);
  loop([...d.querySelectorAll('section.programs .programs-list li')], {
    query: "$q = new WP_Query( array( 'post_type' => 'program', 'posts_per_page' => -1, 'orderby' => 'menu_order', 'order' => 'ASC' ) );",
    setup: programItem,
  });
  loop([...d.querySelectorAll('section.case-studies .card.case-study-card')], {
    query: "$q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => 9, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ) ) );",
    setup: caseCard,
  });
  templates['front-page.php'] = wrap(html(d), 'Главная страница.');
}

// ---------- Все программы (услуги) ----------
{
  const d = dom(body('pages/programs.html'));
  links(d);
  loop([...d.querySelectorAll('section.explore-programs li.program')], {
    query: "$q = new WP_Query( array( 'post_type' => 'program', 'posts_per_page' => -1, 'orderby' => 'menu_order', 'order' => 'ASC' ) );",
    setup: programItem,
  });
  templates['archive-program.php'] = wrap(html(d), 'Все услуги: /uslugi/');
}

// ---------- Программа (услуга) ----------
{
  const d = dom(body('pages/program.html'));
  links(d);
  d.querySelector('.hero h1').textContent = esc('get_the_title()');
  d.querySelector('.hero .excerpt').textContent = esc('get_the_excerpt()');
  const fill = d.querySelector('.meta-story-grid .text-scroll-fill span');
  if (fill) fill.textContent = esc('wp_strip_all_tags( get_the_content() )');

  // ---- Блоки услуги из inc/services.json (ruban_service_list) ----
  // «Для чего»: строки из поля for; добавляем «Срок» и «Стоимость», если заданы
  const forDl = [...d.querySelectorAll('.meta dl')].find((dl) => dl.querySelector('dt')?.textContent.trim() === 'Для чего');
  if (forDl) {
    const dds = [...forDl.querySelectorAll('dd')];
    const ddCls = dds[0].getAttribute('class') || '';
    const dtCls = forDl.querySelector('dt').getAttribute('class') || '';
    dds.forEach((x) => x.remove());
    forDl.append(P(`<?php foreach ( ruban_service_list( 'for' ) as $it ) : ?><dd class="${ddCls}"><?php echo esc_html( $it ); ?></dd><?php endforeach; ?>`));
    forDl.after(P(`<?php $svc = ruban_service(); foreach ( array( 'term' => 'Срок', 'price' => 'Стоимость' ) as $k => $label ) : if ( ! empty( $svc[ $k ] ) ) : ?><dl class="${forDl.getAttribute('class') || ''}"><dt class="${dtCls}"><?php echo esc_html( $label ); ?></dt><dd class="${ddCls}"><?php echo esc_html( $svc[ $k ] ); ?></dd></dl><?php endif; endforeach; ?>`));
  }
  // Секции features: первая — «Состав работ», вторая — «Типичные задачи»; третья (новая) — FAQ
  const featureSecs = [...d.querySelectorAll('section.c-features')];
  const fillFeatures = (sec, key, title, sub, qa = false) => {
    sec.querySelector('h2').textContent = title;
    sec.querySelector('hgroup p').innerHTML = sub;
    const items = [...sec.querySelectorAll('dl > div')];
    const tpl = items[0];
    items.slice(1).forEach((x) => x.remove());
    tpl.querySelector('dt').textContent = esc(qa ? "$it['q']" : "$it['t']");
    tpl.querySelector('dd').textContent = esc(qa ? "$it['a']" : "$it['d']");
    tpl.before(P(`<?php foreach ( ruban_service_list( '${key}' ) as $it ) : ?>`));
    tpl.after(P('<?php endforeach; ?>'));
    sec.before(P(`<?php if ( ruban_service_list( '${key}' ) ) : ?>`));
    sec.after(P('<?php endif; ?>'));
  };
  if (featureSecs.length >= 2) {
    const faq = featureSecs[1].cloneNode(true);
    faq.querySelector('.features').setAttribute('theme', 'light');
    featureSecs[1].after(faq);
    fillFeatures(featureSecs[0], 'features', 'Что входит в работу', 'Состав работ настраиваю под задачу и бюджет.');
    fillFeatures(featureSecs[1], 'challenges', 'С какими задачами приходят', 'Если узнаёте свою ситуацию, обсудим проект.');
    fillFeatures(faq, 'faq', 'Частые вопросы', `Не нашли ответ? <a href="${P("<?php echo esc_url( home_url( '/contacts/' ) ); ?>")}">Напишите мне</a>.`, true);
  }
  // Блок «Результаты» с выдуманными цифрами убираем: выводим только если в услуге есть поле results
  d.querySelector('section.impact')?.remove();
  const explore = d.querySelector('section.explore-programs h2');
  if (explore) explore.textContent = 'Другие услуги';

  loop([...d.querySelectorAll('section.explore-programs li.program')], {
    query: "$q = new WP_Query( array( 'post_type' => 'program', 'posts_per_page' => -1, 'post__not_in' => array( get_the_ID() ), 'orderby' => 'menu_order', 'order' => 'ASC' ) );",
    setup: programItem,
  });
  templates['single-program.php'] = wrap(`<?php the_post(); ?>\n${html(d)}`, 'Страница услуги. Заголовок, подзаголовок (отрывок) и вводный текст (содержимое) из админки; «Для чего», состав работ, задачи, FAQ, срок и цена — из inc/services.json.');
}

// ---------- Все кейсы ----------
{
  const d = dom(body('pages/cases.html'));
  links(d);
  loop([...d.querySelectorAll('.shelf > .card')], {
    query: "$q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => -1, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ) ) );",
    setup: (card) => {
      card.removeAttribute('disabled');
      card.querySelector('.comingsoon')?.remove();
      const cover = card.querySelector('.card__cover');
      if (cover) cover.replaceWith(Object.assign(d.createElement('div'), { className: 'ph card__cover c-case-card' }));
      const p = card.querySelector('p:not(.comingsoon)');
      p.innerHTML = `<a href="#" draggable="false" class="card c-case-card"><span class="c-case-card">x</span></a>`;
      caseCard(card);
    },
  });
  templates['archive-case_study.php'] = wrap(html(d), 'Архив кейсов: /case-studies/.');
}

// ---------- Кейс ----------
{
  const d = dom(body('pages/case.html'));
  links(d);
  d.querySelector('h1').textContent = esc('get_the_title()');
  d.querySelector('hgroup .excerpt').textContent = esc('get_the_excerpt()');
  const fill = d.querySelector('section.story .text-scroll-fill span');
  if (fill) fill.textContent = esc('ruban_intro( get_the_content(), 220 )');
  // Блок Program / Industry / Stage: из произвольных полей case_program, case_industry, case_stage
  const metaDivs = [...d.querySelectorAll('section.meta dl > div')];
  for (const div of metaDivs) {
    const label = div.querySelector('dt').textContent.trim();
    const dd = div.querySelector('dd');
    if (label === 'Программа') {
      const ul = dd.querySelector('ul');
      const liClass = ul.querySelector('li').getAttribute('class') || '';
      const aClass = ul.querySelector('a').getAttribute('class') || '';
      ul.innerHTML = P(`<?php foreach ( ruban_case_programs() as $prog ) : ?><li class="${liClass}"><a href="<?php echo esc_url( $prog['url'] ); ?>" class="${aClass}"><?php echo esc_html( $prog['title'] ); ?></a></li><?php endforeach; ?>`);
      div.before(P('<?php if ( ruban_case_programs() ) : ?>'));
      div.after(P('<?php endif; ?>'));
    } else if (label === 'Отрасль' || label === 'Стадия') {
      const key = label === 'Отрасль' ? 'case_industry' : 'case_stage';
      dd.textContent = esc(`ruban_meta( '${key}' )`);
      // Пустое поле: строка не выводится
      div.before(P(`<?php if ( ruban_meta( '${key}' ) ) : ?>`));
      div.after(P('<?php endif; ?>'));
    }
  }
  const storyBody = d.querySelector('dialog.storysheet .storysheet__body');
  if (storyBody) storyBody.innerHTML = P('<?php the_content(); ?>');
  // Команда проекта: поле case_team («Роль: Имя, Имя»)
  const credits = d.querySelector('.storysheet__credits');
  if (credits) {
    const row = credits.querySelector(':scope > div');
    const [dtC, ddC, spanC] = [row.querySelector('dt'), row.querySelector('dd'), row.querySelector('dd span')].map((e) => e.getAttribute('class') || '');
    credits.innerHTML = P(`<?php foreach ( ruban_case_team() as $row ) : ?><div class="${row.getAttribute('class') || ''}"><dt class="${dtC}"><?php echo esc_html( $row['role'] ); ?></dt><dd class="${ddC}"><?php foreach ( $row['names'] as $name ) : ?><span class="${spanC}"><?php echo esc_html( $name ); ?></span><?php endforeach; ?></dd></div><?php endforeach; ?>`);
  }
  // Результаты: поле case_results («Цифра | Заголовок | Пояснение»). Пустое поле: блок не выводится
  const impact = d.querySelector('section.impact');
  if (impact) {
    const cards = [...impact.querySelectorAll('article.impact-card')];
    const tpl = cards[0];
    cards.slice(1).forEach((c) => c.remove());
    tpl.querySelector('.impact-card__impact p').textContent = esc("$res['value']");
    tpl.querySelector('.impact-card__title').textContent = esc("$res['title']");
    tpl.querySelector('.impact-card__excerpt').textContent = esc("$res['text']");
    tpl.before(P('<?php foreach ( ruban_case_results() as $res ) : ?>'));
    tpl.after(P('<?php endforeach; ?>'));
    impact.before(P('<?php if ( ruban_case_results() ) : ?>'));
    impact.after(P('<?php endif; ?>'));
  }
  loop([...d.querySelectorAll('.flipbook .slide')], {
    query: "$q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => 5, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ), 'post__not_in' => array( get_the_ID() ) ) );",
    setup: (s) => { const a = s.querySelector('a'); a.setAttribute('href', url('get_permalink()')); a.querySelector('p').textContent = esc('get_the_title()'); },
  });
  loop([...d.querySelectorAll('.flipbook .stack .card')], {
    query: "$q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => 5, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ), 'post__not_in' => array( get_the_ID() ) ) );",
    setup: (c) => { c.removeAttribute('style'); c.querySelector('.card__title').textContent = esc('get_the_title()'); const box = c.querySelector('.card__cover'); if (box) box.innerHTML = caseCover('c-flipbook'); },
  });
  // Галерея: картинки из ruban_case_images(). Нет картинок — остаются серые плашки
  {
    const carousel = d.querySelector('section.gallery .carousel');
    const assets = [...carousel.querySelectorAll(':scope > .asset')];
    const phAssets = assets.map((a) => a.outerHTML).join('');
    assets[0].before(P(`<?php $imgs = ruban_case_images(); if ( $imgs ) : foreach ( array_slice( $imgs, 0, 4 ) as $im ) : ?>${carouselAsset(phpImage)}<?php endforeach; else : ?>${phAssets}<?php endif; ?>`));
    assets.forEach((a) => a.remove());
    const stack = d.querySelector('.explore-gallery__stack');
    stack.innerHTML = P(`<?php if ( $imgs ) : foreach ( array( 4, 5, 6 ) as $k ) : $im = $imgs[ $k % count( $imgs ) ]; ?>${exploreImg(phpImage)}<?php endforeach; else : ?>${stack.innerHTML}<?php endif; ?>`);
    const sheet = d.querySelector('.gallerysheet__content');
    sheet.innerHTML = P(`<?php if ( $imgs ) : foreach ( $imgs as $im ) : ?>${sheetItem(phpImage, "<?php echo $im['full'] ? 'gallerysheet__media--full' : ''; ?>")}<?php endforeach; else : ?>${sheet.innerHTML}<?php endif; ?>`);
  }
  templates['single-case_study.php'] = wrap(`<?php the_post(); ?>\n${html(d)}`, 'Страница кейса. Заголовок, подзаголовок (отрывок), текст (содержимое), поля кейса и картинки (ruban_case_images) из админки.');
}

// ---------- Контакты и страницы ----------
{
  const d = dom(body('pages/contacts.html'));
  links(d);
  const form = d.querySelector('.contact-form');
  form.before(P("<?php if ( shortcode_exists( 'contact-form-7' ) && get_option( 'ruban_cf7_id' ) ) { echo do_shortcode( '[contact-form-7 id=\"' . absint( get_option( 'ruban_cf7_id' ) ) . '\" html_class=\"contact-form\"]' ); } else { ?>"));
  form.after(P('<?php } ?>'));
  templates['page-contacts.php'] = wrap(html(d), 'Страница контактов (slug: contacts). Форма: Contact Form 7, если задан ID в опции ruban_cf7_id, иначе статичная форма.');
}
{
  const d = dom(body('pages/privacy.html'));
  links(d);
  d.querySelector('h1').textContent = esc('get_the_title()');
  d.querySelector('.hero .excerpt').textContent = esc('get_the_excerpt()');
  d.querySelector('.hero small').textContent = 'Документы';
  d.querySelector('article.legal').innerHTML = P('<div class="legal__section legal__content"><?php the_content(); ?></div>');
  templates['page.php'] = wrap(`<?php the_post(); ?>\n${html(d)}`, 'Обычная страница (политики и др.): шапка как у программы + текст.');
  templates['index.php'] = templates['page.php'];
}

// ---------- header.php / footer.php ----------
function partial(name) {
  const d = dom(read(`partials/${name}.html`));
  d.querySelectorAll('a[href]').forEach((a) => {
    const h = a.getAttribute('href');
    if (!h.startsWith('/')) return;
    const nav = a.classList.contains('c-menu') || a.classList.contains('c-footer');
    a.setAttribute('href', P(`<?php echo esc_url( home_url( '${h}' ) ); ?>`));
    if (nav && a.textContent.trim()) a.classList.add(P(`<?php ruban_active_class( '${h}' ); ?>`));
  });
  d.querySelectorAll('button.linkBtn[href^="/"]').forEach((b) => b.setAttribute('href', P(`<?php echo esc_url( home_url( '${b.getAttribute('href')}' ) ); ?>`)));
  return html(d);
}
templates['header.php'] = `<?php
/**
 * Шапка сайта. Сгенерировано из static/src/partials/header.html.
 */
?><!doctype html>
<html <?php language_attributes(); ?> data-theme="<?php echo esc_attr( ruban_page_theme() ); ?>" style="<?php echo esc_attr( ruban_theme_vars( ruban_page_theme() ) ); ?>">
<head>
<meta charset="<?php bloginfo( 'charset' ); ?>">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<div id="app">
<div class="root c-layout">
${partial('header')}
<main class="c-layout">
`;
templates['footer.php'] = `</main>
${partial('footer')}
</div>
</div>
<?php wp_footer(); ?>
</body>
</html>
`;

// ---------- запись ----------
for (const [file, content] of Object.entries(templates)) {
  fs.writeFileSync(path.join(THEME, file), unmark(content).replace(/ class=""/g, ''));
  console.log('  ', file);
}
// ассеты
fs.cpSync(path.join(ROOT, 'static/assets'), path.join(THEME, 'assets'), { recursive: true });
console.log('ok');
