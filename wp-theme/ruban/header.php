<?php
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
<header class="app-header c-layout c-app-header"><nav class="header c-app-header"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="logo c-app-header" aria-label="на главную"><span class="nuxt-icon nuxt-icon--fill c-app-header"><svg width="93" height="15" viewBox="0 0 93 15" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RUBAN"><text x="0" y="13.5" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="16.5" letter-spacing="3.2" fill="currentColor">RUBAN</text></svg>
</span></a><button class="menu-btn c-app-header" aria-label="открыть меню" aria-expanded="false"><svg viewBox="0 0 21 16" state="burger" class="c-app-header"><rect y="3" width="21" height="2" class="c-app-header" /><rect y="11" width="21" height="2" class="c-app-header" /></svg></button></nav><div class="menu c-menu c-app-header" theme="dark" style="display: none;"><nav class="header c-menu"><a href="<?php echo esc_url( home_url( '/' ) ); ?>" class="logo c-menu <?php ruban_active_class( '/' ); ?>" aria-label="на главную"><span class="nuxt-icon nuxt-icon--fill c-menu"><svg width="93" height="15" viewBox="0 0 93 15" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="RUBAN"><text x="0" y="13.5" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="16.5" letter-spacing="3.2" fill="currentColor">RUBAN</text></svg>
</span></a><button class="menu-btn c-menu" aria-label="открыть меню" aria-expanded="false"><svg viewBox="0 0 21 16" state="burger" class="c-menu"><rect y="3" width="21" height="2" class="c-menu" /><rect y="11" width="21" height="2" class="c-menu" /></svg></button></nav><div class="grid c-menu"><div class="nav c-menu"><nav class="c-menu"><a href="<?php echo esc_url( home_url( '/case-studies/' ) ); ?>" class="c-menu <?php ruban_active_class( '/case-studies/' ); ?>">Кейсы</a><a href="<?php echo esc_url( home_url( '/uslugi/' ) ); ?>" class="c-menu <?php ruban_active_class( '/uslugi/' ); ?>">Услуги</a></nav><div class="links c-menu"><button class="button head__btn c-button c-menu" status="idle"><span class="p cta c-button"><span class="c-button"><span class="c-button">Работать со мной</span></span></span><span class="p email c-button"><span class="c-button"><span class="c-button">hello@ruban.agency</span></span></span><span class="p success c-button"><span class="c-button"><span class="c-button"><span class="c-button">Почта скопирована</span> <span class="nuxt-icon nuxt-icon--fill c-button"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.91146 15.1298C7.29618 15.1298 6.77431 14.9155 6.34583 14.4871C5.91736 14.0586 5.70312 13.5367 5.70312 12.9214V3.20394C5.70312 2.58866 5.91736 2.06679 6.34583 1.63831C6.77431 1.20984 7.29618 0.995605 7.91146 0.995605H15.129C15.7442 0.995605 16.2661 1.20984 16.6946 1.63831C17.1231 2.06679 17.3373 2.58866 17.3373 3.20394V12.9214C17.3373 13.5367 17.1231 14.0586 16.6946 14.4871C16.2661 14.9155 15.7442 15.1298 15.129 15.1298H7.91146ZM7.91146 12.9214H15.129V3.20394H7.91146V12.9214ZM4.03646 19.0048C3.42118 19.0048 2.89931 18.7905 2.47083 18.3621C2.04236 17.9336 1.82812 17.4117 1.82812 16.7964V4.87061H4.03646V16.7964H13.4623V19.0048H4.03646Z" fill="white" />
</svg>
</span></span></span></span></button><button class="linkBtn desktop-only c-menu" href="<?php echo esc_url( home_url( '/contacts/' ) ); ?>">Обсудить проект</button></div></div><div class="links mobile-only c-menu"><button class="linkBtn mobile-only c-menu" href="<?php echo esc_url( home_url( '/contacts/' ) ); ?>">Обсудить проект</button></div><div class="socials c-menu"><a href="https://t.me/rubanrubit" rel="noopener noreferrer" target="_blank" class="c-menu">Telegram</a></div></div></div></header>
<main class="c-layout">
