import { selfAndAll } from './dom';
/**
 * Лёгкий лайтбокс на <dialog>. Разметка: a[data-lightbox="group"][href=большое_фото] > img[alt].
 * Клавиатура: ←/→, Esc. Фокус возвращается на ссылку.
 */
let dialog: HTMLDialogElement | null = null;
function ensure() {
  if (dialog) return dialog;
  dialog = document.createElement('dialog');
  dialog.className = 'ws-lightbox';
  dialog.setAttribute('aria-label', 'Просмотр изображения');
  dialog.innerHTML = `
    <figure><img alt="" /><figcaption></figcaption></figure>
    <button type="button" class="ws-lb-btn ws-lb-close" aria-label="Закрыть">✕</button>
    <button type="button" class="ws-lb-btn ws-lb-prev" aria-label="Предыдущее">←</button>
    <button type="button" class="ws-lb-btn ws-lb-next" aria-label="Следующее">→</button>`;
  const style = document.createElement('style');
  style.textContent = `
  .ws-lightbox{border:0;padding:0;max-width:100vw;max-height:100vh;width:100vw;height:100vh;background:rgba(8,8,8,.94);color:#eee}
  .ws-lightbox::backdrop{background:rgba(0,0,0,.6)}
  .ws-lightbox figure{margin:0;height:100%;display:grid;place-items:center;padding:56px 64px;box-sizing:border-box;grid-template-rows:1fr auto;gap:12px}
  .ws-lightbox img{max-width:100%;max-height:calc(100vh - 140px);object-fit:contain;display:block}
  .ws-lightbox figcaption{font:14px/1.4 system-ui,sans-serif;color:#bbb;text-align:center}
  .ws-lb-btn{position:absolute;background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.2);width:48px;height:48px;border-radius:50%;font-size:18px;cursor:pointer}
  .ws-lb-btn:hover{background:rgba(255,255,255,.18)} .ws-lb-btn:focus-visible{outline:2px solid #fff;outline-offset:2px}
  .ws-lb-close{top:14px;right:14px}.ws-lb-prev{left:14px;top:50%;translate:0 -50%}.ws-lb-next{right:14px;top:50%;translate:0 -50%}
  @media (max-width:640px){.ws-lightbox figure{padding:64px 8px 80px}.ws-lb-prev,.ws-lb-next{top:auto;bottom:16px;translate:none}.ws-lb-prev{left:calc(50% - 60px)}.ws-lb-next{right:calc(50% - 60px)}}`;
  document.head.append(style);
  document.body.append(dialog);
  return dialog;
}
export function initLightbox(scope: ParentNode = document) {
  const links = selfAndAll<HTMLAnchorElement>(scope, 'a[data-lightbox]');
  links.forEach((a) => {
    if (a.dataset.lbReady) return;
    a.dataset.lbReady = '1';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const group = links.filter((x) => x.dataset.lightbox === a.dataset.lightbox && !x.closest('[hidden]'));
      let i = group.indexOf(a);
      const d = ensure();
      const img = d.querySelector('img')!;
      const cap = d.querySelector('figcaption')!;
      const show = () => {
        const cur = group[i];
        const thumb = cur.querySelector('img');
        img.src = cur.href;
        img.alt = thumb?.alt || '';
        cap.textContent = cur.dataset.caption || thumb?.alt || '';
      };
      const step = (n: number) => { i = (i + n + group.length) % group.length; show(); };
      d.querySelector<HTMLButtonElement>('.ws-lb-prev')!.onclick = () => step(-1);
      d.querySelector<HTMLButtonElement>('.ws-lb-next')!.onclick = () => step(1);
      d.querySelector<HTMLButtonElement>('.ws-lb-close')!.onclick = () => d.close();
      d.onkeydown = (ev) => { if (ev.key === 'ArrowLeft') step(-1); if (ev.key === 'ArrowRight') step(1); };
      d.onclick = (ev) => { if (ev.target === d || (ev.target as HTMLElement).tagName === 'FIGURE') d.close(); };
      d.onclose = () => a.focus();
      show();
      d.showModal();
    });
  });
}
