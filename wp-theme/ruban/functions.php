<?php
/**
 * Тема Ruban: подключение ассетов, типы записей, служебные функции.
 */

defined( 'ABSPATH' ) || exit;

define( 'RUBAN_VERSION', '0.1.0' );

require_once __DIR__ . '/inc/post-types.php';
require_once __DIR__ . '/inc/setup.php';
require_once __DIR__ . '/inc/cases.php';
require_once __DIR__ . '/inc/services.php';

/* ---------------------------------------------------------------------------
 * Поддержка возможностей WordPress
 * ------------------------------------------------------------------------- */
add_action( 'after_setup_theme', function () {
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'html5', array( 'search-form', 'gallery', 'caption', 'style', 'script' ) );
	add_post_type_support( 'page', 'excerpt' );
} );

/* ---------------------------------------------------------------------------
 * Стили и скрипты. Шрифты лежат в теме: без Google CDN, данные посетителей не уходят третьим лицам.
 * ------------------------------------------------------------------------- */
add_action( 'wp_enqueue_scripts', function () {
	$uri = get_template_directory_uri() . '/assets';
	$dir = get_template_directory() . '/assets';
	$ver = fn( $f ) => RUBAN_VERSION . '.' . filemtime( "$dir/$f" );

	wp_enqueue_style( 'ruban-fonts', "$uri/css/fonts.css", array(), $ver( 'css/fonts.css' ) );
	wp_enqueue_style( 'ruban-main', "$uri/css/main.css", array( 'ruban-fonts' ), $ver( 'css/main.css' ) );
	wp_enqueue_script( 'ruban-main', "$uri/js/main.js", array(), $ver( 'js/main.js' ), array( 'strategy' => 'defer', 'in_footer' => false ) );

	// Стили блоков Гутенберга на фронте не нужны: вёрстка своя.
	wp_dequeue_style( 'wp-block-library' );
	wp_dequeue_style( 'global-styles' );
	wp_dequeue_style( 'classic-theme-styles' );
}, 20 );

add_action( 'wp_head', function () {
	$uri = get_template_directory_uri() . '/assets/fonts';
	printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( "$uri/spectral-normal-latin.woff2" ) );
	printf( '<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url( "$uri/inter-normal-latin.woff2" ) );
}, 1 );

// Убираем лишнее из <head>
remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
remove_action( 'wp_print_styles', 'print_emoji_styles' );
remove_action( 'wp_head', 'wp_generator' );

/* ---------------------------------------------------------------------------
 * Тема страницы (светлая/тёмная), как у Collins: задаётся на <html>.
 * ------------------------------------------------------------------------- */
function ruban_page_theme(): string {
	if ( is_front_page() || is_singular( array( 'program', 'case_study', 'post' ) ) || is_page() || is_home() ) {
		return 'light';
	}
	if ( is_post_type_archive( 'program' ) ) {
		return 'light';
	}
	if ( is_post_type_archive( 'case_study' ) ) {
		return 'dark';
	}
	return 'light';
}

function ruban_theme_vars( string $theme ): string {
	$themes = array(
		'light' => '--color-background: #f8f8f7; --color-foreground: #140700; --color-key: light; --color-mid: #5e5855; --color-html: #f8f8f7;',
		'dark'  => '--color-background: #140700; --color-foreground: #f8f8f7; --color-key: dark; --color-mid: #d0d0c8; --color-html: #140700;',
		'alt'   => '--color-background: #ffffff; --color-foreground: #000000; --color-key: alt; --color-mid: #5e5855; --color-html: #ffffff;',
	);
	return $themes[ $theme ] ?? $themes['light'];
}

/* ---------------------------------------------------------------------------
 * Подсветка текущего раздела в меню и подвале (router-link-exact-active у Collins)
 * ------------------------------------------------------------------------- */
function ruban_active_class( string $path ): void {
	$current = trailingslashit( wp_parse_url( home_url( add_query_arg( array() ) ), PHP_URL_PATH ) ?: '/' );
	$target  = trailingslashit( wp_parse_url( home_url( $path ), PHP_URL_PATH ) ?: '/' );
	if ( $current === $target ) {
		echo 'router-link-exact-active';
	}
}

/* ---------------------------------------------------------------------------
 * Служебные функции для шаблонов
 * ------------------------------------------------------------------------- */

// Значение произвольного поля текущей записи с запасным значением
function ruban_meta( string $key, string $default = '' ): string {
	$v = get_post_meta( get_the_ID(), $key, true );
	return '' !== $v ? (string) $v : $default;
}

// Пропорции карточек кейсов чередуются, как в ленте Collins
function ruban_card_ratio( int $i ): string {
	$ratios = array( '0.6666666666666666', '0.75', '0.8' );
	return $ratios[ $i % 3 ];
}

// Ширина «корешка» кейса: у Collins задаётся вручную для каждого кейса
function ruban_spine_width( int $i, bool $mobile = false ): string {
	$custom = get_post_meta( get_the_ID(), $mobile ? 'spine_width_mobile' : 'spine_width', true );
	if ( $custom ) {
		return $custom;
	}
	$desktop = array( 100, 84, 78, 96, 88, 72, 92, 80 );
	$w       = $desktop[ $i % count( $desktop ) ];
	return ( $mobile ? min( 100, $w + 10 ) : $w ) . '%';
}

