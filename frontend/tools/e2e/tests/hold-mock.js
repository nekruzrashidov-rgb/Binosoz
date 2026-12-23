// A mocked CRM for XONAI_MAN PR 1 (the hold and the apartment change): one deal at «Договор» on A-1 with one payment,
// A-2 free; «Сменить квартиру» moves the deal, the manager's request is kept. Not a test file itself (no .spec).
// role — 'Manager' or 'Owner'; lang — the site's language. Returns the state: the deal's apartment, the requests, what was sent.
const BLD = { id: 'bA', name: 'Блок A', nameRu: 'Блок A', blockCode: 'A', floorsCount: 2, totalApartments: 4, freeApartments: 2, isPublished: true };
const APTS = [
  { id: 'a1', buildingId: 'bA', floorId: 'fA1', floorNumber: 3, number: 1, rooms: 2, area: 64.5, pricePerM2: 7000, price: 451500, currency: 'TJS', status: 'Sold', planSlot: 0, kind: 'Residential', blockCode: 'A', code: 'RT-A-03-01', isClosed: true, class: 'Business' },
  { id: 'a2', buildingId: 'bA', floorId: 'fA1', floorNumber: 3, number: 2, rooms: 3, area: 82.1, pricePerM2: 7000, price: 574700, currency: 'TJS', status: 'Free', planSlot: 1, kind: 'Residential', blockCode: 'A', code: 'RT-A-03-02', class: 'Comfort' },
];
function deal(apartmentId) {
  const a = APTS.find((x) => x.id === apartmentId);
  return { id: 'd1', apartmentId, apartmentNumber: a.number, blockCode: 'A', buildingName: 'Блок A', customerId: 'c1', customerName: 'Покупатель Тестов', managerId: 'u9', managerName: 'Менеджер',
    stage: 'Contract', apartmentCode: a.code, price: a.price, discount: 0, finalPrice: a.price, currency: 'TJS', createdAt: '2026-12-01T08:00:00Z', updatedAt: '2026-12-01T08:00:00Z' };
}
const PAYMENT = { id: 'p1', dealId: 'd1', amount: 50000, currency: 'TJS', amountInDealCurrency: 50000, amountTjs: 50000, paidAt: '2026-12-05', method: 'BankTransfer', isReversed: false, createdAt: '2026-12-05T08:00:00Z' };

