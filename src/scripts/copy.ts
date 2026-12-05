/**
 * Кнопки «Скопировать текст»: [data-copy="<id элемента с текстом>"], статус — [data-copy-status] рядом.
 * Если буфер обмена недоступен, текст выделяется для ручного копирования.
 */
export function initCopyButtons(root: ParentNode = document) {
  root.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
    if (btn.dataset.copyReady) return;
    btn.dataset.copyReady = '1';
    btn.addEventListener('click', async () => {
      const src = document.getElementById(btn.dataset.copy!);
      const status = btn.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
      if (!src) return;
      const text = 'value' in src ? (src as HTMLTextAreaElement).value : src.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        if (status) status.textContent = 'Текст скопирован — вставьте его в сообщение.';
      } catch {
        if (src instanceof HTMLTextAreaElement) src.select();
        else { const r = document.createRange(); r.selectNodeContents(src); const s = getSelection(); s?.removeAllRanges(); s?.addRange(r); }
        if (status) status.textContent = 'Текст выделен — скопируйте его сочетанием Ctrl+C.';
      }
    });
  });
}
