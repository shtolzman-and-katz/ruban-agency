<?php
/**
 * Первичная настройка при активации темы: страницы, чтение, постоянные ссылки,
 * демо-контент из копии Collins (по одной записи каждого типа).
 * Повторно не выполняется: флаг в опции ruban_setup_done.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'after_switch_theme', 'ruban_setup' );
// Подстраховка: если тему включили без события активации (импорт, локальный стенд), настройка выполнится один раз здесь.
add_action( 'init', function () {
	if ( ! get_option( 'ruban_setup_done' ) ) {
		ruban_setup();
	}
}, 20 );

function ruban_setup(): void {
	if ( get_option( 'ruban_setup_done' ) ) {
		flush_rewrite_rules();
		return;
	}

	$page = function ( string $title, string $slug, string $content = '', string $excerpt = '' ): int {
		$existing = get_page_by_path( $slug );
		if ( $existing ) {
			return $existing->ID;
		}
		return (int) wp_insert_post( array(
			'post_type'    => 'page',
			'post_status'  => 'publish',
			'post_title'   => $title,
			'post_name'    => $slug,
			'post_content' => $content,
			'post_excerpt' => $excerpt,
		) );
	};

	$home = $page( 'Главная', 'home' );
	$news = $page( 'Искусство и культура', 'news' );
	$page( 'Контакты', 'contacts' );
	$page( 'Политика конфиденциальности', 'privacy', '<p>Текст-заглушка. Замените его финальной редакцией, согласованной с юристом.</p>', 'Последнее обновление: декабрь 2026.' );
	$page( 'Политика обработки персональных данных', 'personal-data', '<p>Текст-заглушка. Замените его финальной редакцией, согласованной с юристом.</p>', 'Согласие и правила обработки персональных данных.' );

	// Стандартные демо-записи свежей установки WordPress отправляем в корзину
	foreach ( array( array( 'hello-world', 'post' ), array( 'sample-page', 'page' ) ) as $sample ) {
		$found = get_page_by_path( $sample[0], OBJECT, $sample[1] );
		if ( $found ) {
			wp_trash_post( $found->ID );
		}
	}

	update_option( 'blogname', 'RUBAN' );
	update_option( 'show_on_front', 'page' );
	update_option( 'page_on_front', $home );
	update_option( 'page_for_posts', $news );
	update_option( 'permalink_structure', '/news/%postname%/' );

	// Демо-записи, чтобы шаблоны не были пустыми
	if ( ! get_posts( array( 'post_type' => 'program', 'numberposts' => 1, 'post_status' => 'any' ) ) ) {
		$programs = array(
			array( 'Обновление бренда', 'brand-refresh', 'Оставайтесь актуальными. Оставайтесь ценными.', 'Если бренд постепенно теряет актуальность, это стоит вам 1–3% доли рынка каждый год. Программа «Обновление бренда» останавливает угасание. Мы находим то, что всё ещё откликается, убираем лишнее и развиваем бренд, чтобы вернуть ему отличие и желанность.' ),
			array( 'Репозиционирование', 'reposition', 'Станьте единственными в своём роде.', '' ),
			array( 'Экспансия', 'expansion', 'Выходите на новые рынки с преимуществом.', '' ),
			array( 'Разворот', 'turnaround', 'Сделайте следующий шаг поворотным.', '' ),
		);
		foreach ( $programs as $i => $p ) {
			wp_insert_post( array( 'post_type' => 'program', 'post_status' => 'publish', 'post_title' => $p[0], 'post_name' => $p[1], 'post_excerpt' => $p[2], 'post_content' => $p[3], 'menu_order' => $i ) );
		}
	}
	if ( ! get_posts( array( 'post_type' => 'case_study', 'numberposts' => 1, 'post_status' => 'any' ) ) ) {
		wp_insert_post( array(
			'post_type'    => 'case_study',
			'post_status'  => 'publish',
			'post_title'   => 'Red Wing Shoes',
			'post_name'    => 'redwingshoes',
			'post_excerpt' => 'Премиальность, доказанная ремеслом.',
			'post_content' => '<p>Red Wing Shoes основана в 1905 году и входит в число редких американских брендов, которые носят и в заводских цехах, и на подиумах. Соответствует нормам OSHA на бетонных работах. Желанна в коллаборациях с Louis Vuitton.</p><p>Со временем эта двойная привлекательность стала проблемой.</p>',
			'meta_input'   => array( 'spine_color' => '#a3adbd', 'spine_text_color' => '#fff' ),
		) );
	}
	if ( ! get_posts( array( 'post_type' => 'post', 'name' => 'red-hot-x-collins', 'numberposts' => 1 ) ) ) {
		$cat = wp_insert_term( 'Коллаборации', 'category', array( 'description' => 'Создаём новые взгляды вместе с институциями культуры', 'slug' => 'collaborations' ) );
		wp_insert_post( array(
			'post_type'     => 'post',
			'post_status'   => 'publish',
			'post_title'    => 'Red Hot x COLLINS',
			'post_name'     => 'red-hot-x-collins',
			'post_content'  => '<p>36 лет назад Red Hot Organization выпустила альбом, чтобы бороться с разрастающейся эпидемией СПИДа. С тех пор вышло 30 альбомов, и они продолжают.</p>',
			'post_category' => is_wp_error( $cat ) ? array() : array( $cat['term_id'] ),
		) );
	}

	update_option( 'ruban_setup_done', 1 );
	flush_rewrite_rules();
}
