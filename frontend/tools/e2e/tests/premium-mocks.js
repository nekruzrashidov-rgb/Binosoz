// Mocked API for the four roles of the «Премиум» stage 2 checks (Owner, ObjectAdmin, Accountant, SuperAdmin) — the numbers
// of the owner's production report of 08.12 (one overdue deal 16 644,48 TJS, collection 4 780 961,75 of 4 797 606,23,
// receipts from June). Serves the new endpoint (/dashboard/owner) and the old ones (/stats/*, /crm/*, /platform/dashboard),
// so the same mocks show the pages before and after. Not a test file itself (no .spec).
const USERS = {
  owner: { id: 'u1', email: 'owner@example.test', fullName: 'Владелец Тестов', roles: ['Owner'], role: 'Owner', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] },
  admin: { id: 'u2', email: 'objectadmin@example.test', fullName: 'Руководитель Дома', roles: ['ObjectAdmin'], role: 'ObjectAdmin', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: ['bA'] },
  accountant: { id: 'u3', email: 'accountant@example.test', fullName: 'Бухгалтер Тестов', roles: ['Accountant'], role: 'Accountant', organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] },
  superadmin: { id: 'u4', email: 'superadmin@example.test', fullName: 'Создатель Платформы', roles: ['SuperAdmin'], role: 'SuperAdmin', organizationId: null, organizationName: null, buildingIds: [] },
};
const LANDING = { owner: '/crm#ownOverview', admin: '/crm#adminOverview', accountant: '/crm#accOverview', superadmin: '/platform' };
// On main (before stage 2) the admin and the accountant land on the sales overview.
const LANDING_BEFORE = { owner: '/crm#ownOverview', admin: '/crm#dashboard', accountant: '/crm#dashboard', superadmin: '/platform' };
const B = [{ id: 'bA', name: 'Блок A', blockCode: 'A' }, { id: 'bB', name: 'Блок B', blockCode: 'B' }, { id: 'bC', name: 'Блок C', blockCode: 'C' }];
const MONTHS = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05', '2026-06', '2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
const INCOME = [0, 0, 0, 0, 0, 369080, 766746, 1155707, 1075988, 1021415, 301322, 47666];

// The previous period as the server makes it: the same dates, its length in months back (1–8 Dec → 1–8 Nov).
function shiftBack(from, to, income) {
  const [fy, fm] = from.split('-').map(Number); const [ty, tm] = to.split('-').map(Number);
  const span = (ty - fy) * 12 + tm - fm + 1;
  const back = (s) => { const [y, m, d] = s.split('-').map(Number); const x = new Date(Date.UTC(y, m - 1 - span, 1)); const last = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate(); return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(Math.min(d, last)).padStart(2, '0'); };
  return { from: back(from), to: back(to), income, deals: 2, leads: 4 };
}

