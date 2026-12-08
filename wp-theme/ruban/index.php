<?php
/**
 * Обычная страница (политики и др.): шапка как у программы + текст.
 * Сгенерировано из static/src (tools/make-theme.mjs).
 */
get_header();
?>
<?php the_post(); ?>
<div class="program-page c-program-page legal-page">
  <div class="program-page__hero c-program-page">
    <header class="hero c-program-page c-hero">
      <div class="hero__head c-hero">
        <small class="text-title-sm c-hero">Документы</small>
        <hgroup class="head head--default c-hero c-head">
          <h1 class="title text-xl c-head"><?php echo esc_html( get_the_title() ); ?></h1>
          <p class="excerpt text-title-sm c-head"><?php echo esc_html( get_the_excerpt() ); ?></p>
        </hgroup>
      </div>
    </header>
  </div>
  <article class="legal"><div class="legal__section legal__content"><?php the_content(); ?></div></article>
</div>

<?php get_footer();
