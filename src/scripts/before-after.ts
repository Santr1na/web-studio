import { selfAndAll } from './dom';
/** Сравнение «до/после»: [data-ba] > input[type=range][data-ba-range]. Позиция пишется в CSS-переменную --ba. */
export function initBeforeAfter(scope: ParentNode = document) {
  selfAndAll<HTMLElement>(scope, '[data-ba]').forEach((root) => {
    const r = root.querySelector<HTMLInputElement>('[data-ba-range]');
    if (!r) return;
    const set = () => root.style.setProperty('--ba', `${r.value}%`);
    r.addEventListener('input', set);
    set();
  });
}