function dashboard(q) {
  const from = q.get('from') || '2026-01-01', to = q.get('to') || '2026-12-08';
  const empty = from.startsWith('2020'); const k = empty ? 0 : 1; const usd = q.get('currency') === 'USD';
  const f = (v) => Math.round(((v * k) / (usd ? 10.9234 : 1)) * 100) / 100;
  const months = MONTHS.filter((m) => m >= from.slice(0, 7) && m <= to.slice(0, 7));
  const inc = (m) => INCOME[MONTHS.indexOf(m)] || 0;
  return {
    asOf: '2026-12-08T09:30:00Z', from, to, currency: usd ? 'USD' : 'TJS', usdRate: 10.9234, usdRateDate: '2026-12-06',
    buildings: B, managers: [{ id: 'm1', name: 'Демо-менеджер' }],
    money: { income: f(4737924), incomePayments: f(4737924), incomeOther: 0, expense: f(948400), balance: f(3789524), collectionPercent: empty ? null : 99.65, dueToDate: f(4797606.23), paidToDate: f(4780961.75),
      contractsTotal: f(12800000), received: f(4780961.75), expected: f(8002393.77), overdue: f(16644.48), overdueDeals: empty ? 0 : 1,
      byMonth: months.map((m) => ({ month: m, income: f(inc(m)), expense: f(m >= '2026-06' ? 84000 : 0), deals: empty ? 0 : m >= '2026-06' ? 2 : 0, dealsSum: f(m >= '2026-06' ? 900000 : 0) })),
      incomeByCategory: empty ? [] : [{ category: 'ApartmentPayment', amount: f(4737924) }],
      expenseByCategory: empty ? [] : [{ category: 'Salaries', amount: f(472000) }, { category: 'Materials', amount: f(418900) }, { category: 'Construction', amount: f(45000) }, { category: 'Marketing', amount: f(12500) }],
      recent: empty ? [] : [{ date: '2026-12-05', kind: 'payment', title: 'Джамшед Холов, A-105', amount: f(47666), dealId: 'd6' }, { date: '2026-11-30', kind: 'expense', title: 'Зарплата бригады за ноябрь', amount: -f(84000) }],
      upcoming: empty ? [] : [{ date: '2026-11-15', kind: 'due', title: 'Демо-покупатель, A-91', amount: f(16644.48), dealId: 'd5', overdue: true }, { date: '2026-12-10', kind: 'due', title: 'Зарина Юсупова, A-153', amount: f(5551), dealId: 'd7', overdue: false }],
      cashIncome: f(4737924), cashExpense: f(948400),
      debts: empty ? [] : [{ dealId: 'd5', customer: 'Демо-покупатель', unit: 'A-91', amount: f(16644.48), oldestDue: '2026-11-15', items: 1 }] },
    sales: { funnel: [['Lead', 15], ['Showing', 12], ['Booking', 11], ['Contract', 9], ['Payment', 7], ['Completed', 4]].map(([step, n]) => ({ step, count: empty ? 0 : n })),
      sources: empty ? [] : [{ category: 'Website', amount: 4 }, { category: 'Office', amount: 2 }, { category: 'Social', amount: 2 }, { category: 'Phone', amount: 2 }],
      leads: empty ? 0 : 10, leads7Days: 3, openDeals: 8, unassignedLeads: 2, dealsInPeriod: empty ? 0 : 6, dealsSumInPeriod: f(1350000), conversionPercent: empty ? null : 60 },
    objects: { buildings: B.map((b, i) => ({ id: b.id, name: b.name, blockCode: b.blockCode, total: [224, 208, 208][i], free: [212, 206, 208][i], booked: [3, 2, 0][i], sold: [9, 0, 0][i], onRequest: 0,
        soldPercent: [4, 0, 0][i], constructionPercent: [64, 60, 70][i], stages: [6, 3, 2][i], materials: i ? 0 : f(11430), contractsSum: i ? 0 : f(12800000), currentStage: ['Каркас: 11–22 этажи', 'Каркас: 1–10 этажи', 'Котлован'][i], photos: [4, 0, 0][i] })),
      total: { id: null, name: '', blockCode: null, total: 640, free: 626, booked: 5, sold: 9, onRequest: 0, soldPercent: 1.4, constructionPercent: 63, stages: 11, materials: f(11430), contractsSum: f(12800000), currentStage: null, photos: 4 } },
    attention: { overdueDeals: empty ? 0 : 1, overdueAmount: f(16644.48), expiringBookings: 1, unassignedLeads: 2 },
    previous: shiftBack(from, to, f(301322)),
    workforce: { workers: 7, presentToday: 6 },
    expiringBookings: [{ bookingId: 'k1', unit: 'A-10', client: 'Бахтиёр Мирзоев', expiresAt: new Date(Date.now() + 20 * 3600e3).toISOString() }],
  };
}

const ms = (tjs) => ({ byCurrency: [{ currency: 'TJS', amount: tjs }], tjs });
const PLATFORM = { totalOrganizations: 2, activeOrganizations: 2, totalBuildings: 4, totalDeals: 15, totalPaymentsSum: 4737924, totalCustomers: 25, totalStaff: 12, platformRevenueMonth: 0,
  newOrganizationsMonth: 0, newDealsMonth: 3, activeTariffs: 0, organizationsWithoutTariff: 2,
  topOrganizations: [{ id: 'o1', name: 'Rich Tower', dealsCount: 15, paymentsSum: 4737924 }, { id: 'o2', name: 'Второй застройщик', dealsCount: 0, paymentsSum: 0 }],
  dealsByMonth: MONTHS.map((m, i) => ({ month: m, count: i > 4 ? 2 : 0, sum: i > 4 ? 900000 + i * 40000 : 0 })) };

