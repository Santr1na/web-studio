import { test, expect } from '@playwright/test';
import { projects } from '../src/data/projects';
import { prices } from '../src/data/pricing';
import { studio } from '../src/data/site';

const TG = `https://t.me/${studio.contacts.telegram}`;
const VK = studio.contacts.vk;
const MAIL = `mailto:${studio.contacts.email}`;

test('контакты: шапка, первый экран и подвал главной ведут в Telegram, ВК и на почту', async ({ page }, info) => {
  await page.goto('');
  const hero = page.locator('.pf-hero__contact');
  await expect(hero.locator('a[data-channel="telegram"]')).toHaveAttribute('href', new RegExp(`^${TG}\\?text=`));
  await expect(hero.locator('a[data-channel="vk"]')).toHaveAttribute('href', VK);
  await expect(hero.locator('a[data-channel="email"]')).toHaveAttribute('href', new RegExp(`^${MAIL}\\?subject=`));
  const foot = page.locator('.pf-footer');
  await expect(foot.locator(`a[href="${TG}"]`)).toBeVisible();
  await expect(foot.locator(`a[href="${VK}"]`)).toBeVisible();
  await expect(foot.locator(`a[href="${MAIL}"]`)).toBeVisible();
  await expect(foot.locator(`a[href="${studio.contacts.github}"]`)).toBeVisible();
  if (info.project.name === 'desktop') {
    await expect(page.locator('.pf-header__contact a[data-channel="telegram"]')).toBeVisible();
  } else {
    await page.locator('[data-nav-toggle]').click();
    await expect(page.locator('#pf-menu a[data-channel="telegram"]')).toBeVisible();
  }
  // внешние ссылки открываются в новой вкладке и безопасно
  for (const a of await page.locator('a[data-channel="telegram"], a[data-channel="vk"]').all()) {
    await expect(a).toHaveAttribute('target', '_blank');
    await expect(a).toHaveAttribute('rel', /noopener/);
  }
});

test('цены на главной берутся из конфига и примечание о стоимости на месте', async ({ page }) => {
  await page.goto('');
  const rows = page.locator('#prices [data-price]');
  await expect(rows).toHaveCount(prices.length);
  await expect(page.locator('[data-price="landing"]')).toContainText('15 000');
  await expect(page.locator('[data-price="support"]')).toContainText('в месяц');
  await expect(page.locator('[data-price="automation"]')).toContainText('Индивидуальная оценка');
  await expect(page.locator('#prices')).toContainText('Окончательная стоимость зависит от сложности');
});

test('страница контактов: каналы и бриф с отправкой текста', async ({ page }) => {
  await page.goto('contact/');
  await expect(page.locator('.pf-channel')).toHaveCount(3);
  await expect(page.getByText('скоро появятся')).toHaveCount(0);
  await page.getByLabel('Пара слов о задаче').fill('Нужен сайт для шиномонтажа');
  const tg = page.locator('[data-brief-send="telegram"]');
  await expect(tg).toHaveAttribute('href', /text=.*%D1%88%D0%B8%D0%BD%D0%BE%D0%BC%D0%BE%D0%BD%D1%82%D0%B0%D0%B6/);
  await expect(page.locator('[data-brief-send="email"]')).toHaveAttribute('href', /^mailto:.*body=/);
});

test('кейс: блок «Хочу похожий сайт» с текстом про этот проект; правка текста попадает в ссылки', async ({ page }) => {
  const p = projects.find((x) => x.slug === 'detailing')!;
  await page.goto(`projects/${p.slug}/`);
  const ta = page.locator('#inquiry textarea');
  await expect(ta).toHaveValue(new RegExp(p.of));
  await ta.fill('Привет, нужен похожий сайт');
  await expect(page.locator('#inquiry a[data-channel="email"]')).toHaveAttribute('href', /body=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82/);
  await expect(page.locator('#inquiry a[data-channel="telegram"]')).toHaveAttribute('href', /\?text=%D0%9F%D1%80%D0%B8%D0%B2%D0%B5%D1%82/);
});

for (const p of projects) {
  test(`демо ${p.slug}: «Хочу похожий сайт» открывает готовое сообщение и три канала связи`, async ({ page }) => {
    await page.goto(`demos/${p.slug}/`);
    const want = page.getByTestId('want-similar');
    await want.locator('summary').click();
    await expect(want.locator('textarea')).toBeVisible();
    await expect(want.locator('textarea')).toHaveValue(new RegExp(`демонстрационный сайт ${p.of.replace(/[«»]/g, '.')}`));
    await expect(want.locator('a[data-channel="telegram"]')).toHaveAttribute('href', new RegExp(`^${TG}\\?text=`));
    await expect(want.locator('a[data-channel="vk"]')).toHaveAttribute('href', VK);
    await expect(want.locator('a[data-channel="email"]')).toHaveAttribute('href', /^mailto:.*subject=.*body=/);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.keyboard.press('Escape');
    await expect(want.locator('textarea')).toBeHidden();
  });
}
