// Fills the local stand with the data the development seeder does not have (documents, workers, materials, cash, reviews…),
// so that every section of the CRM and the cabinet has something to draw. node audit/seed.mjs — once, after stand.mjs is up.
import { randomInt } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const file = join(dirname(fileURLToPath(import.meta.url)), '.stand.json');
const stand = JSON.parse(readFileSync(file, 'utf8'));
const API = stand.base + '/api/v1';
if (!/^http:\/\/localhost[:/]/.test(stand.base)) throw new Error('Local stand only');
const tokens = {};
async function call(who, method, path, body) {
  if (who && !tokens[who]) tokens[who] = (await post0('/auth/login', stand.users[who])).accessToken;
  const r = await fetch(API + path, { method, headers: { ...(body && !(body instanceof FormData) ? { 'content-type': 'application/json' } : {}), ...(who ? { authorization: 'Bearer ' + tokens[who] } : {}) },
    body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined });
  const text = await r.text(); let j = null; try { j = JSON.parse(text); } catch { /* 204 */ }
  if (!r.ok) console.log('  !', method, path, r.status, j && (j.detail || JSON.stringify(j.errors)), j && j.errors ? JSON.stringify(j.errors).slice(0, 300) : '');
  return r.ok ? j ?? {} : null;
}
const post0 = (path, body) => fetch(API + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json());
// Codes are random too and stay in .stand.json: never all the same digits or a run like 1234.
const pin = (n) => { for (;;) { const c = String(randomInt(10 ** (n - 1), 10 ** n)); if (new Set(c).size > 2 && !'0123456789 9876543210'.includes(c)) return c; } };
const items = (x) => (Array.isArray(x) ? x : x?.items || []);
const day = (n) => new Date(Date.now() + n * 864e5 + 5 * 36e5).toISOString().slice(0, 10);

const bs = items(await call('owner', 'GET', '/buildings?pageSize=100'));
const main = bs.find((b) => !b.blockCode && b.floorsCount === 20) || bs[0];
await call('owner', 'PUT', '/rates', { date: day(0), currency: 'USD', rateToTjs: 9.3, rate: 9.3 });
await call('owner', 'PUT', '/owner/requisites', { legalName: 'ООО «Тестовый застройщик»', inn: '010000001', bankName: 'ОАО «Тестовый банк»', bankAccount: '20206972000000000001', bik: '350101000', director: 'Тестов Тест Тестович', legalAddress: 'г. Душанбе, ул. Тестовая, 1', rym: '0110000001', directorPosition: 'Директор' });
await call('owner', 'PUT', '/owner/document-settings', { terminationRetentionPct: 14, penaltyDailyPct: 0.1, penaltyCapPct: 10, bookingHours: 24, refundMonthsAfterResale: 2, acceptanceDays: 10, defaultLang: 'ru', unilateralOverdueMonths: 4 });
await call('owner', 'POST', '/contract-templates/defaults');
for (const [name, type, text] of [['Напоминание о платеже', 'payment', 'Здравствуйте, {name}! Напоминаем о платеже {amount} по квартире {apt}.'], ['Приглашение на просмотр', 'welcome', 'Здравствуйте, {name}! Приглашаем посмотреть квартиру {apt} в удобное для вас время.']])
  await call('manager', 'POST', '/crm/templates', { name, text, type });

