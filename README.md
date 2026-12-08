# RUBAN — сайт агентства

Основа сайта: копия wearecollins.com (дизайн, вёрстка, анимации, адаптив). По одной странице каждого шаблона, тексты переведены на русский (словарь `tools/i18n/ru.mjs`), картинки заменены серыми плашками.

## Что где лежит

| Папка | Что внутри |
|---|---|
| `static/` | Статичный прототип: эталон вёрстки и анимаций |
| `static/src/pages/` | Страницы (тело `<main>`), первая строка задаёт заголовок, тему и адрес |
| `static/src/partials/` | Шапка с меню и подвал |
| `static/assets/` | `css/main.css` (стили), `css/fonts.css`, `js/main.js` (анимации), `fonts/` |
| `wp-theme/ruban/` | Тема WordPress, её выкладываем на хостинг |
| `tools/make-theme.mjs` | Генератор шаблонов темы из `static/src` |
| `.github/workflows/deploy.yml` | Автодеплой темы на рег.ру при пуше в `main` |
| `AGENTS.md` | Правила проекта для Codex и других ИИ-агентов |
| `docs/ДЛЯ-ВАСИ.md` | Как запустить сайт у себя через Codex |

## Страницы

| Адрес | Шаблон | Оригинал Collins |
|---|---|---|
| `/` | главная | `/` |
| `/programs/` | все услуги | `/programs` |
| `/programs/brand-refresh/` | услуга | `/programs/brand-refresh` |
| `/case-studies/` | все кейсы (Shelf / Spines) | `/case-studies` |
| `/case-studies/redwingshoes/` | кейс | `/case-studies/redwingshoes` |
| `/news/` | все новости | `/arts-culture` |
| `/news/red-hot-x-collins/` | новость (шторка поверх списка) | `/story/red-hot-x-collins` |
| `/contacts/` | контакты | нет, собрана из компонентов |
| `/privacy/` | политика конфиденциальности | нет |
| `/personal-data/` | политика обработки ПД | нет |

## Шрифты

Spectral (антиква) и Inter (гротеск), лицензия SIL OFL, файлы лежат в теме. В `fonts.css` задан `size-adjust`: ширина строк совпадает с оригинальными Portrait Text и Graphik, поэтому переносы как у Collins.

## Запуск

```bash
npm install
npm run build      # собрать static/dist
npm run serve      # http://localhost:4321
npm run wp         # WordPress с темой: http://localhost:8881 (админка /wp-admin, admin / password)
```

## WordPress

- **Программы** и **Кейсы** — отдельные типы записей. Новости — обычные записи, разделы на странице новостей = рубрики.
- Из админки берутся заголовок, подзаголовок (поле «Отрывок»), текст, миниатюра. Остальные блоки шаблонов (Impact, Features, галерея, Press) пока статичные, их выносим в поля на этапе наполнения.
- Цвет «корешка» кейса в виде Spines: произвольные поля `spine_color`, `spine_text_color`.
- При активации тема создаёт страницы (Home, Arts & Culture, Contacts, Privacy Policy, Personal Data Processing Policy), включает ЧПУ `/news/%postname%/` и добавляет демо-записи.
- Форма заявки: поставить Contact Form 7 + Flamingo (заявки хранятся в админке), ID формы записать в опцию `ruban_cf7_id`. Без неё выводится статичная форма-заглушка.

## Деплой на рег.ру

1. На хостинге установить WordPress для домена.
2. В репозитории GitHub добавить секреты `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`, `FTP_THEME_DIR`.
3. Пуш в `main` выкладывает `wp-theme/ruban/` по FTPS. Если хостинг не принимает FTPS, поменять `protocol` на `ftp` в `deploy.yml`.
4. В админке включить тему Ruban.

## Перед публикацией

- [ ] Заменить контент Collins (тексты, логотип COLLINS в шапке, названия кейсов) на контент RUBAN
- [ ] Вставить изображения и видео вместо серых плашек
- [ ] Заменить тексты политик на документы юриста
- [ ] Подключить Яндекс Метрику и форму заявок
