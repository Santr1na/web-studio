const rub = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });

/** 12 500 ₽ — неразрывные пробелы, как принято в русской типографике */
export function money(value: number, prefix = ''): string {
  return `${prefix}${rub.format(Math.round(value))} ₽`;
}

export function plural(n: number, forms: [string, string, string]): string {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}
