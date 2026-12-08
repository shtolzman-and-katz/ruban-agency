<?php
/**
 * Страница контактов (slug: contacts). Форма: Contact Form 7, если задан ID в опции ruban_cf7_id, иначе статичная форма.
 * Сгенерировано из static/src (tools/make-theme.mjs).
 */
get_header();
?>
<div class="program-page c-program-page contacts-page">
  <div class="program-page__hero c-program-page">
    <header class="hero c-program-page c-hero">
      <div class="hero__head c-hero">
        <small class="text-title-sm c-hero">Contacts</small>
        <hgroup class="head head--default c-hero c-head">
          <h1 class="title text-xl c-head">Work with us</h1>
          <p class="excerpt text-title-sm c-head">Tell us where your brand needs to go.</p>
        </hgroup>
      </div>
    </header>
  </div>

  <div class="meta-story-grid c-program-page">
    <div class="text-scroll-fill story c-program-page c-text-scroll-fill" noscroll="false" theme="light">
      <p class="c-text-scroll-fill"><span class="c-text-scroll-fill" style="background-size: 0% 100%;">We partner with leaders ready to move their companies upmarket. Write to us about a new project, and we will get back to you within one business day.</span></p>
    </div>
    <div class="meta c-program-page">
      <dl class="c-program-page">
        <dt class="c-program-page">New business</dt>
        <dd class="c-program-page"><a href="mailto:hello@ruban.agency">hello@ruban.agency</a></dd>
      </dl>
      <dl class="c-program-page">
        <dt class="c-program-page">Phone</dt>
        <dd class="c-program-page"><a href="tel:+70000000000">+7 000 000-00-00</a></dd>
      </dl>
      <dl class="c-program-page">
        <dt class="c-program-page">Office</dt>
        <dd class="c-program-page">Moscow, Street name, 1</dd>
      </dl>
    </div>
  </div>

  <section class="wrapper c-program-page c-features">
    <div class="features c-features" theme="dark">
      <hgroup class="c-features c-hgroup">
        <h2 class="secondary c-hgroup">Get in touch</h2>
        <p class="c-hgroup">Choose the right contact and we will route your request.</p>
      </hgroup>
      <dl class="c-features">
        <div class="c-features"><dt class="c-features">New business</dt><dd class="c-features"><a href="mailto:hello@ruban.agency">hello@ruban.agency</a></dd></div>
        <div class="c-features"><dt class="c-features">Press</dt><dd class="c-features"><a href="mailto:press@ruban.agency">press@ruban.agency</a></dd></div>
        <div class="c-features"><dt class="c-features">Careers</dt><dd class="c-features"><a href="mailto:jobs@ruban.agency">jobs@ruban.agency</a></dd></div>
        <div class="c-features"><dt class="c-features">Telegram</dt><dd class="c-features"><a href="https://t.me/">@ruban_agency</a></dd></div>
        <div class="c-features"><dt class="c-features">Office hours</dt><dd class="c-features">Mon–Fri, 10:00–19:00 (MSK)</dd></div>
        <div class="c-features"><dt class="c-features">Address</dt><dd class="c-features">Moscow, Street name, 1</dd></div>
      </dl>
    </div>
  </section>

  <section class="wrapper c-program-page c-features">
    <div class="features c-features" theme="alt">
      <hgroup class="c-features c-hgroup">
        <h2 class="secondary c-hgroup">Start a project</h2>
        <p class="c-hgroup">A few details help us prepare for the first call.</p>
      </hgroup>
      <?php if ( shortcode_exists( 'contact-form-7' ) && get_option( 'ruban_cf7_id' ) ) { echo do_shortcode( '[contact-form-7 id="' . absint( get_option( 'ruban_cf7_id' ) ) . '" html_class="contact-form"]' ); } else { ?><form class="contact-form" action="#" method="post" novalidate>
        <label class="contact-form__field"><span>Name</span><input type="text" name="name" autocomplete="name" required></label>
        <label class="contact-form__field"><span>Company</span><input type="text" name="company" autocomplete="organization"></label>
        <label class="contact-form__field"><span>Email</span><input type="email" name="email" autocomplete="email" required></label>
        <label class="contact-form__field"><span>Phone</span><input type="tel" name="phone" autocomplete="tel"></label>
        <label class="contact-form__field contact-form__field--wide"><span>Tell us about the task</span><textarea name="message" rows="4"></textarea></label>
        <label class="contact-form__consent"><input type="checkbox" name="consent" required><span>I agree to the <a href="<?php echo esc_url( home_url( '/personal-data/' ) ); ?>">processing of personal data</a> and accept the <a href="<?php echo esc_url( home_url( '/privacy/' ) ); ?>">privacy policy</a>.</span></label>
        <div class="contact-form__actions">
          <button type="submit" class="button button--solid c-button-solid">Send request</button>
          <p class="contact-form__status" role="status" aria-live="polite"></p>
        </div>
      </form><?php } ?>
    </div>
  </section>
</div>

<?php get_footer();
