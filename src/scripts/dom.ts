/** Элементы, подходящие под селектор, включая сам scope (если он элемент и подходит). */
export function selfAndAll<T extends Element>(scope: ParentNode, selector: string): T[] {
  const list = [...scope.querySelectorAll<T>(selector)];
  if (scope instanceof Element && scope.matches(selector)) list.unshift(scope as unknown as T);
  return list;
}