async function mockApi(page, role, o = {}) {
  const s = { queries: [], reminders: [] };
  const user = USERS[role];
  await page.route('**/health/live', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"Healthy"}' }));
  await page.route('**/api/v1/**', (route) => {
    const req = route.request(); const url = new URL(req.url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, b) => route.fulfill({ status, contentType: status >= 400 ? 'application/problem+json' : 'application/json', body: JSON.stringify(b) });
    if (p === '/auth/me') return json(200, user);
    if (p === '/dashboard/owner') { s.queries.push(url.searchParams.toString()); return json(200, dashboard(url.searchParams)); }
    if (p === '/platform/dashboard') return json(200, Object.assign({}, PLATFORM, o.platform || {}));
    if (p === '/stats/dashboard') return json(200, { totalApartments: 640, free: 626, booked: 5, sold: 9, onRequest: 0, totalRevenue: ms(12800000), collectedRevenue: ms(4780961.75), remaining: ms(8019038.25),
      overduePayments: 1, overdueDeals: 1, newLeadsThisWeek: 3, leadsThisMonth: 5, newDealsThisMonth: 3, conversionRate: 0.6, usdRate: 10.9234 });
    if (p === '/stats/sales') return json(200, MONTHS.slice(6).map((m) => ({ month: m, deals: 2, revenue: ms(INCOME[MONTHS.indexOf(m)]) })));
    if (p === '/crm/analytics/sales') return json(200, { months: MONTHS.slice(6).map((m) => ({ month: m, deals: 2, completed: 1, collected: INCOME[MONTHS.indexOf(m)] })), funnel: [{ key: 'leads', count: 15, percent: 100 }, { key: 'bookings', count: 11, percent: 73 }, { key: 'deals', count: 9, percent: 60 }, { key: 'completed', count: 4, percent: 27 }] });
    if (p === '/crm/summary') return json(200, { newLeads: 2, leadsInProgress: 6, activeBookings: 5, bookingsExpiringIn24Hours: 1, soldAmount: [{ currency: 'TJS', amount: 12800000 }] });
    if (p === '/rates/current') return json(200, { date: '2026-12-06', currency: 'USD', rateToTjs: 10.9234, source: 'Nbt' });
    if (p === '/reports/upcoming') return json(200, [{ dealId: 'd7', dueDate: '2026-12-10', customerName: 'Зарина Юсупова', buildingName: 'Блок A', apartmentNumber: 153, blockCode: 'A', due: 5551, currency: 'USD' }]);
    if (/^\/buildings\/[^/]+\/cash$/.test(p)) return json(200, { totalIncomeTjs: 4737924, totalExpenseTjs: -948400, balanceTjs: 3789524, transactions: [] });
    if (p === '/buildings') return json(200, { items: B.map((b) => ({ id: b.id, nameRu: b.name, name: b.name, blockCode: b.blockCode, isPublished: true })), page: 1, pageSize: 100, totalCount: B.length });
    if (/^\/deals\/[^/]+\/reminders$/.test(p) && req.method() === 'POST') { s.reminders.push(p); return json(200, { queued: 1 }); }
    if (p.startsWith('/notifications/unread')) return json(200, { count: 0 });
    if (p === '/platform/applications' || p === '/platform/orgs') return json(200, []);
    if (/count|summary|stats|overview|status|tariff|brand|settings|pipeline|green/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript(([u, th, full]) => {
    if (sessionStorage.getItem('seeded')) return;
    const pl = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + pl + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    if (u.organizationId) localStorage.setItem('binosoz.wizard.done.' + u.organizationId, '1');
    if (th) localStorage.setItem('sitora.theme', th);
    if (full) localStorage.setItem('binosoz.crm.fullMenu', '1');
    sessionStorage.setItem('seeded', '1');
  }, [user, o.theme || null, !!o.fullMenu]);
  return s;
}

module.exports = { USERS, LANDING, LANDING_BEFORE, mockApi, dashboard };