// Короткий вводный текст из содержимого (как обрезанный текст в карточке кейса у Collins)
function ruban_intro( string $content, int $chars = 220 ): string {
	$text = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( strip_shortcodes( $content ) ) ) );
	if ( mb_strlen( $text ) <= $chars ) {
		return $text;
	}
	return rtrim( mb_substr( $text, 0, $chars ) ) . '...';
}

// Заголовки архивов во вкладке браузера
add_filter( 'document_title_parts', function ( $parts ) {
	if ( is_post_type_archive( 'program' ) ) {
		$parts['title'] = 'Услуги';
	} elseif ( is_post_type_archive( 'case_study' ) ) {
		$parts['title'] = 'Кейсы';
	}
	return $parts;
} );

// Программы кейса: поле case_program, названия через запятую. Если программа с таким
// названием есть, ссылка ведёт на неё, иначе на список программ.
function ruban_case_programs(): array {
	$raw = ruban_meta( 'case_program' );
	$out = array();
	foreach ( array_filter( array_map( 'trim', explode( ',', $raw ) ) ) as $title ) {
		$found = get_posts( array( 'post_type' => 'program', 'title' => $title, 'numberposts' => 1, 'post_status' => 'publish' ) );
		$out[] = array(
			'title' => $title,
			'url'   => $found ? get_permalink( $found[0] ) : get_post_type_archive_link( 'program' ),
		);
	}
	return $out;
}

// Сайт на русском: lang="ru-RU" и русские даты на фронте, даже если языковой пакет WordPress не установлен.
add_filter( 'locale', function ( $locale ) {
	return is_admin() ? $locale : 'ru_RU';
} );

// Команда кейса: поле case_team, по строке на роль: «Роль: Имя, Имя»
function ruban_case_team(): array {
	$out = array();
	foreach ( preg_split( '/\R/u', ruban_meta( 'case_team' ) ) as $line ) {
		$parts = array_map( 'trim', explode( ':', $line, 2 ) );
		if ( 2 === count( $parts ) && '' !== $parts[0] ) {
			$out[] = array( 'role' => $parts[0], 'names' => array_filter( array_map( 'trim', explode( ',', $parts[1] ) ) ) );
		}
	}
	return $out;
}

// Результаты кейса: поле case_results, по строке на карточку: «Цифра | Заголовок | Пояснение»
function ruban_case_results(): array {
	$out = array();
	foreach ( preg_split( '/\R/u', ruban_meta( 'case_results' ) ) as $line ) {
		$parts = array_map( 'trim', explode( '|', $line ) );
		if ( '' !== $parts[0] ) {
			$out[] = array( 'value' => $parts[0], 'title' => $parts[1] ?? '', 'text' => $parts[2] ?? '' );
		}
	}
	return $out;
}

/* ---------------------------------------------------------------------------
 * Картинки кейса.
 * Если в поле case_gallery перечислены ID картинок из медиатеки (через запятую), берутся они.
 * Иначе картинки из темы: assets/img/cases/<slug>/, список и размеры в inc/cases.json.
 * Каждая картинка: url, w, h, full (во всю ширину в шторке галереи).
 * ------------------------------------------------------------------------- */
function ruban_case_images( ?int $post_id = null ): array {
	$post_id = $post_id ?: get_the_ID();
	$ids     = array_filter( array_map( 'absint', explode( ',', (string) get_post_meta( $post_id, 'case_gallery', true ) ) ) );
	if ( $ids ) {
		$out = array();
		foreach ( $ids as $id ) {
			$src = wp_get_attachment_image_src( $id, 'large' );
			if ( $src ) {
				$out[] = array( 'url' => $src[0], 'w' => (int) $src[1], 'h' => (int) $src[2], 'full' => $src[1] >= $src[2] );
			}
		}
		return $out;
	}
	static $json = null;
	if ( null === $json ) {
		$json = array();
		foreach ( (array) json_decode( (string) file_get_contents( __DIR__ . '/inc/cases.json' ), true ) as $c ) {
			$json[ $c['slug'] ] = $c['images'] ?? array();
		}
	}
	$slug = get_post_field( 'post_name', $post_id );
	$base = get_template_directory_uri() . '/assets/img/cases/' . $slug . '/';
	return array_map(
		fn( $i ) => array( 'url' => $base . $i['file'], 'w' => (int) $i['w'], 'h' => (int) $i['h'], 'full' => ! empty( $i['full'] ) ),
		$json[ $slug ] ?? array()
	);
}

// Обложка кейса: миниатюра записи, иначе первая картинка галереи
function ruban_case_cover( ?int $post_id = null ): string {
	$post_id = $post_id ?: get_the_ID();
	if ( has_post_thumbnail( $post_id ) ) {
		return (string) get_the_post_thumbnail_url( $post_id, 'large' );
	}
	$imgs = ruban_case_images( $post_id );
	return $imgs ? $imgs[0]['url'] : '';
}
