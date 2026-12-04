/** Появление при прокрутке: [data-reveal] получает .is-in. Анимацию описывает CSS сайта; при reduced-motion элементы видны сразу. */
export function initReveal(scope: ParentNode = document) {
  const els = [...scope.querySelectorAll<HTMLElement>('[data-reveal]')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    els.forEach((e) => e.classList.add('is-in'));
    return;
  }
  document.documentElement.classList.add('reveal-ready');
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }),
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  els.forEach((e) => io.observe(e));
}
