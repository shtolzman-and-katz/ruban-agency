// Генератор темы WordPress из статичного прототипа (static/src).
// Запуск: node tools/make-theme.mjs
// Перезаписывает шаблоны в wp-theme/ruban. После перехода на WordPress
// правьте тему напрямую, а генератор больше не запускайте.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { parseHTML } from 'linkedom';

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
  const ph = card.querySelector('.ph'); if (ph) thumb(ph);
};

const templates = {};
const wrap = (inner, extra = '') => `<?php\n/**\n * ${extra}\n * Сгенерировано из static/src (tools/make-theme.mjs).\n */\nget_header();\n?>\n${inner}\n<?php get_footer();\n`;

// ---------- Главная ----------
{
  const d = dom(body('pages/home.html'));
  links(d);
  loop([...d.querySelectorAll('section.programs .programs-list li')], {
    query: "$q = new WP_Query( array( 'post_type' => 'program', 'posts_per_page' => 4, 'orderby' => 'menu_order', 'order' => 'ASC' ) );",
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
  templates['archive-program.php'] = wrap(html(d), 'Архив программ (услуг): /programs/');
}

// ---------- Программа (услуга) ----------
{
  const d = dom(body('pages/program.html'));
  links(d);
  d.querySelector('.hero h1').textContent = esc('get_the_title()');
  d.querySelector('.hero .excerpt').textContent = esc('get_the_excerpt()');
  const fill = d.querySelector('.meta-story-grid .text-scroll-fill span');
  if (fill) fill.textContent = esc('wp_strip_all_tags( get_the_content() )');
  loop([...d.querySelectorAll('section.explore-programs li.program')], {
    query: "$q = new WP_Query( array( 'post_type' => 'program', 'posts_per_page' => -1, 'post__not_in' => array( get_the_ID() ), 'orderby' => 'menu_order', 'order' => 'ASC' ) );",
    setup: programItem,
  });
  templates['single-program.php'] = wrap(`<?php the_post(); ?>\n${html(d)}`, 'Страница программы (услуги). Заголовок, подзаголовок (отрывок) и вводный текст (содержимое) из админки; блоки Impact, Features, Challenges пока статичные.');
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
  loop([...d.querySelectorAll('.spines > .spine-wrapper')], {
    query: "$q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => -1, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ) ) );",
    setup: (w) => {
      w.setAttribute('disabled', 'false');
      w.setAttribute('style', P(`--color: <?php echo esc_attr( ruban_meta( 'spine_color', '#c8bba5' ) ); ?>; --contrastColor: <?php echo esc_attr( ruban_meta( 'spine_text_color', '#000' ) ); ?>; --index: <?php echo (int) $i; ?>; --spine-width-mobile: <?php echo esc_attr( ruban_spine_width( $i, true ) ); ?>; --spine-height-mobile: 5rem; --spine-width: <?php echo esc_attr( ruban_spine_width( $i ) ); ?>; --spine-height: 7rem; --spine-radius: 2px;`));
      const a = w.querySelector('a.spine');
      a.setAttribute('href', url('get_permalink()'));
      a.setAttribute('aria-label', P(`View project <?php echo esc_attr( get_the_title() ); ?>`));
      a.querySelector('.comingsoon')?.remove();
      a.querySelector('.spine__title').textContent = esc('get_the_excerpt() ?: get_the_title()');
    },
  });
  templates['archive-case_study.php'] = wrap(html(d), 'Архив кейсов: /case-studies/ (виды Shelf и Spines).');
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
    setup: (c) => { c.removeAttribute('style'); c.querySelector('.card__title').textContent = esc('get_the_title()'); const ph = c.querySelector('.ph'); if (ph) thumb(ph); },
  });
  templates['single-case_study.php'] = wrap(`<?php the_post(); ?>\n${html(d)}`, 'Страница кейса. Заголовок, подзаголовок (отрывок), полный текст (содержимое) из админки; галерея, Impact, Press пока статичные.');
}

// ---------- Новости: архив и статья ----------
function newsArchive(d) {
  const sections = [...d.querySelectorAll('section.articles')];
  const first = sections[0];
  sections.slice(1).forEach((s) => s.remove());
  first.before(P("<?php foreach ( get_categories( array( 'hide_empty' => true ) ) as $cat ) : ?>"));
  first.after(P('<?php endforeach; ?>'));
  first.querySelector('h2').textContent = esc('$cat->name');
  const sub = first.querySelector('hgroup p'); if (sub) sub.textContent = esc('$cat->description');
  loop([...first.querySelectorAll('.story-card')], {
    query: "$q = new WP_Query( array( 'cat' => $cat->term_id, 'posts_per_page' => -1 ) );",
    setup: (c) => {
      const a = c.querySelector('.content a');
      a.setAttribute('href', url('get_permalink()'));
      a.textContent = esc('get_the_title()');
      c.querySelectorAll('.content > :not(a)').forEach((x) => x.remove());
      const ph = c.querySelector('.ph'); if (ph) thumb(ph);
    },
  });
}
{
  const d = dom(body('pages/news.html'));
  links(d);
  newsArchive(d);
  templates['home.php'] = wrap(html(d), 'Архив новостей (страница записей): /news/. Разделы = рубрики.');
}
{
  const src = body('pages/story.html');
  const d = dom(src);
  links(d);
  newsArchive(d);
  const sheet = d.querySelector('dialog.story-page');
  sheet.removeAttribute('style');
  const content = sheet.querySelector('.story-page__content');
  const cover = content.querySelector('.cover .ph'); if (cover) thumb(cover, 'full');
  const small = content.querySelector('small');
  // всё после заголовка → содержимое записи
  let el = content.querySelector('h1').nextSibling;
  while (el) { const next = el.nextSibling; el.remove(); el = next; }
  small.textContent = esc("( $c = get_the_category() ) ? $c[0]->name : ''");
  content.querySelector('h1').textContent = esc('get_the_title()');
  content.append(P('<?php the_content(); ?>'));
  const sheetHtml = sheet.outerHTML;
  sheet.remove();
  // the_post() задаёт статью; циклы фона восстанавливают её через wp_reset_postdata()
  templates['single.php'] = wrap(`<?php the_post(); ?>\n${html(d)}\n${sheetHtml}`, 'Статья: под шторкой список новостей, как у Collins.');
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
  d.querySelector('.hero small').textContent = 'Legal';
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