const deals = items(await call('owner', 'GET', '/deals?pageSize=100'));
const me = await call('buyer', 'POST', '/auth/login', stand.users.buyer);
const own = deals.find((d) => d.customerName === 'Демо-покупатель');
await call('owner', 'PUT', `/buildings/${main.id}/contract-info`, { permitNumber: '123-Т', permitDate: '2025-03-14', permitIssuer: 'Комитет по архитектуре (тест)', objectDescriptionRu: 'Многоквартирный жилой дом (тест)', objectDescriptionTg: 'Бинои истиқоматии бисёрхонадор (тест)', handover: ['entranceDoor', 'windows', 'electricity', 'noInnerDoors'] });
if (own) {
  await call('owner', 'PUT', `/deals/${own.id}/buyer-identity`, { fullName: 'Покупатель Тестов', passportSeries: 'A', passportNumber: '0000000', passportIssuedBy: 'ОВД (тест)', passportIssuedOn: '2020-01-15', birthDate: '1990-05-20', registrationAddress: 'г. Душанбе, ул. Тестовая, 2', phone: '+992900000777' });
  const tpls = items(await call('owner', 'GET', '/contract-templates'));
  const tp = tpls.find((x) => x.kind === 'Equity' && x.lang === 'ru') || tpls[0];
  if (tp) await call('owner', 'POST', `/deals/${own.id}/contracts`, { templateId: tp.id });
  await call('owner', 'POST', `/deals/${own.id}/documents/generate`, { type: 'Invoice', lang: 'ru' });
  await call('buyer', 'POST', `/deals/${own.id}/messages`, { text: 'Здравствуйте! Можно ли посмотреть квартиру в субботу после 10:00? И ещё вопрос по графику платежей: можно платить раньше срока?' });
  await call('owner', 'POST', `/deals/${own.id}/messages`, { text: 'Здравствуйте! Да, в субботу офис открыт. Платить раньше срока можно.' });
  const docs = items(await call('owner', 'GET', `/deals/${own.id}/documents`));
  const code = docs.map((d) => d.verifyCode || d.verificationCode || (d.verifyUrl || '').split('/').pop()).find(Boolean);
  if (code) stand.verifyCode = code; else console.log('  no verify code in', JSON.stringify(docs[0] || null)?.slice(0, 400));
  for (const [name, unit, quantity, pricePerUnit, supplier] of [['Ламинат', 'SquareMeter', 48.5, 145, 'ООО «Паркет» (тест)'], ['Кабель ВВГнг 3×2,5', 'Piece', 12, 380, null], ['Штукатурка гипсовая', 'Kilogram', 640, 3.2, null]])
    await call('owner', 'POST', `/apartments/${own.apartmentId}/materials`, { name, unit, quantity, pricePerUnit, currency: 'TJS', supplier });
  await call('buyer', 'POST', `/buildings/${main.id}/reviews`, { rating: 5, text: 'Отзыв для проверки экрана: менеджер отвечает быстро, график платежей понятный.' });
  await call('buyer', 'POST', '/cabinet/wallet/pin', { pin: pin(4) });
}
// A point on the map (the centre of Dushanbe): the contact page then shows its map card.
await call('owner', 'PUT', '/owner/brand/location', { latitude: 38.5598, longitude: 68.787 });
// Overdue: an old schedule without payments — «Должники» and the buyer reminders have rows.
const contract = deals.find((d) => d.stage === 'Contract');
if (contract) await call('manager', 'POST', `/deals/${contract.id}/plan`, { downPaymentPct: 30, downPaymentPercent: 30, months: 18, paymentDay: 10, startDate: day(-75) });
const pay = deals.find((d) => d.stage === 'Payment' && d !== own);
if (pay) await call('accountant', 'POST', `/deals/${pay.id}/payments`, { amount: 5000, currency: 'TJS', paidAt: day(-1), method: 'Cash', comment: 'Платёж для проверки экрана' });

for (const [fullName, specialty, dailyRate] of [['Холов Тест', 'Каменщик', 220], ['Сафаров Тест Абдурахмонович', 'Электрик', 260.5], ['Ғафуров Тест', 'Штукатур', 200]]) {
  const w = await call('owner', 'POST', `/buildings/${main.id}/workers`, { fullName, phone: '+992900000111', specialty, dailyRate });
  if (w) for (const n of [-4, -3, -2, -1]) await call('owner', 'POST', `/workers/${w.id}/attendance`, { date: day(n), checkIn: '08:05:00', checkOut: '17:30:00' });
}
const cats = ['Materials', 'Salaries', 'Marketing'];
for (const [i, c] of cats.entries()) await call('accountant', 'POST', `/buildings/${main.id}/cash`, { amount: 12500.5 * (i + 1), currency: 'TJS', direction: 'Expense', category: c, description: 'Расход для проверки экрана', operationDate: day(-i * 12), dealId: null });
for (const [name, phone, comment] of [['Лид Тестов', '+992900000201', 'Интересует трёхкомнатная квартира на среднем этаже, окна во двор, рассрочка на 24 месяца, нужен ответ до конца недели'], ['Қурбонова Тест', '+992900000202', null]])
  await call(null, 'POST', '/leads', { name, phone, comment, apartmentId: null, buildingId: main.id, source: 'Website' });
await call(null, 'POST', '/public/applications', { companyName: 'Застройщик «Тест»', contactEmail: 'application@example.test', contactPhone: '+992900000301', ownerFullName: 'Заявитель Тестов', comment: 'Заявка для проверки экрана' });

// A buyer without deals: registered on the site (the development code is accepted for any address).
if (!stand.users.newbuyer) {
  const u = { email: 'newbuyer@example.test', pin: pin(6) };
  await post0('/auth/customer/register', { name: 'Новый Покупатель', email: u.email, phone: '+992900000401', pin: u.pin, organization: 'nekruz' });
  const r = await post0('/auth/customer/confirm', { email: u.email, code: '123456' });
  if (r.accessToken) stand.users.newbuyer = u; else console.log('  ! newbuyer', r.detail);
}
// An invitation for /accept-invite is e-mailed, so that page is audited without a token (its own state).
stand.buildingId = main.id; stand.dealId = own?.id; stand.seeded = true;
writeFileSync(file, JSON.stringify(stand, null, 2));
console.log('ready', { buildings: bs.map((b) => `${b.nameRu}${b.blockCode ? ' ' + b.blockCode : ''}`), deals: deals.length, verify: !!stand.verifyCode });
