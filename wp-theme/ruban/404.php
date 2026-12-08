<?php
/**
 * 404: шапка в стиле страницы программы.
 */
get_header();
?>
<div class="program-page c-program-page legal-page">
	<div class="program-page__hero c-program-page">
		<header class="hero c-program-page c-hero">
			<div class="hero__head c-hero">
				<small class="text-title-sm c-hero">404</small>
				<hgroup class="head head--default c-hero c-head">
					<h1 class="title text-xl c-head">Page not found</h1>
					<p class="excerpt text-title-sm c-head"><a href="<?php echo esc_url( home_url( '/' ) ); ?>">Go to the homepage</a></p>
				</hgroup>
			</div>
		</header>
	</div>
</div>
<?php
get_footer();
