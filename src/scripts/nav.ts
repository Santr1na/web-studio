/**
 * Мобильное меню: button[data-nav-toggle][aria-controls=id] открывает/закрывает панель #id.
 * Esc и клик по ссылке закрывают меню; блокируется прокрутка страницы.
 */
export function initNav(scope: ParentNode = document) {
  scope.querySelectorAll<HTMLButtonElement>('[data-nav-toggle]').forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute('aria-controls') || '');
    if (!panel) return;
    const set = (open: boolean) => {
      btn.setAttribute('aria-expanded', String(open));
      panel.dataset.open = String(open);
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) panel.querySelector<HTMLElement>('a, button')?.focus();
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    panel.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
    matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) set(false); });
  });
}
