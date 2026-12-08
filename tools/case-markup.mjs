// Разметка картинок кейса в классах Collins. Используют apply-cases.mjs (прототип, готовые значения)
// и make-theme.mjs (тема, PHP-вставки вместо значений).
// im: { src, w, h, ratio, orientation, full } — строки, подставляются как есть.

// Лента вверху страницы кейса
export const carouselAsset = (im) =>
  `<div class="asset c-gallery" orientation="${im.orientation}" style="--aspect-ratio:${im.ratio};"><img class="carousel__image c-gallery" src="${im.src}" alt="" draggable="false" loading="lazy"></div>`;

// Три картинки в карточке «Открыть галерею»
export const exploreImg = (im) =>
  `<div class="img c-gallery"><img class="c-gallery" src="${im.src}" alt="" draggable="false" loading="lazy"></div>`;

// Шторка галереи: full — во всю ширину, иначе в половину
export const sheetItem = (im, fullClass) =>
  `<div class="gallerysheet__media gallerysheet__asset ${fullClass} c-gallery"><div class="asset-motion c-gallery" style="aspect-ratio: ${im.w} / ${im.h};"><img class="gallerysheet__media ${fullClass} c-gallery" src="${im.src}" alt="" loading="lazy" style="aspect-ratio: ${im.w} / ${im.h};"></div></div>`;

// Обложка карточки кейса (полка, «Другие кейсы»)
export const coverImg = (src, cls) => `<img class="${cls}" src="${src}" alt="" draggable="false" loading="lazy">`;

// Значения для прототипа
export const staticImage = (slug, i) => ({
  src: `/assets/img/cases/${slug}/${i.file}`,
  w: String(i.w),
  h: String(i.h),
  ratio: String(i.w / i.h),
  orientation: i.w >= i.h ? 'landscape' : 'portrait',
  full: i.full,
});
