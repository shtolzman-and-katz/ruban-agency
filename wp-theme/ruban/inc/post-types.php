<?php
/**
 * Типы записей: программы (услуги) и кейсы. Новости — обычные записи WordPress.
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', function () {
	register_post_type( 'program', array(
		'labels'       => array(
			'name'          => 'Программы',
			'singular_name' => 'Программа',
			'add_new_item'  => 'Добавить программу',
			'edit_item'     => 'Редактировать программу',
			'menu_name'     => 'Программы (услуги)',
		),
		'public'       => true,
		'has_archive'  => 'programs',
		'rewrite'      => array( 'slug' => 'programs', 'with_front' => false ),
		'menu_icon'    => 'dashicons-portfolio',
		'menu_position' => 5,
		'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'page-attributes', 'custom-fields' ),
		'show_in_rest' => true,
	) );

	register_post_type( 'case_study', array(
		'labels'       => array(
			'name'          => 'Кейсы',
			'singular_name' => 'Кейс',
			'add_new_item'  => 'Добавить кейс',
			'edit_item'     => 'Редактировать кейс',
			'menu_name'     => 'Кейсы',
		),
		'public'       => true,
		'has_archive'  => 'case-studies',
		'rewrite'      => array( 'slug' => 'case-studies', 'with_front' => false ),
		'menu_icon'    => 'dashicons-images-alt2',
		'menu_position' => 6,
		'supports'     => array( 'title', 'editor', 'excerpt', 'thumbnail', 'page-attributes', 'custom-fields' ),
		'show_in_rest' => true,
	) );

	// Поля кейса (панель «Произвольные поля»): корешок для вида «Корешки», блок Программа / Отрасль / Стадия, команда, результаты
	foreach ( array( 'spine_color', 'spine_text_color', 'spine_width', 'spine_width_mobile', 'case_program', 'case_industry', 'case_stage', 'case_team', 'case_results' ) as $key ) {
		register_post_meta( 'case_study', $key, array( 'type' => 'string', 'single' => true, 'show_in_rest' => true ) );
	}
} );
