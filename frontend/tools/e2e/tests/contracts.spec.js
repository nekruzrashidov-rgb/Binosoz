// Contracts from templates with a mocked API (1.1): the owner fills the company details and saves a template with
// {{fields}} inserted by a click; in a deal «Документы» → «Сформировать договор» shows the number and what is missing,
// the button stays off until the data is complete; the formed PDF appears in the deal's documents with its version.
const { test, expect } = require('@playwright/test');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };
const jwt = (exp) => 'h.' + Buffer.from(JSON.stringify({ exp })).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_') + '.s';
const DEAL = { id: 'd1', apartmentId: 'a1', apartmentNumber: 45, blockCode: 'A', buildingName: 'Rich Tower', customerId: 'c1', customerName: 'Покупатель Тестов', stage: 'Contract', price: 120500, discount: 0, finalPrice: 120500, currency: 'TJS', createdAt: '2026-11-20T08:00:00Z' };
const FIELDS = [{ key: 'contract.number', label: 'Номер договора', optional: false }, { key: 'buyer.passport', label: 'Покупатель: паспорт', optional: false }, { key: 'deal.priceInWords', label: 'Цена прописью', optional: false }];

async function mockApi(page) {
  const s = { templates: [], requisites: { legalName: null, inn: null, bankName: null, bankAccount: null, bik: null, director: null, legalAddress: null }, docs: [], passport: false, saved: [] };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const m = req.method();
    const body = () => { try { return JSON.parse(req.postData() || '{}'); } catch (e) { return {}; } };
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, OWNER);
    if (p === '/buildings') return json(200, { items: [{ id: 'b1', nameRu: 'Rich Tower', name: 'Rich Tower', floorsCount: 20, organizationId: 'o1' }], page: 1, pageSize: 100, totalCount: 1 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (p === '/contract-templates/fields') return json(200, FIELDS);
    if (p === '/contract-templates' && m === 'GET') return json(200, s.templates);
    if (p === '/contract-templates' && m === 'POST') {
      const b = body(); s.saved.push(b);
      const tp = { id: 't' + (s.templates.length + 1), kind: b.kind, lang: b.lang, name: b.name, body: b.body, numberMask: b.numberMask || 'ДКП-{yyyy}-{0001}', version: 1, isActive: b.isActive, updatedAt: '2026-11-28T08:00:00Z' };
      s.templates.push(tp); return json(201, tp);
    }
    if (p === '/owner/requisites' && m === 'GET') return json(200, s.requisites);
    if (p === '/owner/requisites' && m === 'PUT') { s.requisites = body(); return json(200, s.requisites); }
    if (p === '/deals') return json(200, { items: [DEAL], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/deals/d1') return json(200, DEAL);
    if (p === '/apartments/a1') return json(200, { id: 'a1', number: 45, blockCode: 'A', floorNumber: 7, rooms: 2, area: 65.4, buildingId: 'b1', status: 'Sold', price: 120500, currency: 'TJS' });
    if (p === '/customers/c1') return json(200, { id: 'c1', fullName: DEAL.customerName, phone: '+992900000001' });
    if (p === '/deals/d1/schedule') return json(404, { title: 'Нет графика', status: 404 });
    if (p === '/deals/d1/documents') return json(200, s.docs);
    if (p === '/deals/d1/contracts/preview') {
      const missing = s.passport ? [] : [{ key: 'buyer.passport', label: 'Покупатель: паспорт', optional: false }];
      return json(200, { templateId: body().templateId, kind: 'Sale', numberPreview: s.docs.length ? 'ДКП-2026-0001' : 'ДКП-2026-0001', numberIsNew: !s.docs.length, missing });
    }
    if (p === '/deals/d1/contracts') {
      const version = s.docs.length + 1;
      const doc = { id: 'doc' + version, dealId: 'd1', type: 'Contract', fileName: 'ДКП-2026-0001 v' + version + '.pdf', contentType: 'application/pdf', sizeBytes: 20480, createdAt: '2026-11-28T08:00:00Z', contractNumber: 'ДКП-2026-0001', version };
      s.docs.unshift(doc);
      return json(201, { document: doc, contractNumber: 'ДКП-2026-0001', version });
    }
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    sessionStorage.setItem('seeded', '1');
  }, OWNER);
  return s;
}

test('owner: company details and a contract template with fields inserted by a click', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page);
  await page.goto('/crm#contracts');
  await expect(page.getByRole('heading', { name: 'Реквизиты' })).toBeVisible();
  await expect(page.getByText('Шаблонов пока нет')).toBeVisible();

  await page.locator('input[name="legalName"]').fill('ООО «Тест Строй»');
  await page.locator('input[name="inn"]').fill('020012345');
  await page.getByRole('button', { name: 'Сохранить' }).first().click();
  await expect.poll(() => s.requisites.legalName).toBe('ООО «Тест Строй»');

  await page.getByRole('button', { name: 'Новый шаблон' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.locator('input[name="name"]').fill('ДКП русский');
  await dialog.locator('textarea[name="body"]').fill('# Договор № ');
  await dialog.getByRole('button', { name: 'Номер договора' }).click();
  await dialog.locator('textarea[name="body"]').press('End');
  await dialog.locator('textarea[name="body"]').type('\nЦена: ');
  await dialog.getByRole('button', { name: 'Цена прописью' }).click();
  await dialog.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => s.saved.length).toBe(1);
  expect(s.saved[0]).toMatchObject({ kind: 'Sale', lang: 'ru', name: 'ДКП русский', isActive: true });
  expect(s.saved[0].body).toContain('{{contract.number}}');
  expect(s.saved[0].body).toContain('{{deal.priceInWords}}');
  await expect(page.locator('.ctr-card')).toContainText('ДКП русский');
  await expect(page.locator('.ctr-card')).toContainText('Купли-продажи (ДКП)');
  expect(errors).toEqual([]);
});

test('deal: «Сформировать договор» names the missing data, then forms the PDF into the documents', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page);
  s.templates.push({ id: 't1', kind: 'Sale', lang: 'ru', name: 'ДКП русский', body: '# Договор {{contract.number}}', numberMask: 'ДКП-{yyyy}-{0001}', version: 1, isActive: true, updatedAt: '2026-11-28T08:00:00Z' });
  await page.goto('/crm#deals');
  await page.getByText('Покупатель Тестов').first().click();
  await page.getByRole('button', { name: 'Документы' }).click();
  await page.getByRole('button', { name: 'Сформировать договор' }).click();

  const dialog = page.getByRole('dialog', { name: 'Договор по шаблону' });
  await expect(dialog.locator('.ctr-check')).toContainText('ДКП-2026-0001');
  await expect(dialog.locator('.ctr-missing')).toContainText('Покупатель: паспорт');
  await expect(dialog.getByRole('button', { name: 'Сформировать PDF' })).toBeDisabled();

  // The passport is filled in elsewhere; the check again — now the button works.
  s.passport = true;
  await dialog.locator('select').dispatchEvent('change');
  await expect(dialog.getByRole('button', { name: 'Сформировать PDF' })).toBeEnabled();
  await dialog.getByRole('button', { name: 'Сформировать PDF' }).click();
  await expect(page.getByText('Договор ДКП-2026-0001 (версия 1) — в документах сделки')).toBeVisible();
  await expect(page.getByText('ДКП-2026-0001 v1.pdf')).toBeVisible();
  await expect(page.locator('.chip.info', { hasText: 'в. 1' })).toBeVisible();
  expect(errors).toEqual([]);
});