async function crm(page, role, lang) {
  const state = { apartmentId: 'a1', requests: [], posted: [], levels: [], finish: null };
  const user = { id: 'u9', email: 'staff@example.test', fullName: role === 'Owner' ? 'Владелец Тестов' : 'Менеджер Тестов', roles: [role], role, organizationId: 'o1', organizationName: 'Rich Tower', buildingIds: [] };
  await page.route('**/api/v1/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const p = url.pathname.replace(/^\/api\/v1/, '');
    const json = (status, body) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (req.method() !== 'GET') state.posted.push(req.method() + ' ' + p + ' ' + (req.postData() || ''));
    if (p === '/auth/me') return json(200, user);
    if (p === '/buildings') return json(200, { items: [BLD], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/buildings/bA') return json(200, BLD);
    if (p === '/buildings/bA/floors') return json(200, { items: [{ id: 'fA1', buildingId: 'bA', number: 3, totalApartments: 2, freeApartments: 1 }], totalCount: 1 });
    if (p === '/buildings/bA/apartments') return json(200, { items: APTS.map((a) => Object.assign({}, a, { status: a.id === state.apartmentId ? 'Sold' : 'Free' })), page: 1, pageSize: 1000, totalCount: APTS.length });
    if (p.startsWith('/apartments/')) { const a = APTS.find((x) => p.endsWith(x.id)); return a ? json(200, a) : json(404, { title: 'Не найдено' }); }
    if (p === '/deals' && req.method() === 'GET') return json(200, { items: [deal(state.apartmentId)], page: 1, pageSize: 100, totalCount: 1 });
    if (p === '/deals/d1') return json(200, deal(state.apartmentId));
    if (p === '/deals/d1/schedule') return json(200, { dealId: 'd1', currency: 'TJS', total: deal(state.apartmentId).price, paid: 50000, remaining: deal(state.apartmentId).price - 50000, overdue: 0, items: [], payments: [PAYMENT] });
    if (p === '/deals/d1/payments') return json(200, [PAYMENT]);
    if (p === '/deals/d1/stage') return json(403, { title: 'Недостаточно прав', status: 403, code: 'release_leaders_only', detail: 'Снять блок со сделки (отменить её или вернуть до брони) может только руководитель дома (владелец или руководитель объекта)' });
    if (p === '/deals/d1/change-apartment') { state.apartmentId = JSON.parse(req.postData()).newApartmentId; return json(200, deal(state.apartmentId)); }
    if (p === '/deals/d1/apartment-change-requests') {
      const b = JSON.parse(req.postData());
      const r = { id: 'r1', dealId: 'd1', customerName: 'Покупатель Тестов', fromApartmentId: 'a1', fromUnit: 'A-1', toApartmentId: b.newApartmentId, toUnit: 'A-2', reason: b.reason, status: 'Pending', requestedBy: 'Менеджер Тестов', createdAt: '2026-12-22T08:00:00Z' };
      state.requests.push(r);
      return json(201, r);
    }
    if (p === '/apartment-change-requests') return json(200, state.requests);
    // classes (KLASS_REMONT_RAQAM PR Б)
    if (p === '/buildings/bA/class/floors') return json(200, { apartments: 2 });
    if (p === '/buildings/bA/class') return json(200, Object.assign({}, BLD, { defaultClass: JSON.parse(req.postData()).defaultClass }));
    if (p === '/deals/class-sales') return json(200, [{ class: 'Business', deals: 3, sum: 1500000, currency: 'TJS' }]);
    if (p === '/owner/apartment-classes' && req.method() === 'GET') return json(200, ['Economy', 'Comfort', 'Business', 'Vip'].map((c) => ({ class: c, description: null, descriptionRu: null, descriptionTg: null, descriptionEn: null })));
    if (p === '/owner/apartment-classes') return json(200, JSON.parse(req.postData()));
    // finish levels (XONAI_MAN PR 3)
    if (p === '/buildings/bA/finish-levels' && req.method() === 'GET') return json(200, state.levels);
    if (p === '/buildings/bA/finish-levels' && req.method() === 'POST') { const b = JSON.parse(req.postData()); const l = Object.assign({ id: 'l' + (state.levels.length + 1), buildingId: 'bA', name: b.nameRu, includes: [], imageUrl: null }, b); state.levels.push(l); return json(201, l); }
    if (p === '/deals/finish-sales') return json(200, state.levels.length ? [{ finishLevelId: state.levels[0].id, finishName: state.levels[0].nameRu, deals: 2, finishSum: 80000, currency: 'TJS' }] : []);
    if (p === '/deals/d1/finish') { const b = JSON.parse(req.postData()); const l = state.levels.find((x) => x.id === b.finishLevelId); state.finish = l || null; return json(200, deal(state.apartmentId)); }
    if (p === '/customers/c1') return json(200, { id: 'c1', fullName: 'Покупатель Тестов', phone: '+992900000001' });
    if (p.startsWith('/notifications')) return json(200, { unreadCount: 0, items: [] });
    if (/count|summary|stats|dashboard|overview|status|tariff|brand|settings|requisites|rates|pipeline/.test(p)) return json(200, {});
    return json(200, []);
  });
  await page.addInitScript((u) => {
    const p = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 900 })).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
    localStorage.setItem('sitora.auth', JSON.stringify({ accessToken: 'h.' + p + '.s', refreshToken: 'r1', user: Object.assign({ name: u.fullName }, u) }));
    localStorage.setItem('binosoz.crm.fullMenu', '1');
    if (u.lang) localStorage.setItem('sitora.lang', u.lang);
  }, Object.assign({ lang }, user));
  return state;
}


module.exports = { crm, APTS };
