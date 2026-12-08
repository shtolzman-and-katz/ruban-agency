<?php
/**
 * Архив кейсов: /case-studies/.
 * Сгенерировано из static/src (tools/make-theme.mjs).
 */
get_header();
?>
<div class="case-studies-page c-case-studies-page" style="--spine-delay:0.05;"><hgroup class="case-studies-page__head c-case-studies-page c-hgroup"><h1 class="primary c-hgroup">Кейсы</h1><p class="c-hgroup">Спроектируйте настолько желанное будущее, что оно станет неизбежным.</p></hgroup><section class="overview c-case-studies-page"><div class="shelf c-case-studies-page"><?php $q = new WP_Query( array( 'post_type' => 'case_study', 'posts_per_page' => -1, 'orderby' => array( 'menu_order' => 'ASC', 'date' => 'DESC' ) ) ); while ( $q->have_posts() ) : $q->the_post(); $i = $q->current_post; ?><div class="card c-case-studies-page c-case-card" style="--index:<?php echo (int) $i; ?>;--card-ratio:<?php echo esc_attr( ruban_card_ratio( $i ) ); ?>;"><div class="card__inner c-case-card"><?php $cover = ruban_case_cover(); if ( $cover ) : ?><img class="card__cover c-case-card" src="<?php echo esc_url( $cover ); ?>" alt="" draggable="false" loading="lazy"><?php else : ?><div class="ph card__cover c-case-card" role="img"></div><?php endif; ?><p class="c-case-card"><a href="<?php echo esc_url( get_permalink() ); ?>" draggable="false" class="card c-case-card"><span class="c-case-card"><?php echo esc_html( get_the_title() ); ?></span></a></p></div></div><?php endwhile; wp_reset_postdata(); ?></div></section></div>
<?php get_footer();
