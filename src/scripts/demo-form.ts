import { selfAndAll } from './dom';
/**
 * Честная демо-отправка формы: ничего не уходит в сеть.
 * <form data-demo-form> ... <div data-demo-result hidden></div>
 * Поля с data-summary="Подпись" попадают в итоговую сводку.
 */
export function initDemoForms(scope: ParentNode = document) {
  const forms = selfAndAll<HTMLFormElement>(scope, 'form[data-demo-form]');
  forms.forEach((form) => {
    if (form.dataset.ready) return;
    form.dataset.ready = '1';
    form.noValidate = true;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = [...form.elements].find(
        (el) => el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement ? !el.checkValidity() : false,
      ) as HTMLInputElement | undefined;
      form.querySelectorAll('[aria-invalid="true"]').forEach((el) => el.removeAttribute('aria-invalid'));
      if (invalid) {
        invalid.setAttribute('aria-invalid', 'true');
        const fieldset = invalid.closest('fieldset, .field');
        fieldset?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        invalid.focus({ preventScroll: true });
        form.dispatchEvent(new CustomEvent('demo:invalid', { detail: { field: invalid.name } }));
        if (invalid.type !== 'radio' && invalid.type !== 'checkbox') invalid.reportValidity();
        return;
      }
      const data = new FormData(form);
      const rows: [string, string][] = [];
      form.querySelectorAll<HTMLElement>('[data-summary]').forEach((el) => {
        const n = (el as HTMLInputElement).name;
        if (!n || rows.some(([l]) => l === el.dataset.summary)) return;
        const vals = data.getAll(n).map((v) => {
          const opt = form.querySelector<HTMLElement>(`[name="${n}"][value="${CSS.escape(String(v))}"]`);
          return opt?.dataset.label || String(v);
        }).filter(Boolean);
        if (vals.length) rows.push([el.dataset.summary!, vals.join(', ')]);
      });
      const res = form.querySelector<HTMLElement>('[data-demo-result]') || form.parentElement?.querySelector<HTMLElement>('[data-demo-result]');
      if (res) {
        const list = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v.replace(/</g, '&lt;')}</dd></div>`).join('');
        const tpl = res.dataset.title || 'Заявка сформирована';
        res.innerHTML = `<p class="demo-result__title" tabindex="-1">${tpl}</p>
          ${list ? `<dl class="demo-result__list">${list}</dl>` : ''}
          <p class="demo-result__note">Это демонстрационная форма: данные никуда не отправлены и не сохранены. В рабочей версии заявка может приходить в CRM, Telegram или панель администратора.</p>`;
        res.hidden = false;
        res.querySelector<HTMLElement>('.demo-result__title')?.focus();
      }
      form.dispatchEvent(new CustomEvent('demo:submitted', { detail: Object.fromEntries(data) }));
    });
  });
}
