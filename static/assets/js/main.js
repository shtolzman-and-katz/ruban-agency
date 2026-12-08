/* ==========================================================================
   Ruban — поведение страниц.
   Повторяет анимации wearecollins.com (там они на Vue + Motion).
   Без зависимостей. Каждый модуль сам проверяет, есть ли его разметка на странице.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutQuad = (t) => 1 - (1 - t) * (1 - t);
  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const vh = () => window.innerHeight;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(any-pointer: fine)').matches;

  // Один rAF-цикл на все scroll-зависимые модули.
  const onScrollFns = [];
  let ticking = false;
  const runScroll = () => { ticking = false; onScrollFns.forEach((fn) => fn(window.scrollY)); };
  const requestScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(runScroll); } };
  addEventListener('scroll', requestScroll, { passive: true });
  addEventListener('resize', requestScroll);

  // Простой твин (замена Motion.animate)
  function tween(duration, ease, step, done) {
    const t0 = performance.now();
    let raf;
    const frame = (now) => {
      const t = clamp((now - t0) / duration);
      step(ease(t));
      if (t < 1) raf = requestAnimationFrame(frame); else if (done) done();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }

  /* ------------------------------------------------------------------------
     1. Шапка: header--at-top наверху, header--hidden при скролле вниз
     ------------------------------------------------------------------------ */
  const header = $('.app-header');
  if (header) {
    let lastY = scrollY;
    onScrollFns.push((y) => {
      if (document.documentElement.hasAttribute('data-sheet-open')) return;
      header.classList.toggle('header--at-top', y <= 0);
      if (Math.abs(y - lastY) > 4) {
        header.classList.toggle('header--hidden', y > lastY && y > 80);
        lastY = y;
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Меню (бургер → крестик, раскрытие сверху вниз clip-path)
     ------------------------------------------------------------------------ */
  const menu = $('.app-header .menu');
  if (menu) {
    const buttons = $$('.app-header .menu-btn');
    let open = false;
    let cancel = null;
    const setState = (isOpen) => {
      buttons.forEach((b) => {
        b.setAttribute('aria-expanded', String(isOpen));
        b.setAttribute('aria-label', isOpen ? 'close menu' : 'open menu');
        const svg = $('svg', b);
        if (svg) svg.setAttribute('state', isOpen ? 'cross' : 'burger');
      });
    };
    const toggle = (force) => {
      open = force ?? !open;
      setState(open);
      if (cancel) cancel();
      if (open) {
        menu.style.display = '';
        document.documentElement.style.overflow = 'hidden';
        cancel = tween(reduced ? 1 : 700, easeOutExpo, (t) => {
          menu.style.clipPath = `inset(0 0 ${(1 - t) * 100}% 0)`;
        });
      } else {
        cancel = tween(reduced ? 1 : 450, (t) => t * t, (t) => {
          menu.style.clipPath = `inset(0 0 ${t * 100}% 0)`;
        }, () => { menu.style.display = 'none'; document.documentElement.style.overflow = ''; });
      }
    };
    buttons.forEach((b) => b.addEventListener('click', () => toggle()));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) toggle(false); });
  }

  /* ------------------------------------------------------------------------
     3. Тема страницы. На <html> стоят CSS-переменные темы страницы.
        Секции main > * > section[theme] при пересечении середины экрана
        плавно перекрашивают страницу в свою тему, как у Collins.
     ------------------------------------------------------------------------ */
  const THEMES = {
    light: { bg: '#f8f8f7', fg: '#140700', mid: '#5e5855' },
    dark: { bg: '#140700', fg: '#f8f8f7', mid: '#d0d0c8' },
    alt: { bg: '#ffffff', fg: '#000000', mid: '#5e5855' },
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgba(${A.map((v, i) => Math.round(lerp(v, B[i], t))).join(', ')}, 1)`; };
  const html = document.documentElement;
  const pageTheme = html.dataset.theme || 'light';
  const themeSections = $$('main > * > section[theme]');
  let currentTheme = pageTheme;
  let themeCancel = null;
  const applyTheme = (name) => {
    if (name === currentTheme) return;
    const from = THEMES[currentTheme], to = THEMES[name];
    currentTheme = name;
    if (themeCancel) themeCancel();
    themeCancel = tween(reduced ? 1 : 500, easeOutQuad, (t) => {
      const bg = t === 1 ? to.bg : mix(from.bg, to.bg, t);
      html.style.setProperty('--color-background', bg);
      html.style.setProperty('--color-html', bg);
      html.style.setProperty('--color-foreground', t === 1 ? to.fg : mix(from.fg, to.fg, t));
      html.style.setProperty('--color-mid', t === 1 ? to.mid : mix(from.mid, to.mid, t));
      if (t === 1) html.style.setProperty('--color-key', name);
    });
  };
  if (themeSections.length) {
    onScrollFns.push(() => {
      const mid = vh() / 2;
      let theme = pageTheme;
      for (const s of themeSections) {
        const r = s.getBoundingClientRect();
        if (r.top < mid && r.bottom > mid) theme = s.getAttribute('theme');
        else if (r.top < mid && s.classList.contains('case-studies')) theme = s.getAttribute('theme'); // на главной тёмная тема держится до подвала
      }
      applyTheme(theme);
    });
  }

  /* ------------------------------------------------------------------------
     4. Главная: шоурил выезжает и масштабируется 0.9 → 1 за первый экран
     ------------------------------------------------------------------------ */
  const reelWrap = $('.reel .preview-wrapper');
  const reelPlayer = $('.reel .preview-player');
  if (reelWrap && reelPlayer) {
    onScrollFns.push((y) => {
      const p = easeOutQuad(clamp(y / vh()));
      reelWrap.style.transform = p ? `translateY(${(p * 10).toFixed(4)}svh)` : 'none';
      reelPlayer.style.transform = p < 1 ? `scale(${(0.9 + 0.1 * p).toFixed(6)})` : 'none';
    });
  }

  /* ------------------------------------------------------------------------
     5. Появление при скролле: класс in-view (+ entering для каскада карточек)
     ------------------------------------------------------------------------ */
  const observeInView = (selector, rootMargin) => {
    const targets = $$(selector);
    if (!targets.length) return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const el = e.target;
      if (e.isIntersecting) {
        el.setAttribute('entering', 'true');
        el.classList.add('in-view');
        setTimeout(() => el.removeAttribute('entering'), 1600);
      } else if (e.boundingClientRect.top > 0) {
        el.classList.remove('in-view');
      }
    }), { threshold: 0, rootMargin });
    targets.forEach((el) => io.observe(el));
  };
  // Пороги сняты с оригинала: лента кейсов при 85% высоты экрана, Arts & Culture при входе в экран
  observeInView('.case-studies .shelf', '0px 0px -15% 0px');
  observeInView('.arts-culture', '0px');
  observeInView('.reveal', '0px 0px -10% 0px');

  // Programs: список «Our Programs Deliver Impact», подсвечивается строка в центре экрана
  const valueItems = $$('.value ul li');
  if (valueItems.length) {
    onScrollFns.push(() => {
      const lo = vh() * 0.35, hi = vh() * 0.65;
      valueItems.forEach((li) => {
        const r = li.getBoundingClientRect();
        const c = r.top + r.height / 2;
        li.classList.toggle('in-view', c > lo && c < hi);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Заливка текста при скролле (.text-scroll-fill): background-size 0% → 200%
        Старт, когда верх блока на 80.7% высоты экрана, полная заливка через 0.6 экрана.
     ------------------------------------------------------------------------ */
  const fills = $$('.text-scroll-fill[noscroll="false"]');
  if (fills.length) {
    onScrollFns.push(() => {
      fills.forEach((f) => {
        const top = f.getBoundingClientRect().top;
        const p = clamp((vh() * 0.8067 - top) / (vh() * 0.6));
        $$('p span', f).forEach((s) => { s.style.backgroundSize = `${(p * 200).toFixed(4)}% 100%`; });
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Горизонтальные карусели [data-carousel]: перетаскивание мышью с инерцией
     ------------------------------------------------------------------------ */
  $$('[data-carousel]').forEach((c) => {
    const update = () => c.setAttribute('has-overflow', String(c.scrollWidth > c.clientWidth + 1));
    update();
    addEventListener('resize', update);
    if (!finePointer) return;
    let down = false, startX = 0, startLeft = 0, lastX = 0, lastT = 0, v = 0, moved = false, raf;
    c.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = lastX = e.clientX; startLeft = c.scrollLeft; lastT = performance.now(); v = 0;
      cancelAnimationFrame(raf);
      c.style.scrollBehavior = 'auto';
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 3) moved = true;
      c.scrollLeft = startLeft - dx;
      const now = performance.now();
      v = (e.clientX - lastX) / Math.max(1, now - lastT);
      lastX = e.clientX; lastT = now;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      let vel = -v * 16;
      const glide = () => {
        if (Math.abs(vel) < 0.5) { c.style.scrollBehavior = ''; return; }
        c.scrollLeft += vel; vel *= 0.94; raf = requestAnimationFrame(glide);
      };
      glide();
    });
    c.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  /* ------------------------------------------------------------------------
     8. Слайдер историй (.stories): 8 с на слайд, полоски прогресса, смена фона
     ------------------------------------------------------------------------ */
  // Цвета фона по слайдам (у Collins берутся из доминантного цвета картинки).
  const STORY_COLORS = ['#ff4500', '#636247', '#705b67', '#3f5b6e'];
  $$('.stories').forEach((root) => {
    const bars = $$('.nav .progress', root);
    const imgs = $$('.stories__bg-img', root);
    const links = $$('.story-link', root);
    const count = Math.max(bars.length, imgs.length);
    if (!count) return;
    const DURATION = 8000;
    let index = 0, start = performance.now(), paused = false, pausedAt = 0;
    const colored = root.style.backgroundColor !== '';
    const show = (i) => {
      index = (i + count) % count;
      start = performance.now();
      imgs.forEach((el, k) => el.setAttribute('active', String(k === index)));
      links.forEach((el, k) => el.setAttribute('active', String(k === index)));
      bars.forEach((el, k) => el.setAttribute('active', String(k === index)));
      if (colored) root.style.backgroundColor = STORY_COLORS[index % STORY_COLORS.length];
    };
    const frame = (now) => {
      if (!paused) {
        const p = (now - start) / DURATION;
        if (p >= 1) show(index + 1);
        const cur = index + clamp((now - start) / DURATION);
        bars.forEach((b, k) => b.style.setProperty('--progress', (cur - k).toFixed(6)));
      }
      requestAnimationFrame(frame);
    };
    const [prev, next] = $$('.controls button', root);
    prev && prev.addEventListener('click', () => show(index - 1));
    next && next.addEventListener('click', () => show(index + 1));
    bars.forEach((b, k) => b.addEventListener('click', () => show(k)));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { paused = true; pausedAt = performance.now(); }
      else { paused = false; start += performance.now() - pausedAt; }
    });
    show(0);
    requestAnimationFrame(frame);
  });

  /* ------------------------------------------------------------------------
     9. Кнопка «Work with us»: наведение показывает email (CSS), клик копирует
     ------------------------------------------------------------------------ */
  $$('button.head__btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const email = ($('.email', btn) || btn).textContent.trim();
      try { await navigator.clipboard.writeText(email); } catch { /* нет доступа к буферу */ }
      btn.setAttribute('status', 'success');
      setTimeout(() => btn.setAttribute('status', 'idle'), 2000);
    });
  });
  // Кнопки-ссылки в меню и подвале (Team, Careers, Press)
  $$('button.linkBtn[href]').forEach((b) => b.addEventListener('click', () => {
    const h = b.getAttribute('href');
    location.href = h.includes('@') ? `mailto:${h}` : h;
  }));

  /* ------------------------------------------------------------------------
     10. Подписка на рассылку (заглушка до подключения CMS/формы)
     ------------------------------------------------------------------------ */
  $$('form.newsletter').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('input', f);
    if (!input || !input.value.includes('@')) { f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); return; }
    f.setAttribute('status', 'success');
  }));

  /* ------------------------------------------------------------------------
     11. Шторки (dialog.sheet): галерея кейса, полный текст кейса, статья
         Открытие: выезд снизу, страница позади уменьшается до 0.95 и гаснет.
     ------------------------------------------------------------------------ */
  const app = $('#app');
  const sheetOpen = (dialog, instant = false) => {
    if (!dialog.open) dialog.show();
    html.setAttribute('data-sheet-open', '');
    html.style.overflow = 'hidden';
    html.style.overscrollBehavior = 'none';
    html.style.setProperty('--color-html', '#2F2E2E');
    if (header) header.classList.add('header--hidden');
    app.style.transformOrigin = `50% ${scrollY}px`;
    const run = (t) => {
      dialog.style.transform = t >= 1 ? 'translate(0px, 0vh)' : `translateY(${(1 - t) * vh()}px)`;
      app.style.transform = `scale(${1 - 0.05 * t}) translateY(${10 * t}px)`;
      app.style.filter = `saturate(${1 - 0.6 * t})`;
      app.style.opacity = String(1 - 0.6 * t);
    };
    if (instant || reduced) run(1); else tween(600, easeOutExpo, run);
    $$('[aria-haspopup="dialog"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  };
  const sheetClose = (dialog) => {
    if (dialog.hasAttribute('data-standalone')) { location.href = '/news/'; return; }
    tween(reduced ? 1 : 450, (t) => t * t * t, (t) => {
      dialog.style.transform = `translateY(${t * vh()}px)`;
      app.style.transform = `scale(${0.95 + 0.05 * t}) translateY(${10 * (1 - t)}px)`;
      app.style.filter = `saturate(${0.4 + 0.6 * t})`;
      app.style.opacity = String(0.4 + 0.6 * t);
    }, () => {
      dialog.close();
      app.style.transform = app.style.filter = app.style.opacity = '';
      html.removeAttribute('data-sheet-open');
      html.style.overflow = html.style.overscrollBehavior = '';
      html.style.setProperty('--color-html', getComputedStyle(html).getPropertyValue('--color-background'));
    });
  };
  $$('dialog.sheet').forEach((d) => {
    // Диалоги живут внутри #app, который мы масштабируем, поэтому выносим их в body
    document.body.appendChild(d);
    $$('.closeBtn', d).forEach((b) => b.addEventListener('click', () => sheetClose(d)));
    d.addEventListener('cancel', (e) => { e.preventDefault(); sheetClose(d); });
    d.addEventListener('click', (e) => { if (e.target === d) sheetClose(d); });
    const handle = $('.handle-wrapper', d);
    if (handle) d.addEventListener('scroll', () => handle.setAttribute('scrolled', String(d.scrollTop > 4)), { passive: true });
    if (d.hasAttribute('data-standalone')) { d.removeAttribute('open'); sheetOpen(d, true); }
  });
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = $$('dialog.sheet').find((x) => x.open);
    if (d) sheetClose(d);
  });
  // Кнопки, открывающие шторки
  $$('.explore-gallery, .explore-btn-sm, .explore-btn-md').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const d = $('dialog.gallerysheet'); if (d) sheetOpen(d);
  }));
  $$('section.story [aria-haspopup="dialog"]').forEach((b) => b.addEventListener('click', () => {
    const d = $('dialog.storysheet'); if (d) sheetOpen(d);
  }));
  $$('.complications:not(.sheet)').forEach((b) => b.addEventListener('click', () => {
    const d = $('dialog.complications, dialog.sheet.complications'); if (d) sheetOpen(d);
  }));

  /* ------------------------------------------------------------------------
     12. Флипбук «Case Studies — See others we've helped»: стопка карточек в 3D,
         синхронизирована с горизонтальной лентой названий
     ------------------------------------------------------------------------ */
  $$('.flipbook').forEach((fb) => {
    const track = $('[data-carousel]', fb);
    const slides = $$('.slide', track);
    const cards = $$('.stack .card', fb);
    if (!track || !cards.length) return;
    const render = () => {
      const w = slides[0] ? slides[0].offsetWidth : track.clientWidth;
      const pos = w ? track.scrollLeft / w : 0;
      cards.forEach((card, i) => {
        const d = i - pos;
        if (d <= 0) {
          const k = clamp(-d);
          card.style.transform = k ? `translateX(${-60 * k}%) rotateY(${25 * k}deg)` : 'none';
          card.style.setProperty('--opacity', String(1 - k));
          card.style.setProperty('--visibility', k < 1 ? '1' : '0');
        } else {
          const k = clamp(d);
          card.style.transform = `translateX(${25 * k}%) translateZ(${-200 * d}px) rotateY(${-25 * k}deg)`;
          card.style.setProperty('--opacity', String(1 - k));
          card.style.setProperty('--visibility', d <= 1 ? '1' : '0');
        }
        card.style.zIndex = String(cards.length - i);
      });
    };
    track.addEventListener('scroll', () => requestAnimationFrame(render), { passive: true });
    cards.forEach((c, i) => c.addEventListener('click', () => {
      const w = slides[0] ? slides[0].offsetWidth : 0;
      if (i !== Math.round(track.scrollLeft / (w || 1))) track.scrollTo({ left: i * w, behavior: 'smooth' });
      else { const a = $('a', slides[i]); if (a) location.href = a.href; }
    }));
    render();
  });

  /* ------------------------------------------------------------------------
     13. Все кейсы: переключатель Shelf / Spines, поиск, панель прячется у подвала
     ------------------------------------------------------------------------ */
  const casesPage = $('.case-studies-page');
  if (casesPage) {
    const controls = $('.controls', casesPage);
    const toggle = $('.toggle', casesPage);
    const shelf = $('.shelf', casesPage);
    const spines = $('.spines', casesPage);
    const setView = (v) => {
      // display вместо hidden: у .shelf/.spines свой display в CSS, он перебивает [hidden]
      if (shelf) { shelf.hidden = false; shelf.style.display = v === 'shelf' ? '' : 'none'; }
      if (spines) { spines.hidden = false; spines.style.display = v === 'spines' ? '' : 'none'; }
      casesPage.setAttribute('data-view', v);
      requestScroll();
    };
    $$('input[name="view"]', casesPage).forEach((r) => r.addEventListener('change', () => setView(r.value)));
    setView(($('input[name="view"]:checked', casesPage) || {}).value || 'shelf');
    if (toggle) toggle.setAttribute('collapsed', 'false');

    // Поиск по названиям кейсов: неподходящие карточки гаснут (inactive)
    const search = $('.search', casesPage);
    if (search) {
      const input = $('input', search);
      const items = () => $$('.shelf > *, .spines > *', casesPage);
      search.addEventListener('click', (e) => {
        if (search.getAttribute('collapsed') !== 'false') { search.setAttribute('collapsed', 'false'); if (toggle) toggle.setAttribute('collapsed', 'true'); input && input.focus(); e.preventDefault(); }
      });
      const closeBtn = $('.search__closeBtn', search);
      closeBtn && closeBtn.addEventListener('click', (e) => {
        e.stopPropagation(); search.setAttribute('collapsed', 'true'); if (toggle) toggle.setAttribute('collapsed', 'false');
        if (input) input.value = ''; items().forEach((i) => i.removeAttribute('inactive'));
      });
      input && input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        items().forEach((i) => i.setAttribute('inactive', String(!!q && !i.textContent.toLowerCase().includes(q))));
      });
      const form = $('form', search); form && form.addEventListener('submit', (e) => e.preventDefault());
    }

    const footer = $('footer');
    if (controls && footer) onScrollFns.push(() => controls.setAttribute('invisible', String(footer.getBoundingClientRect().top < vh() * 0.9)));
  }

  /* ------------------------------------------------------------------------
     14. Форма заявки (контакты). В WordPress её заменит форма плагина.
     ------------------------------------------------------------------------ */
  $$('.contact-form').forEach((form) => {
    const status = $('.contact-form__status', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach((f) => {
        const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim() || (f.type === 'email' && !/^\S+@\S+\.\S+$/.test(f.value));
        f.setAttribute('aria-invalid', String(bad));
        if (bad) ok = false;
      });
      if (status) status.textContent = ok ? 'Спасибо! Ответим в течение одного рабочего дня.' : 'Заполните обязательные поля.';
      if (ok) form.reset();
    });
  });

  /* ------------------------------------------------------------------------
     15. Списки программ: плашка подсветки следует за курсором.
     Плашка привязана (CSS anchor) к строке с классом .hover. Класс переезжает на строку
     под курсором и остаётся на ней после ухода курсора: плашка гаснет на месте.
     При входе в список извне плашка встаёт на строку сразу, без пролёта.
     ------------------------------------------------------------------------ */
  $$('ul.c-programs-list').forEach((ul) => {
    let inside = false;
    ul.addEventListener('pointerleave', () => { inside = false; });
    $$('li.program', ul).forEach((li) => {
      const activate = () => {
        if (li.classList.contains('hover')) { inside = true; return; }
        const jump = !inside;
        if (jump) ul.classList.add('thumb-jump');
        $$('li.hover', ul).forEach((el) => el.classList.toggle('hover', false));
        li.classList.add('hover');
        inside = true;
        if (jump) requestAnimationFrame(() => requestAnimationFrame(() => ul.classList.toggle('thumb-jump', false)));
      };
      li.addEventListener('pointerenter', activate);
      li.addEventListener('focusin', activate);
    });
  });

  requestScroll();
})();
