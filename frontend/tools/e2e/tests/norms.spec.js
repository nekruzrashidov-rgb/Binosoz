// CRM → «Каталог» → «Проверка норм» (PROMPT_RICH_TOWER_MAKSIMUM, stage 2): leaders only; the house, both entrances and the
// apartments in tables «правило — норма — у нас — источник — итог», the mark «Концепт, не заключение экспертизы», a filter,
// one apartment with all its rules, the PDF. The numbers are the server's (norms.json next door is a real answer for block A).
const { test, expect } = require('@playwright/test');
const REPORT = require('./norms.json');

const user = (role) => ({ id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: [role], role, organizationId: 'o1', organizationName: 'Тест' });
const jwt = (exp) => 'h.' + Buffer.from(JSON.stringify({ exp })).toString('base64url') + '.s';

async function open(page, role, lang) {
  const asked = [];
  await page.route('**/api/v1/**', (route) => {
    const u = new URL(route.request().url()), p = u.pathname.replace(/^\/api\/v1/, '');
    const json = (body) => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
    asked.push(p + u.search);
    if (p === '/auth/me') return json(user(role));
    if (p === '/buildings') return json({ items: [{ id: 'b1', nameRu: 'Rich Tower, блок A', name: 'Rich Tower, блок A', blockCode: 'A', floorsCount: 22, organizationId: 'o1', isPublished: true, footprint: [[0, 0], [40, 0], [40, 16], [0, 16]] }], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/buildings/b1/norms') return json(REPORT.house);
    if (p === '/buildings/b1/norms/' + REPORT.flat.flat.id) return json(REPORT.flat);
    if (p === '/buildings/b1/norms.pdf') return route.fulfill({ status: 200, contentType: 'application/pdf', body: '%PDF-1.4\n%%EOF' });
    if (p.startsWith('/notifications/unread')) return json({ count: 0 });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings/.test(p)) return json({});
    return json([]);
  });
  await page.addInitScript(([u, token, l]) => {
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: token, refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    localStorage.setItem('sitora.lang', l);
  }, [user(role), jwt(Math.floor(Date.now() / 1000) + 900), lang || 'ru']);
  await page.goto('/crm#catalog');
  return asked;
}

test('the owner: the house, both entrances, the apartments, one apartment and the PDF', async ({ page }) => {
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const asked = await open(page, 'Owner');
  await page.getByRole('button', { name: 'Проверка норм' }).click();
  const md = page.getByRole('dialog');
  await expect(md).toContainText('Концепт, не заключение экспертизы');
  await expect(md).toContainText('Действующие нормы Таджикистана в открытом доступе не найдены');
  await expect(md.getByRole('region', { name: 'Подъезд 1' }).locator('tbody tr')).toHaveCount(REPORT.house.entrances[0].rows.length);
  await expect(md.getByRole('region', { name: 'Подъезд 2' })).toBeVisible();
  const route = md.getByRole('region', { name: 'Подъезд 1' }).locator('tr[data-rule="route"]');
  await expect(route).toContainText('не больше 25 м');
  await expect(route).toContainText('СП 1.13130.2020');
  await expect(route.locator('.chip')).toHaveText('Да');

  await md.getByRole('button', { name: 'Квартиры' }).click();
  const sun = md.getByRole('region', { name: 'Худший случай по каждому правилу' }).locator('tr[data-rule="sun"]');
  await expect(sun.locator('.chip')).toHaveText('Нет');
  await expect(sun).toContainText(/не проходит \d+ из \d+, хуже всего квартира № \d+/);
  const list = md.getByRole('region', { name: 'Квартиры по номерам' });
  await expect(list.locator('tbody tr')).toHaveCount(REPORT.house.flats.length);
  await md.getByLabel('Показать').selectOption('bad');
  await expect(list.locator('tbody tr')).toHaveCount(REPORT.house.flats.filter((f) => f.failed.length).length);
  await md.getByLabel('Показать').selectOption('all');
  await list.getByRole('button', { name: 'Квартира № ' + REPORT.flat.flat.number, exact: true }).click();
  const one = page.getByRole('dialog', { name: 'Квартира № ' + REPORT.flat.flat.number });
  await expect(one.locator('tbody tr')).toHaveCount(REPORT.flat.rows.length);
  await page.keyboard.press('Escape');
  // nothing on the screen or in the texts claims compliance
  expect(await page.evaluate(() => document.body.innerText)).not.toMatch(/соответствует нормам/i);
  // the wide tables scroll in their own box, the page does not
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
  if (await page.getByRole('dialog').count() === 0) await page.getByRole('button', { name: 'Проверка норм' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Скачать PDF' }).click();
  await expect.poll(() => asked.filter((p) => p === '/buildings/b1/norms.pdf?lang=ru').length).toBe(1);
});

test('the Tajik texts are complete', async ({ page }) => {
  await open(page, 'Owner', 'tg');
  await page.getByRole('button', { name: 'Санҷиши меъёрҳо' }).click();
  await expect(page.getByRole('dialog')).toContainText('Консепсия, хулосаи экспертиза нест');
  await page.getByRole('dialog').getByRole('button', { name: 'Хонаҳо' }).click();
  const text = await page.getByRole('dialog').innerText();
  expect(text).not.toMatch(/norms\.|plans\.room\.|сохтмончӣ|домсоз/);
});

test('a content editor does not see «Проверка норм»', async ({ page }) => {
  await open(page, 'Content');
  await expect(page.locator('.toolbar, .tbl, .empty').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Проверка норм' })).toHaveCount(0);
});
