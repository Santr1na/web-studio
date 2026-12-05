/**
 * Появление элементов при прокрутке: [data-reveal], [data-lines], [data-stagger] (дети получают --i).
 * Один IntersectionObserver на страницу; элемент «проявляется» один раз.
 */
export function initMotion(root: ParentNode = document) {
  const html = document.documentElement;
  if (!html.classList.contains('motion')) return;
  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((p) =>
    [...p.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(i))),
  );
  root.querySelectorAll<HTMLElement>('[data-lines]').forEach((h) =>
    [...h.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--l', String(i))),
  );
  const els = [...root.querySelectorAll<HTMLElement>('[data-reveal], [data-lines]')];
  if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach((e) => io.observe(e));
  // страховка: элементы, оказавшиеся выше экрана (переход по якорю), показываем сразу
  addEventListener('hashchange', () => els.forEach((e) => e.getBoundingClientRect().top < innerHeight && e.classList.add('is-in')));
}
