<?php
/**
 * Услуги (тип записи program, адрес /uslugi/<slug>/) и SEO.
 *
 * Данные услуг лежат в inc/services.json: заголовок, подзаголовок, вводный текст, блоки
 * «Для чего», «Состав работ», «Типичные задачи», FAQ, срок, цена, SEO-заголовок и описание.
 * Заголовок, подзаголовок и вводный текст при смене RUBAN_SERVICES_VERSION переносятся в записи
 * один раз (дальше их можно править в админке). Блоки страницы всегда берутся из файла по slug.
 * Прежние демо-программы (копия Collins) уходят в корзину.
 */

defined( 'ABSPATH' ) || exit;

const RUBAN_SERVICES_VERSION = 1;

function ruban_services(): array {
	static $all = null;
	if ( null === $all ) {
		$all = array();
		foreach ( (array) json_decode( (string) file_get_contents( __DIR__ . '/services.json' ), true ) as $s ) {
			$all[ $s['slug'] ] = $s;
		}
	}
	return $all;
}

// Данные услуги для текущей записи (или по slug). Пустой массив, если услуги нет в файле.
function ruban_service( ?string $slug = null ): array {
	if ( null === $slug ) {
		$post = get_post();
		$slug = $post ? $post->post_name : '';
	}
	return ruban_services()[ $slug ] ?? array();
}

// Список строк/пар из данных услуги; пустой массив, если поля нет.
function ruban_service_list( string $key ): array {
	$s = ruban_service();
	return isset( $s[ $key ] ) && is_array( $s[ $key ] ) ? $s[ $key ] : array();
}

add_action( 'init', function () {
	if ( (int) get_option( 'ruban_services_version' ) >= RUBAN_SERVICES_VERSION || ! post_type_exists( 'program' ) ) {
		return;
	}
	foreach ( array( 'brand-refresh', 'reposition', 'expansion', 'turnaround' ) as $old ) {
		$post = get_page_by_path( $old, OBJECT, 'program' );
		if ( $post ) {
			wp_trash_post( $post->ID );
		}
	}
	$i = 0;
	foreach ( ruban_services() as $slug => $s ) {
		$data = array(
			'post_type'    => 'program',
			'post_status'  => 'publish',
			'post_title'   => $s['title'],
			'post_name'    => $slug,
			'post_excerpt' => $s['excerpt'],
			'post_content' => $s['intro'],
			'menu_order'   => $i++,
		);
		$existing = get_page_by_path( $slug, OBJECT, 'program' );
		if ( $existing ) {
			$data['ID'] = $existing->ID;
			wp_update_post( $data );
		} else {
			wp_insert_post( $data );
		}
	}
	update_option( 'ruban_services_version', RUBAN_SERVICES_VERSION );
	flush_rewrite_rules();
}, 26 );

/* ---------------------------------------------------------------------------
 * SEO: заголовок вкладки, description, canonical, разметка Schema.org
 * ------------------------------------------------------------------------- */

const RUBAN_HOME_TITLE = 'RUBAN — брендинг под ключ: позиционирование, айдентика, коммуникации';
const RUBAN_HOME_DESC  = 'Брендинг под ключ для собственников и маркетологов: позиционирование, айдентика, брендбук, коммуникационная стратегия и рекламный креатив в одном проекте.';

add_filter( 'pre_get_document_title', function ( $title ) {
	if ( is_front_page() ) {
		return RUBAN_HOME_TITLE;
	}
	if ( is_singular( 'program' ) && ! empty( ruban_service()['seo_title'] ) ) {
		return ruban_service()['seo_title'];
	}
	if ( is_post_type_archive( 'program' ) ) {
		return 'Услуги брендинга: позиционирование, айдентика, брендбук, упаковка | RUBAN';
	}
	return $title;
} );

function ruban_meta_description(): string {
	if ( is_front_page() ) {
		return RUBAN_HOME_DESC;
	}
	if ( is_singular( 'program' ) && ! empty( ruban_service()['seo_description'] ) ) {
		return ruban_service()['seo_description'];
	}
	if ( is_post_type_archive( 'program' ) ) {
		return 'Услуги брендинга: брендинг под ключ, разработка бренда с нуля, позиционирование, айдентика и фирменный стиль, брендбук, упаковка, коммуникационная стратегия, креатив, нейминг, ребрендинг.';
	}
	if ( is_post_type_archive( 'case_study' ) ) {
		return 'Кейсы по брендингу: позиционирование, айдентика и коммуникации для девелоперов, культурных проектов и бизнеса.';
	}
	if ( is_singular() ) {
		$post = get_post();
		$text = $post->post_excerpt ? $post->post_excerpt : wp_strip_all_tags( $post->post_content );
		return trim( mb_substr( preg_replace( '/\s+/u', ' ', $text ), 0, 160 ) );
	}
	return '';
}

add_action( 'wp_head', function () {
	$desc = ruban_meta_description();
	if ( $desc ) {
		printf( '<meta name="description" content="%s">' . "\n", esc_attr( $desc ) );
		printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $desc ) );
	}
	printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( wp_get_document_title() ) );
	printf( '<meta property="og:type" content="website">' . "\n" );
	printf( '<meta property="og:locale" content="ru_RU">' . "\n" );

	$graph = array();
	if ( is_front_page() ) {
		$graph[] = array(
			'@type'       => 'ProfessionalService',
			'name'        => 'RUBAN',
			'url'         => home_url( '/' ),
			'description' => RUBAN_HOME_DESC,
			'areaServed'  => 'RU',
		);
	}
	if ( is_singular( 'program' ) && ruban_service() ) {
		$s       = ruban_service();
		$graph[] = array(
			'@type'       => 'Service',
			'name'        => get_the_title(),
			'serviceType' => $s['title'],
			'description' => $s['seo_description'] ?? '',
			'url'         => get_permalink(),
			'provider'    => array( '@type' => 'ProfessionalService', 'name' => 'RUBAN', 'url' => home_url( '/' ) ),
			'areaServed'  => 'RU',
		);
		if ( ! empty( $s['faq'] ) ) {
			$graph[] = array(
				'@type'      => 'FAQPage',
				'mainEntity' => array_map( fn( $f ) => array(
					'@type'          => 'Question',
					'name'           => $f['q'],
					'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $f['a'] ),
				), $s['faq'] ),
			);
		}
		$graph[] = array(
			'@type'           => 'BreadcrumbList',
			'itemListElement' => array(
				array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Главная', 'item' => home_url( '/' ) ),
				array( '@type' => 'ListItem', 'position' => 2, 'name' => 'Услуги', 'item' => get_post_type_archive_link( 'program' ) ),
				array( '@type' => 'ListItem', 'position' => 3, 'name' => get_the_title(), 'item' => get_permalink() ),
			),
		);
	}
	if ( $graph ) {
		echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ) . "</script>\n";
	}
}, 2 );
