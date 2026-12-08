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

	$home = $page( 'Home', 'home' );
	$news = $page( 'Arts & Culture', 'news' );
	$page( 'Contacts', 'contacts' );
	$page( 'Privacy Policy', 'privacy', '<p>Placeholder text. Replace it with the final wording approved by your lawyer.</p>', 'Last updated: December 2026.' );
	$page( 'Personal Data Processing Policy', 'personal-data', '<p>Placeholder text. Replace it with the final wording approved by your lawyer.</p>', 'Consent and rules for processing personal data.' );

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
			array( 'Brand Refresh', 'brand-refresh', 'Stay Relevant. Stay Valuable.', "If your brand is slowly becoming irrelevant, it's costing you 1-3% of market share every year. Our Brand Refresh Program stops the fade. We identify what still resonates, eliminate what doesn't, and evolve your brand to reclaim distinction and desirability." ),
			array( 'Reposition', 'reposition', 'Don’t Become the Best. Become the Only.', '' ),
			array( 'Expansion', 'expansion', 'Enter New Markets with an Edge.', '' ),
			array( 'Turnaround', 'turnaround', 'Make Your Next Move Your Turning Point.', '' ),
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
			'post_excerpt' => 'Making the case for premium through craft.',
			'post_content' => '<p>Founded in 1905, Red Wing Shoes is one of the rare American brands worn on both factory floors and fashion runways. OSHA-compliant on concrete pours. Coveted in Louis Vuitton collaborations.</p><p>But that dual appeal had become a problem.</p>',
			'meta_input'   => array( 'spine_color' => '#a3adbd', 'spine_text_color' => '#fff' ),
		) );
	}
	if ( ! get_posts( array( 'post_type' => 'post', 'name' => 'red-hot-x-collins', 'numberposts' => 1 ) ) ) {
		$cat = wp_insert_term( 'Collaborations', 'category', array( 'description' => 'Co-creating new perspectives with cultural institutions', 'slug' => 'collaborations' ) );
		wp_insert_post( array(
			'post_type'     => 'post',
			'post_status'   => 'publish',
			'post_title'    => 'Red Hot x COLLINS',
			'post_name'     => 'red-hot-x-collins',
			'post_content'  => '<p>36 years ago, the Red Hot Organization made an album to fight an exploding plague. AIDS. 30 albums later, they haven’t stopped.</p>',
			'post_category' => is_wp_error( $cat ) ? array() : array( $cat['term_id'] ),
		) );
	}

	update_option( 'ruban_setup_done', 1 );
	flush_rewrite_rules();
}
