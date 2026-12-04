import { selfAndAll } from './dom';
/**
 * Универсальный фильтр + поиск. Разметка:
 *  [data-filter-root]
 *    button[data-filter-btn][data-group="type"][data-value="all|..."]   (группы объединяются по И)
 *    input[data-filter-search]                                            (необязательно)
 *    [data-filter-item][data-type="a b"][data-search="текст"]             (атрибут data-<group>, значения через пробел)
 *    [data-filter-empty]  [data-filter-count]
 *  Кнопки получают aria-pressed. Скрытые элементы — атрибут hidden.
 */
export function initFilters(scope: ParentNode = document) {
  selfAndAll<HTMLElement>(scope, '[data-filter-root]').forEach((root) => {
    if (root.dataset.filterReady) return;
    root.dataset.filterReady = '1';
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-filter-btn]')];
    const items = [...root.querySelectorAll<HTMLElement>('[data-filter-item]')];
    const search = root.querySelector<HTMLInputElement>('[data-filter-search]');
    const empty = root.querySelector<HTMLElement>('[data-filter-empty]');
    const count = root.querySelector<HTMLElement>('[data-filter-count]');
    const state: Record<string, string> = {};
    btns.forEach((b) => {
      const g = b.dataset.group || 'type';
      if (b.getAttribute('aria-pressed') === 'true') state[g] = b.dataset.value || 'all';
      state[g] ??= 'all';
    });
    const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').trim();
    const apply = () => {
      const q = search ? norm(search.value) : '';
      let shown = 0;
      items.forEach((it) => {
        const okGroups = Object.entries(state).every(([g, v]) => {
          if (v === 'all') return true;
          const vals = (it.dataset[g] || '').split(/\s+/);
          return vals.includes(v);
        });
        const hay = norm(it.dataset.search || it.textContent || '');
        const okSearch = !q || q.split(/\s+/).every((w) => hay.includes(w));
        const show = okGroups && okSearch;
        it.hidden = !show;
        if (show) shown++;
      });
      if (empty) empty.hidden = shown !== 0;
      if (count) count.textContent = String(shown);
      root.dispatchEvent(new CustomEvent('filter:change', { detail: { shown, state: { ...state }, q } }));
    };
    btns.forEach((b) =>
      b.addEventListener('click', () => {
        const g = b.dataset.group || 'type';
        state[g] = b.dataset.value || 'all';
        btns.filter((x) => (x.dataset.group || 'type') === g).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        apply();
      }),
    );
    search?.addEventListener('input', apply);
    apply();
  });
}
