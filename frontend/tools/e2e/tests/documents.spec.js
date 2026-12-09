// Documents the system forms, with a mocked API (PROMPT_HUJJATHO, PR 1), at 1440 and 375:
//  • CRM, deal «Документы» → «Создать документ»: the full-payment certificate opens «Данные покупателя» first (prefilled,
//    the missing field marked), saves it, forms the PDF and opens the download; without requisites — what to fill;
//  • the cabinet: «Паспортные данные» in «Настройки», the certificate button when paid up, «Заменён» on an old version;
//  • /verify/{code}: type, number, date, organization, status — and «not found» for an unknown code.
const { test, expect } = require('@playwright/test');
const { openCabinetTab } = require('./cabinet-tabs');

const OWNER = { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Тест', buildingIds: [] };
const BUYER = { id: 'u2', email: 'buyer@example.test', fullName: 'Каримов Фаррух', roles: ['Customer'], role: 'Customer' };
const DEAL = { id: 'd1', apartmentId: 'a1', apartmentNumber: 45, blockCode: 'A', buildingName: 'Rich Tower', customerId: 'c1', customerName: 'Каримов Фаррух', stage: 'Payment', price: 120500, discount: 0, finalPrice: 120500, currency: 'TJS', bookingId: 'bk1', createdAt: '2026-11-20T08:00:00Z' };
const IDENTITY = { fullName: 'Каримов Фаррух Рустамович', passportSeries: 'A', passportNumber: null, passportIssuedBy: 'ОВД Сино', passportIssuedOn: '2018-03-01', birthDate: '1990-05-12', registrationAddress: 'г. Душанбе, ул. Айни, 12', phone: '+992900000001' };
const doc = (id, type, number, version, status) => ({ id, dealId: 'd1', type, fileName: number + (version > 1 ? ' v' + version : '') + '.pdf', contentType: 'application/pdf', sizeBytes: 30720, createdAt: '2026-12-08T08:00:00Z', contractNumber: number, version, status: status || 'Valid', lang: 'ru', verifyCode: 'HZK3J7XCN7V6' });

async function mockApi(page, user, o) {
  o = o || {};
  const s = { identity: Object.assign({}, IDENTITY), puts: [], generated: [], requested: 0, requisites: o.requisites !== false, docs: o.docs || [], myPuts: [], cardPuts: [], assigned: [], acceptance: [], contractInfo: [] };
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/files/**', (route) => route.fulfill({ status: 200, contentType: 'application/pdf', body: '%PDF-1.7\n%%EOF' }));
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const p = new URL(req.url()).pathname.replace(/^\/api\/v1/, '');
    const m = req.method();
    const body = () => { try { return JSON.parse(req.postData() || '{}'); } catch (e) { return {}; } };
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    const missing = () => Object.keys(IDENTITY).filter((k) => !s.identity[k]);
    if (p === '/auth/me') return json(200, user);
    if (/^\/buildings\/b1\/contract-info$/.test(p)) { s.contractInfo.push(body()); return json(200, { id: 'b1', nameRu: 'Rich Tower', name: 'Rich Tower', floorsCount: 20 }); }
    if (p === '/public/rt/layouts' || /^\/public\/[^/]+\/layouts$/.test(p)) return json(200, [{ code: 'L1', name: 'Двушка', layout: {}, updatedAt: '2026-12-01T00:00:00Z', explication: [{ name: 'Гостиная', area: 26.7 }, { name: 'Спальня', area: 18.1 }, { name: 'Кухня', area: 15.9 }] }]);
    if (p === '/buildings') return json(200, { items: [{ id: 'b1', nameRu: 'Rich Tower', name: 'Rich Tower', floorsCount: 20, organizationId: 'o1' }], page: 1, pageSize: 100, totalCount: 1 });
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (p === '/deals') return json(200, { items: [DEAL], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/deals/d1') return json(200, DEAL);
    if (p === '/apartments/a1') return json(200, { id: 'a1', number: 45, blockCode: 'A', floorNumber: 7, rooms: 2, area: 65.4, buildingId: 'b1', status: 'Sold', price: 120500, currency: 'TJS', layoutCode: 'L1' });
    if (p === '/customers/c1') return json(200, { id: 'c1', fullName: DEAL.customerName, phone: '+992900000001' });
    if (p === '/deals/d1/schedule') return o.schedule ? json(200, { dealId: 'd1', currency: 'TJS', total: 120500, paid: 0, remaining: 120500, items: [{ id: 'i1', kind: 'DownPayment', dueDate: '2026-12-20', amountDue: 24100, amountPaid: 0, status: 'Pending' }, { id: 'i2', kind: 'Monthly', dueDate: '2027-01-05', amountDue: 9640, amountPaid: 0, status: 'Pending' }], payments: [] }) : json(404, { title: 'Нет графика', status: 404 });
    if (p === '/customers' && m === 'GET') return json(200, { items: [{ id: 'c2', fullName: 'Новиков Алишер', phone: '+992900000002' }], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/customers/c2/identity' && m === 'GET') return json(200, { identity: Object.assign({}, IDENTITY, { fullName: 'Новиков Алишер Рустамович', passportNumber: null }), missing: ['passportNumber'], updatedAt: null });
    if (p === '/customers/c2/identity' && m === 'PUT') { s.cardPuts.push(body()); return json(200, { identity: body(), missing: [], updatedAt: '2026-12-09T08:00:00Z' }); }
    if (p === '/deals/d1/assignment') { s.assigned.push(body()); return json(201, doc('as1', 'Assignment', 'ГҲ-2026-0001', 1)); }
    if (p === '/deals/d1/acceptance-time') { s.acceptance.push(body()); return json(200, { acceptanceAt: '2026-12-15T06:00:00Z' }); }
    if (p === '/deals/d1/documents') return json(200, s.docs);
    if (p === '/deals/d1/buyer-identity' && m === 'GET') return json(200, { identity: s.identity, missing: missing(), updatedAt: null });
    if (p === '/deals/d1/buyer-identity' && m === 'PUT') { const b = body(); s.puts.push(b); s.identity = b; return json(200, { identity: b, missing: [], updatedAt: '2026-12-08T08:00:00Z' }); }
    if (p === '/deals/d1/buyer-identity/request') { s.requested++; return route.fulfill({ status: 204 }); }
    if (p === '/deals/d1/documents/generate') {
      const b = body();
      if (!s.requisites) return json(422, { title: 'Unprocessable', detail: 'Заполните реквизиты организации: РЯМ, должность руководителя', status: 422, code: 'requisites_missing', missing: ['rym', 'directorPosition'] });
      s.generated.push(b);
      const d = doc('g' + s.generated.length, b.type, 'СП-2026-0001', s.generated.length);
      s.docs.forEach((x) => { x.status = 'Replaced'; });
      s.docs.unshift(d);
      return json(201, { document: d, hint: null });
    }
    if (/^\/documents\/[^/]+\/download$/.test(p)) return json(200, { url: '/files/doc.pdf?sig=1', expiresAt: '2026-12-08T09:00:00Z' });
    if (p === '/public/documents/verify/HZK3J7XCN7V6') return json(200, { type: 'PaymentCertificate', number: 'СП-2026-0001', version: 2, date: '2026-12-08', organization: 'ООО «Тест Строй»', status: 'Valid', lang: 'ru' });
    if (p.startsWith('/public/documents/verify/')) return json(404, { title: 'Not Found', detail: 'Документ не найден', status: 404, code: 'document_not_found' });
    if (p === '/cabinet/overview') return json(200, { hasDeals: true, customerName: BUYER.fullName, deals: [{ dealId: 'd1', buildingId: 'b1', buildingName: 'Rich Tower', apartmentNumber: 45, rooms: 2, area: 65.4, floor: 7, stage: 'Payment', finalPrice: 120500, currency: 'TJS', paid: 120500, remaining: 0, paidPercent: 100, myReview: null, apartmentId: 'a1', commissionedOn: o.commissioned ? '2026-12-01' : null, acceptanceAt: null }], contacts: {} });
    if (p.startsWith('/deals/d1/messages/unread')) return json(200, { unread: 0 });
    if (p === '/profile/identity' && m === 'GET') return json(200, { identity: s.identity, missing: missing(), updatedAt: null });
    if (p === '/profile/identity' && m === 'PUT') { const b = body(); s.myPuts.push(b); s.identity = b; return json(200, { identity: b, missing: [], updatedAt: '2026-12-08T08:00:00Z' }); }
    if (p === '/profile/notifications') return json(200, { telegram: false, email: true, events: { bookings: true, deal: true, payments: true, documents: true, chat: true }, telegramLinked: false, telegramAvailable: false, emailAvailable: true, language: 'ru' });
    if (p === '/auth/sessions') return json(200, []);
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    if (sessionStorage.getItem('seeded')) return;
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    sessionStorage.setItem('seeded', '1');
  }, user);
  return s;
}

async function openDealDocs(page) {
  await page.goto('/crm#deals');
  await page.getByText('Каримов Фаррух').first().click();
  await page.getByRole('button', { name: 'Документы' }).click();
}

test('CRM: certificate — «Данные покупателя» first, then the PDF; the download opens', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page, OWNER);
  await openDealDocs(page);
  await page.getByRole('button', { name: 'Создать документ' }).click();
  const create = page.getByRole('dialog', { name: 'Создать документ по сделке' });
  await create.locator('select[name="type"]').selectOption('PaymentCertificate');
  await expect(create).toContainText('Покупатель — сторона');
  await create.getByRole('button', { name: 'Создать PDF' }).click();

  // The buyer window: prefilled from the card, the empty passport number marked under its field.
  const buyer = page.getByRole('dialog', { name: 'Данные покупателя' });
  await expect(buyer.locator('input[name="fullName"]')).toHaveValue('Каримов Фаррух Рустамович');
  await expect(buyer.locator('input[name="passportNumber"]')).toHaveAttribute('aria-invalid', 'true');
  await buyer.locator('input[name="passportNumber"]').fill('1234567');
  await buyer.locator('label', { hasText: 'Попросить покупателя' }).click();
  const popup = context.waitForEvent('page');
  await buyer.getByRole('button', { name: 'Сохранить данные' }).click();
  await expect.poll(() => s.puts.length).toBe(1);
  expect(s.puts[0].passportNumber).toBe('1234567');
  await expect.poll(() => s.requested).toBe(1);
  await expect.poll(() => s.generated.length).toBe(1);
  expect(s.generated[0]).toMatchObject({ type: 'PaymentCertificate' });
  await expect(page.getByText('Документ № СП-2026-0001 создан (версия 1)')).toBeVisible();
  // The PDF opens in a new tab through the signed link.
  const tab = await popup;
  await expect.poll(() => tab.url()).toContain('/files/doc.pdf');
  expect(errors).toEqual([]);
});

test('CRM: no requisites — the window names them and leads the owner to the settings', async ({ page }) => {
  await mockApi(page, OWNER, { requisites: false });
  await openDealDocs(page);
  await page.getByRole('button', { name: 'Создать документ' }).click();
  const create = page.getByRole('dialog', { name: 'Создать документ по сделке' });
  await create.locator('select[name="type"]').selectOption('DebtNotice');
  await create.getByRole('button', { name: 'Создать PDF' }).click();
  await expect(create.getByRole('alert')).toContainText('Заполните реквизиты организации: РЯМ');
  await expect(create.getByRole('button', { name: 'Открыть реквизиты и условия' })).toBeVisible();
});

test('cabinet: passport data in «Настройки», the certificate when paid up, an old version marked', async ({ page, context }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page, BUYER, { docs: [doc('old', 'PaymentCertificate', 'СП-2026-0001', 1, 'Replaced')] });
  await page.goto('/cabinet');
  await openCabinetTab(page, /Настройки/);
  const card = page.locator('.odoc-identity');
  await expect(card.getByRole('heading', { name: 'Паспортные данные' })).toBeVisible();
  await card.locator('input[name="passportNumber"]').fill('7654321');
  await card.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => s.myPuts.length).toBe(1);
  expect(s.myPuts[0]).toMatchObject({ passportNumber: '7654321', passportSeries: 'A' });

  await openCabinetTab(page, /Документы/);
  await expect(page.locator('.cab-doc.old')).toContainText('Заменён новой версией');
  const popup = context.waitForEvent('page');
  await page.locator('.cab-cert').getByRole('button', { name: /Справка о полной оплате/ }).click();
  await expect.poll(() => s.generated.length).toBe(1);
  const tab = await popup;
  await expect.poll(() => tab.url()).toContain('/files/doc.pdf');
  expect(errors).toEqual([]);
});

test('/verify: a valid document without personal data; an unknown code — «not found»', async ({ page }) => {
  await mockApi(page, null);
  await page.goto('/verify/HZK3J7XCN7V6');
  const card = page.locator('.verify-card');
  await expect(card).toContainText('Справка о полной оплате');
  await expect(card).toContainText('СП-2026-0001');
  await expect(card).toContainText('ООО «Тест Строй»');
  await expect(card).toContainText('Действителен');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Проверка документа');
  await page.goto('/verify/ZZZZZZZZZZZZ');
  await expect(page.locator('.verify-card')).toContainText('Документ не найден');
});

test('CRM: invoice for a chosen schedule payment', async ({ page }) => {
  const s = await mockApi(page, OWNER, { schedule: true });
  await openDealDocs(page);
  await page.getByRole('button', { name: 'Создать документ' }).click();
  const create = page.getByRole('dialog', { name: 'Создать документ по сделке' });
  await create.locator('select[name="type"]').selectOption('Invoice');
  await expect(create.locator('select[name="scheduleItemId"] option')).toHaveCount(3);
  await create.locator('select[name="scheduleItemId"]').selectOption('i2');
  await create.getByRole('button', { name: 'Создать PDF' }).click();
  await expect.poll(() => s.generated.length).toBe(1);
  expect(s.generated[0]).toMatchObject({ type: 'Invoice', scheduleItemId: 'i2' });
});

test('CRM: assignment — the new buyer from the clients, their data window, then the agreement', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  const s = await mockApi(page, OWNER);
  await openDealDocs(page);
  await page.getByRole('button', { name: 'Переуступка' }).click();
  const dialog = page.getByRole('dialog', { name: 'Переуступка: новый покупатель' });
  await dialog.locator('input[name="search"]').fill('Новиков');
  await expect(dialog.locator('select[name="newCustomerId"] option')).toHaveCount(2);
  await dialog.locator('select[name="newCustomerId"]').selectOption('c2');
  await dialog.getByRole('button', { name: 'Оформить переуступку' }).click();
  const buyer = page.getByRole('dialog', { name: 'Данные покупателя' });
  await expect(buyer.locator('input[name="fullName"]')).toHaveValue('Новиков Алишер Рустамович');
  await expect(buyer.getByText('Попросить покупателя')).toHaveCount(0);
  await buyer.locator('input[name="passportNumber"]').fill('7654321');
  await buyer.getByRole('button', { name: 'Сохранить данные' }).click();
  await expect.poll(() => s.assigned.length).toBe(1);
  expect(s.cardPuts[0].passportNumber).toBe('7654321');
  expect(s.assigned[0]).toMatchObject({ newCustomerId: 'c2' });
  expect(errors).toEqual([]);
});

test('cabinet: the building is commissioned — the buyer books the acceptance time', async ({ page }) => {
  const s = await mockApi(page, BUYER, { commissioned: true });
  await page.goto('/cabinet');
  await openCabinetTab(page, /Документы/);
  const card = page.locator('.cab-accept');
  await expect(card).toContainText('Время приёмки');
  await card.locator('input[name="acceptanceAt"]').fill('2026-12-15T11:00');
  await card.getByRole('button', { name: 'Записаться' }).click();
  await expect.poll(() => s.acceptance.length).toBe(1);
  expect(s.acceptance[0].at).toBe('2026-12-15T11:00:00');
});

test('CRM: termination basis «неоплата» goes to the server', async ({ page }) => {
  const s = await mockApi(page, OWNER);
  await openDealDocs(page);
  await page.getByRole('button', { name: 'Создать документ' }).click();
  const create = page.getByRole('dialog', { name: 'Создать документ по сделке' });
  await create.locator('select[name="type"]').selectOption('Termination');
  await create.locator('select[name="terminationBasis"]').selectOption('nonPayment');
  await create.getByRole('button', { name: 'Создать PDF' }).click();
  await page.getByRole('dialog', { name: 'Данные покупателя' }).locator('input[name="passportNumber"]').fill('1234567');
  await page.getByRole('dialog', { name: 'Данные покупателя' }).getByRole('button', { name: 'Сохранить данные' }).click();
  await expect.poll(() => s.generated.length).toBe(1);
  expect(s.generated[0]).toMatchObject({ type: 'Termination', nonPayment: true });
});

test('cabinet: the apartment shows its room schedule from the layout, with the total', async ({ page }) => {
  await mockApi(page, BUYER);
  await page.goto('/cabinet');
  await openCabinetTab(page, /Квартира/);
  const expl = page.locator('.cab-expl .expl');
  await expect(expl).toContainText('Экспликация помещений');
  await expect(expl).toContainText('Гостиная');
  await expect(expl.locator('.expl-total')).toContainText('60,7');
  // 60,7 м² против 65,4 м² — расхождение больше 1 %: предупреждение.
  await expect(expl.locator('.expl-warn')).toBeVisible();
});

test('CRM: «Данные для договора» — permit, description and handover ticks go to the server', async ({ page }) => {
  const s = await mockApi(page, OWNER);
  await page.goto('/crm#catalog');
  await page.getByRole('button', { name: 'Данные для договора' }).click();
  const dialog = page.getByRole('dialog', { name: 'Данные дома для договора долевого участия' });
  await dialog.locator('input[name="permitNumber"]').fill('15/2024');
  await dialog.locator('input[name="permitDate"]').fill('2024-03-12');
  await dialog.locator('input[name="permitIssuer"]').fill('Главархитектура г. Душанбе');
  await dialog.locator('textarea[name="objectDescriptionRu"]').fill('Блок из 16 этажей');
  await dialog.locator('label[for="ho-windows"]').click();
  await dialog.locator('label[for="ho-noPlaster"]').click();
  await dialog.getByRole('button', { name: 'Сохранить' }).click();
  await expect.poll(() => s.contractInfo.length).toBe(1);
  expect(s.contractInfo[0]).toMatchObject({ permitNumber: '15/2024', permitDate: '2024-03-12', objectDescriptionRu: 'Блок из 16 этажей', handover: ['windows', 'noPlaster'] });
});
