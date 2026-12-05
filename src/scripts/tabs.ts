import { selfAndAll } from './dom';
/** Доступные вкладки: [data-tabs] > [role=tablist] > button[role=tab][aria-controls] ; панели [role=tabpanel]. Стрелки ←/→. */
export function initTabs(scope: ParentNode = document) {
  selfAndAll<HTMLElement>(scope, '[data-tabs]').forEach((root) => {
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
    if (!tabs.length) return;
    const select = (t: HTMLButtonElement, focus = false) => {
      tabs.forEach((x) => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls') || '');
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
      root.dispatchEvent(new CustomEvent('tabs:change', { detail: t.dataset.value }));
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') select(tabs[(i + 1) % tabs.length], true);
        if (e.key === 'ArrowLeft') select(tabs[(i - 1 + tabs.length) % tabs.length], true);
      });
    });
    select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
  });
}
