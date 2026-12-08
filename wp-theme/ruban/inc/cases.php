<?php
/**
 * Кейсы агентства с shik.agency: Шермонт, Голос, Голос Домократии, УГМК-Застройщик, Theatrum, Заповедник.
 * Данные лежат в inc/cases.json (тот же файл использует статичный прототип).
 * Создаются один раз (флаг ruban_cases_v2). Прежние демо-кейсы (Red Wing и заглушки) уходят в корзину.
 * Дальше кейсы правятся в админке, файл больше не читается.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	if ( get_option( 'ruban_cases_v2' ) || ! post_type_exists( 'case_study' ) ) {
		return;
	}

	foreach ( array( 'redwingshoes', 'demo-bakery', 'demo-developer', 'demo-water', 'demo-fintech' ) as $old ) {
		$post = get_page_by_path( $old, OBJECT, 'case_study' );
		if ( $post ) {
			wp_trash_post( $post->ID );
		}
	}

	$cases = json_decode( (string) file_get_contents( __DIR__ . '/cases.json' ), true );
	foreach ( (array) $cases as $i => $c ) {
		if ( get_page_by_path( $c['slug'], OBJECT, 'case_study' ) ) {
			continue;
		}
		wp_insert_post( array(
			'post_type'    => 'case_study',
			'post_status'  => 'publish',
			'post_title'   => $c['title'],
			'post_name'    => $c['slug'],
			'post_excerpt' => $c['excerpt'],
			'post_content' => '<p>' . implode( "</p>\n<p>", $c['content'] ) . '</p>',
			'menu_order'   => $i + 1,
			'meta_input'   => array(
				'case_program'     => $c['program'],
				'case_industry'    => $c['industry'],
				'case_stage'       => $c['stage'],
				'spine_color'      => $c['spine_color'],
				'spine_text_color' => $c['spine_text_color'],
				// Команда: строка «Роль: Имена»
				'case_team'        => implode( "\n", array_map( fn( $t ) => $t[0] . ': ' . $t[1], $c['team'] ) ),
				// Результаты: строка «Цифра | Заголовок | Пояснение»
				'case_results'     => implode( "\n", array_map( fn( $r ) => implode( ' | ', $r ), $c['results'] ) ),
			),
		) );
	}

	update_option( 'ruban_cases_v2', 1 );
}, 25 );
