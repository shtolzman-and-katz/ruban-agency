<?php
/**
 * Перевод демо-контента, созданного прежней англоязычной версией темы. Выполняется один раз (флаг ruban_ru_v1).
 * На чистой установке ничего не меняет: setup.php уже создаёт записи на русском.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	if ( get_option( 'ruban_ru_v1' ) || ! post_type_exists( 'case_study' ) ) {
		return;
	}

	$rename = function ( string $slug, string $type, array $fields ) {
		$post = get_page_by_path( $slug, OBJECT, $type );
		if ( $post ) {
			wp_update_post( array_merge( array( 'ID' => $post->ID ), $fields ) );
		}
		return $post;
	};

	$rename( 'home', 'page', array( 'post_title' => 'Главная' ) );
	$rename( 'news', 'page', array( 'post_title' => 'Искусство и культура' ) );
	$rename( 'contacts', 'page', array( 'post_title' => 'Контакты' ) );
	$rename( 'privacy', 'page', array( 'post_title' => 'Политика конфиденциальности', 'post_excerpt' => 'Последнее обновление: декабрь 2026.' ) );
	$rename( 'personal-data', 'page', array( 'post_title' => 'Политика обработки персональных данных', 'post_excerpt' => 'Согласие и правила обработки персональных данных.' ) );

	$rename( 'brand-refresh', 'program', array( 'post_title' => 'Обновление бренда', 'post_excerpt' => 'Оставайтесь актуальными. Оставайтесь ценными.', 'post_content' => 'Если бренд постепенно теряет актуальность, это стоит вам 1–3% доли рынка каждый год. Программа «Обновление бренда» останавливает угасание. Мы находим то, что всё ещё откликается, убираем лишнее и развиваем бренд, чтобы вернуть ему отличие и желанность.' ) );
	$rename( 'reposition', 'program', array( 'post_title' => 'Репозиционирование', 'post_excerpt' => 'Станьте единственными в своём роде.' ) );
	$rename( 'expansion', 'program', array( 'post_title' => 'Экспансия', 'post_excerpt' => 'Выходите на новые рынки с преимуществом.' ) );
	$rename( 'turnaround', 'program', array( 'post_title' => 'Разворот', 'post_excerpt' => 'Сделайте следующий шаг поворотным.' ) );

	$redwing = $rename( 'redwingshoes', 'case_study', array(
		'post_excerpt' => 'Премиальность, доказанная ремеслом.',
		'post_content' => '<p>Red Wing Shoes основана в 1905 году и входит в число редких американских брендов, которые носят и в заводских цехах, и на подиумах. Соответствует нормам OSHA на бетонных работах. Желанна в коллаборациях с Louis Vuitton.</p><p>Со временем эта двойная привлекательность стала проблемой.</p>',
	) );
	if ( $redwing ) {
		update_post_meta( $redwing->ID, 'case_program', 'Премиализация, Обновление бренда' );
		update_post_meta( $redwing->ID, 'case_industry', 'Обувь' );
		update_post_meta( $redwing->ID, 'case_stage', 'Крупный бизнес' );
	}
	$programs = array( 'demo-bakery' => 'Обновление бренда', 'demo-developer' => 'Репозиционирование', 'demo-water' => 'Экспансия', 'demo-fintech' => 'Разворот' );
	foreach ( $programs as $slug => $prog ) {
		$p = get_page_by_path( $slug, OBJECT, 'case_study' );
		if ( $p ) {
			update_post_meta( $p->ID, 'case_program', $prog );
		}
	}

	$rename( 'red-hot-x-collins', 'post', array( 'post_content' => '<p>36 лет назад Red Hot Organization выпустила альбом, чтобы бороться с разрастающейся эпидемией СПИДа. С тех пор вышло 30 альбомов, и они продолжают.</p>' ) );
	$cat = get_term_by( 'slug', 'collaborations', 'category' );
	if ( $cat ) {
		wp_update_term( $cat->term_id, 'category', array( 'name' => 'Коллаборации', 'description' => 'Создаём новые взгляды вместе с институциями культуры' ) );
	}
	update_option( 'ruban_ru_v1', 1 );
}, 30 );
