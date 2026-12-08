<?php
/**
 * Кейсы с shik.agency: Шермонт, Голос, Голос Домократии, УГМК-Застройщик, Theatrum, Заповедник.
 * Данные лежат в inc/cases.json (тот же файл использует статичный прототип), картинки — в assets/img/cases/<slug>/.
 *
 * При смене версии данных (RUBAN_CASES_VERSION) кейсы создаются или обновляются из файла один раз.
 * Прежние демо-кейсы (Red Wing и заглушки) уходят в корзину.
 * Когда кейсы начнут править в админке, версию больше не поднимайте: обновление перезапишет правки.
 */

defined( 'ABSPATH' ) || exit;

const RUBAN_CASES_VERSION = 3;

add_action( 'init', function () {
	if ( (int) get_option( 'ruban_cases_version' ) >= RUBAN_CASES_VERSION || ! post_type_exists( 'case_study' ) ) {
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
		$data = array(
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
		);
		$existing = get_page_by_path( $c['slug'], OBJECT, 'case_study' );
		if ( $existing ) {
			$data['ID'] = $existing->ID;
			wp_update_post( $data );
		} else {
			wp_insert_post( $data );
		}
	}

	// Текст демо-программы от первого лица
	$refresh = get_page_by_path( 'brand-refresh', OBJECT, 'program' );
	if ( $refresh && false !== strpos( $refresh->post_content, 'Мы находим' ) ) {
		wp_update_post( array(
			'ID'           => $refresh->ID,
			'post_content' => str_replace( 'Мы находим то, что всё ещё откликается, убираем лишнее и развиваем бренд', 'Я нахожу то, что всё ещё откликается, убираю лишнее и развиваю бренд', $refresh->post_content ),
		) );
	}

	update_option( 'ruban_cases_version', RUBAN_CASES_VERSION );
}, 25 );
