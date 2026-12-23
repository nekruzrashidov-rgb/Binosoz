/* API layer: talks to the real Sitora API (when an address is set) or to the in-browser demo backend.
   All responses are normalised here so views never depend on exact field names.
   Contract of the real API: docs/API_CONTRACT.md. The demo backend (mock.js) speaks an older dialect,
   so mappers accept both shapes and requests carry the field names both sides understand. */
(function () {
  const S = (window.S = window.S || {});

  // ---------- tiny helpers ----------
  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return mem[k] || null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    del(k) { try { window.localStorage.removeItem(k); } catch (e) { delete mem[k]; } },
  };
  const mem = {};
  S.store = store;

  const cfg = window.SITORA_CONFIG || {};
  function apiBase() {
    let saved = store.get('sitora.api');
    // An address saved while developing (http://localhost:5194/…) must not follow the browser to the real site: there
    // it points nowhere, every request hangs and the page shows «Сервер просыпается…» forever. Off localhost only
    // https addresses of other hosts are kept; a local one is forgotten.
    const here = location.hostname;
    const localPage = here === 'localhost' || here === '127.0.0.1' || here === '[::1]' || here.endsWith('.localhost');
    if (saved && !localPage && (/^http:\/\//i.test(saved) || /\/\/(localhost|127\.0\.0\.1|\[::1\])([:/]|$)/i.test(saved))) {
      store.del('sitora.api');
      saved = null;
    }
    let b = saved !== null ? saved : cfg.API_BASE || '';
    b = String(b || '').trim().replace(/\/+$/, '');
    return b;
  }
  S.apiBase = apiBase;
  S.isDemo = () => !apiBase();
  S.setApiBase = (v) => { store.set('sitora.api', String(v || '').trim()); };
  const real = () => !S.isDemo();

  class ApiError extends Error {
    constructor(status, message, errors, title, code) { super(message); this.status = status; this.errors = errors || null; this.title = title || ''; this.code = code || ''; }
  }
  S.ApiError = ApiError;

  // ---------- auth state ----------
  let auth = null;
  try { auth = JSON.parse(store.get('sitora.auth') || 'null'); } catch (e) { auth = null; }
  const LAST_EMAIL = 'sitora.lastEmail';
  const saveAuth = () => { if (auth) store.set('sitora.auth', JSON.stringify(auth)); else store.del('sitora.auth'); };

  const pick = (o, keys, d) => { if (!o) return d; for (const k of keys) { if (o[k] !== undefined && o[k] !== null) return o[k]; } return d; };
  const arr = (r) => (Array.isArray(r) ? r : (r && (r.items || r.data || r.results || r.value || r.rows)) || []);
  const num = (v, d) => { const n = Number(v); return Number.isFinite(n) ? n : d === undefined ? 0 : d; };
  const day = (v) => String(v || '').slice(0, 10);
  S.pick = pick; S.arr = arr;

  const STATUS = ['free', 'booked', 'sold', 'onrequest'];
  function normStatus(s) { if (typeof s === 'number') return STATUS[s] || 'free'; s = String(s || 'free').toLowerCase().replace(/[^a-z]/g, ''); return STATUS.includes(s) ? s : s === 'available' ? 'free' : s === 'reserved' ? 'booked' : 'free'; }
  const STAGE_NAMES = ['Lead', 'Showing', 'Booking', 'Contract', 'Payment', 'Completed', 'Cancelled'];
  function normStage(s) { if (typeof s === 'number') return STAGE_NAMES[s] || 'Lead'; const f = STAGE_NAMES.find((x) => x.toLowerCase() === String(s || '').toLowerCase()); return f || String(s || 'Lead'); }
  // Main role picks the interface: SuperAdmin > Owner > ObjectAdmin > Manager > Accountant > Content > Customer.
  const ROLE_ORDER = ['SuperAdmin', 'Owner', 'ObjectAdmin', 'Manager', 'Accountant', 'Content', 'Customer'];
  function primaryRole(role, roles) { if (typeof role === 'string' && ROLE_ORDER.includes(role)) return role; return ROLE_ORDER.find((r) => roles.includes(r)) || roles[0] || ''; }
  function roleList(u) {
    const r = pick(u, ['roles', 'role', 'userRoles'], []);
    return (Array.isArray(r) ? r : [r]).filter(Boolean).map((x) => (typeof x === 'string' ? x : x.name || x.role || ''));
  }
  // Views know three lead states (New, InProgress, Closed); the API closes a lead as Converted (became a customer) or Rejected.
  const leadStatus = (s) => (s === 'Converted' || s === 'Rejected' ? 'Closed' : String(s || 'New'));
  const parseJson = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch (e) { return v; } };

  const M = (S.map = {
    building(b) {
      return { id: b.id, name: pick(b, ['name', 'title'], '') || pick(b, ['nameRu'], ''), nameRu: pick(b, ['nameRu'], ''), nameTg: pick(b, ['nameTg'], ''), description: pick(b, ['description'], '') || pick(b, ['descriptionRu'], ''), descriptionRu: pick(b, ['descriptionRu'], ''), descriptionTg: pick(b, ['descriptionTg'], ''), nameEn: pick(b, ['nameEn'], ''), descriptionEn: pick(b, ['descriptionEn'], ''), address: pick(b, ['address'], ''), deliveryDate: pick(b, ['deliveryDate', 'completionDate', 'deadline'], ''), floorsCount: num(pick(b, ['floorsCount', 'floors', 'floorCount'], 0)), modelUrl: pick(b, ['modelUrl'], null), total: num(pick(b, ['totalApartments', 'apartmentsCount', 'total'], 0)), free: num(pick(b, ['freeApartments', 'freeCount', 'free'], 0)), completionYear: pick(b, ['completionYear'], null), plannedApartments: pick(b, ['plannedApartments'], null), commissionedOn: pick(b, ['commissionedOn'], null), contractInfo: b.contractInfo || null, eco: b.eco || null, isDemo: !!b.isDemo, defaultClass: b.defaultClass || null,
        // Amenities (keys of BuildingAmenities) and the developer's installment terms: only what the API has.
        amenities: Array.isArray(b.amenities) ? b.amenities : [], installment: b.installment || null,
        // The point on the map and the floor height (3D model): null — not set (no surroundings; the height is an estimate).
        latitude: b.latitude == null ? null : num(b.latitude), longitude: b.longitude == null ? null : num(b.longitude), floorHeight: b.floorHeight == null ? null : num(b.floorHeight),
        // A block of the complex (letter, order, outline in metres, place on the site, setbacks): null — a plain building.
        blockCode: b.blockCode || null, sortOrder: num(b.sortOrder || 0), footprint: Array.isArray(b.footprint) && b.footprint.length >= 3 ? b.footprint : null,
        sitePosition: b.sitePosition || null, setbacks: Array.isArray(b.setbacks) ? b.setbacks : [],
        // The price rule of a block: steps «floors from–to → price per m²», the penthouses' price, the catalogue currency.
        priceSteps: Array.isArray(b.priceSteps) ? b.priceSteps : [], penthousePricePerM2: b.penthousePricePerM2 == null ? null : num(b.penthousePricePerM2),
        priceCurrency: String(b.priceCurrency || 'TJS').toUpperCase(),
        // false — the building is hidden from the public site (the CRM still shows it, marked).
        isPublished: b.isPublished !== false,
        elevators: b.elevatorsCount == null ? null : num(b.elevatorsCount), commercialUnits: num(b.commercialUnits || 0), parkingSpots: num(b.parkingSpots || 0),
        // The answers of the 3D tour (lifts, stairs, parking…): only the fields the API has; null — nothing is shown.
        tour: b.tour && typeof b.tour === 'object' ? b.tour : null };
    },
    floor(f) { return { id: f.id, buildingId: pick(f, ['buildingId'], null), number: num(pick(f, ['number', 'floorNumber', 'level'], 0)), commercial: !!pick(f, ['isCommercial', 'commercial'], false), parking: !!pick(f, ['isParking', 'parking'], false) || num(pick(f, ['number'], 0)) < 0, total: num(pick(f, ['totalApartments', 'apartmentsCount', 'total'], 0)), free: num(pick(f, ['freeApartments', 'freeCount', 'free'], 0)) }; },
    apt(a, floorNo) {
      const area = num(pick(a, ['area', 'totalArea', 'squareMeters'], 0)), pps = num(pick(a, ['pricePerM2', 'pricePerSqm', 'pricePerSquareMeter'], 0));
      return { id: a.id, floorId: pick(a, ['floorId'], null), buildingId: pick(a, ['buildingId'], null), floor: floorNo !== undefined ? floorNo : num(pick(a, ['floorNumber', 'floor'], 0)), number: pick(a, ['number', 'apartmentNumber'], ''), rooms: num(pick(a, ['rooms', 'roomsCount'], 0)), area, pricePerSqm: pps, price: num(pick(a, ['price', 'totalPrice'], area * pps)), currency: String(pick(a, ['currency'], 'TJS')).toUpperCase(),
        // residential | penthouse | commercial (a shop of floors 1–2) | parking (a space of −1/−2).
        kind: String(pick(a, ['kind'], 'Residential')).toLowerCase(), block: pick(a, ['blockCode', 'block'], null), layoutCode: a.layoutCode || null, windows: a.windows == null ? null : num(a.windows), windowSides: Array.isArray(a.windowSides) ? a.windowSides : null, terraceArea: a.terraceArea == null ? null : num(a.terraceArea), status: normStatus(pick(a, ['status'], 'free')), code: a.code || null, closed: !!a.isClosed, finishName: a.finishName || null, cls: a.class || null, ownClass: a.ownClass || null, planSlot: pick(a, ['planSlot'], null) === null ? null : num(a.planSlot), model3dId: pick(a, ['model3dId'], null) };
    },
    lead(l) { return { id: l.id, name: pick(l, ['name', 'fullName', 'customerName'], ''), phone: pick(l, ['phone', 'phoneNumber'], ''), comment: pick(l, ['comment', 'message'], ''), status: leadStatus(pick(l, ['status'], 'New')), apiStatus: String(pick(l, ['status'], 'New')), managerId: pick(l, ['managerId'], null), assignee: pick(l, ['assignee', 'assignedTo', 'managerName', 'responsibleName'], ''), createdAt: pick(l, ['createdAt', 'created'], ''), apartmentId: pick(l, ['apartmentId'], null), buildingId: pick(l, ['buildingId'], null), source: String(pick(l, ['source'], 'Website')) }; },
    customer(c) { return { id: c.id, fullName: pick(c, ['fullName', 'name'], ''), phone: pick(c, ['phone'], ''), email: pick(c, ['email'], ''), passport: pick(c, ['passportData', 'passport', 'passportNumber'], ''), createdAt: pick(c, ['createdAt'], ''), dealsCount: pick(c, ['dealsCount'], null), homeBuildingId: pick(c, ['homeBuildingId'], null), isBuyer: !!pick(c, ['isBuyer'], false), managerId: pick(c, ['managerId'], null), managerName: pick(c, ['managerName'], null), deals: arr(c.deals).map(M.deal) }; },
    deal(d) {
      const apt = d.apartment || {}, cu = d.customer || {};
      const price = num(pick(d, ['price', 'totalPrice', 'amount'], 0)), disc = num(pick(d, ['discount'], 0));
      // The deal itself has no paid/remaining in the real API; they come from the schedule (see api.deal).
      const paid = pick(d, ['paid', 'paidAmount', 'totalPaid'], null);
      const remaining = pick(d, ['remaining', 'remainingAmount', 'balance'], null);
      return { id: d.id, apartmentCode: d.apartmentCode || null, finishLevelId: d.finishLevelId || null, finishName: d.finishName || null, finishPrice: num(d.finishPrice || 0), stage: normStage(pick(d, ['stage', 'status'], 'Lead')), stageReason: pick(d, ['stageReason', 'cancelReason'], ''), price, discount: disc, discountReason: pick(d, ['discountReason'], ''), currency: String(pick(d, ['currency', 'contractCurrency'], 'TJS')).toUpperCase(), apartmentId: pick(d, ['apartmentId'], apt.id), apartmentNumber: pick(d, ['apartmentNumber'], apt.number), blockCode: pick(d, ['blockCode'], null), apartmentKind: pick(d, ['apartmentKind'], null), floor: pick(d, ['floor', 'floorNumber'], apt.floorNumber !== undefined ? apt.floorNumber : apt.floor), rooms: pick(d, ['rooms'], apt.rooms), area: pick(d, ['area'], apt.area), buildingId: pick(d, ['buildingId'], apt.buildingId || null), bookingId: pick(d, ['bookingId'], null), buildingName: pick(d, ['buildingName'], ''), customerId: pick(d, ['customerId'], cu.id), customerName: pick(d, ['customerName'], cu.fullName || cu.name || ''), customerPhone: pick(d, ['customerPhone'], cu.phone || ''), managerName: pick(d, ['managerName', 'manager'], ''), managerId: pick(d, ['managerId'], null), createdAt: pick(d, ['createdAt'], ''), paid: paid === null ? null : num(paid), remaining: remaining === null ? (paid === null ? null : price - disc - num(paid)) : num(remaining), hasPlan: pick(d, ['hasPlan'], true) };
    },
    schedule(s) {
      let monthly = 0;
      const items = arr(pick(s, ['items', 'schedule', 'rows'], [])).map((i, k) => {
        const kindRaw = String(pick(i, ['kind', 'type'], k === 0 ? 'Down' : 'Monthly'));
        const down = /^down/i.test(kindRaw);
        if (!down) monthly++;
        const raw = String(pick(i, ['status'], 'Pending'));
        const status = raw === 'PartiallyPaid' ? 'Partial' : raw;
        return { id: pick(i, ['id'], k), number: num(pick(i, ['number', 'order', 'index'], down ? 0 : monthly)), kind: down ? 'Down' : String(pick(i, ['kind'], '')) === 'Renovation' ? 'Renovation' : 'Monthly', dueDate: day(pick(i, ['dueDate', 'date'], '')), amountDue: num(pick(i, ['amountDue', 'amount', 'due'], 0)), amountPaid: num(pick(i, ['amountPaid', 'paid'], 0)), status: i.isOverdue && status !== 'Paid' ? 'Overdue' : status, overdue: !!i.isOverdue, eqDue: pick(i, ['amountDueEquivalent'], null), eqPaid: pick(i, ['amountPaidEquivalent'], null) };
      });
      const eq = s.equivalent || null;
      const total = num(pick(s, ['total', 'totalDue', 'price'], items.reduce((t, i) => t + i.amountDue, 0))), paid = num(pick(s, ['paid', 'totalPaid'], items.reduce((t, i) => t + i.amountPaid, 0)));
      return { dealId: pick(s, ['dealId'], null), currency: String(pick(s, ['currency'], 'TJS')), total, paid, remaining: num(pick(s, ['remaining', 'balance'], total - paid)), overdue: num(pick(s, ['overdue'], 0)), down: pick(s, ['downPaymentPct', 'downPaymentPercent', 'downPayment'], null), months: pick(s, ['months'], monthly), day: pick(s, ['paymentDay', 'day'], null), startDate: day(pick(s, ['startDate'], '')), items, payments: arr(s.payments).map(M.payment), eq: eq ? { currency: eq.currency, rate: eq.rate, date: eq.rateDate, estimate: eq.isEstimate !== false, note: eq.note || '', total: pick(eq, ['total', 'totalDue'], null), paid: pick(eq, ['paid', 'totalPaid'], null), remaining: pick(eq, ['remaining'], null) } : null };
    },
    payment(p) {
      const reversal = !!(pick(p, ['isReversal', 'reversal'], false) || p.reversalOfId);
      // Reversals may come with a minus sign; views add "−" themselves.
      const abs = (v) => (reversal ? Math.abs(num(v)) : num(v));
      return { id: pick(p, ['id', 'paymentId'], null), dealId: p.dealId, buildingName: pick(p, ['buildingName'], ''), date: day(pick(p, ['paidAt', 'date', 'createdAt'], '')), amount: abs(pick(p, ['amount'], 0)), currency: String(pick(p, ['currency'], 'TJS')), amountDeal: abs(pick(p, ['amountInDealCurrency', 'amountDeal', 'amountInContractCurrency'], pick(p, ['amount'], 0))), amountTjs: abs(pick(p, ['amountTjs', 'amountInTjs'], 0)), rate: pick(p, ['rateUsed', 'rate'], null), method: pick(p, ['method'], ''), reversal, reversedId: pick(p, ['reversalOfId', 'reversedId', 'reversedPaymentId'], null), isReversed: !!p.isReversed, comment: pick(p, ['comment', 'note'], ''), createdBy: pick(p, ['createdBy', 'author'], ''), customerName: pick(p, ['customerName'], ''), apartmentNumber: pick(p, ['apartmentNumber'], '') };
    },
    message(m) {
      const fromCustomer = pick(m, ['fromCustomer'], null);
      const me = auth && auth.user ? String(auth.user.id) : null;
      return { id: m.id, text: pick(m, ['text', 'body', 'message'], ''), sender: fromCustomer === null ? String(pick(m, ['sender', 'senderRole', 'from'], '')).toLowerCase() : fromCustomer ? 'customer' : 'staff', senderName: pick(m, ['senderName', 'authorName', 'author'], ''), createdAt: pick(m, ['createdAt', 'sentAt'], ''), mine: m.senderId && me ? String(m.senderId) === me : pick(m, ['mine', 'isMine'], undefined), read: !!(m.readAt || pick(m, ['read', 'isRead'], false)) };
    },
    doc(d) { return { id: d.id, name: pick(d, ['fileName', 'name', 'title'], ''), type: pick(d, ['type', 'contentType'], ''), contentType: pick(d, ['contentType'], ''), size: num(pick(d, ['sizeBytes', 'size'], 0)), signedAt: pick(d, ['signedAt'], ''), createdAt: pick(d, ['createdAt', 'uploadedAt'], ''), uploadedBy: pick(d, ['uploadedBy', 'author'], ''), contractNumber: pick(d, ['contractNumber'], ''), version: num(pick(d, ['version'], 0)), status: pick(d, ['status'], 'Valid'), lang: pick(d, ['lang'], ''), verifyCode: pick(d, ['verifyCode'], ''), bookingId: pick(d, ['bookingId'], '') }; },
    stage(s) { return { id: s.id, title: pick(s, ['name', 'title'], ''), percent: num(pick(s, ['percent', 'progress'], 0)), order: num(pick(s, ['sortOrder', 'order'], 0)), description: pick(s, ['description'], ''), date: day(pick(s, ['updatedAt', 'date'], '')), photos: arr(s.photos).map((p) => ({ id: p.id, url: p.url, caption: p.caption || '' })) }; },
    user(u) {
      const active = pick(u, ['isActive'], null);
      const status = active === null ? String(pick(u, ['status'], 'Active')) : active ? 'Active' : 'Blocked';
      const roles = roleList(u);
      return { id: u.id, email: pick(u, ['email'], ''), phone: pick(u, ['phone', 'phoneNumber'], ''), name: pick(u, ['fullName', 'name', 'userName'], ''), roles, role: primaryRole(u.role, roles), organizationId: pick(u, ['organizationId'], null), organizationName: pick(u, ['organizationName'], ''), buildingIds: arr(pick(u, ['buildingIds'], [])), impersonation: u.impersonation || null, readOnly: u.readOnly === true, status, blocked: active === false || /block|lock/i.test(status) || !!u.isBlocked };
    },
    invitation(i) { return { id: i.id, email: pick(i, ['email'], ''), name: pick(i, ['fullName', 'name'], ''), role: pick(i, ['role'], ''), buildingIds: arr(pick(i, ['buildingIds'], [])), expiresAt: pick(i, ['expiresAt'], ''), createdAt: pick(i, ['createdAt'], '') }; },
    organization(o) { return { id: o.id, name: pick(o, ['name'], ''), slug: pick(o, ['slug'], ''), active: pick(o, ['isActive'], true) !== false, buildings: num(pick(o, ['buildingsCount'], 0)), users: num(pick(o, ['usersCount'], 0)), createdAt: pick(o, ['createdAt'], ''), logoUrl: pick(o, ['logoUrl'], null), domain: pick(o, ['customDomain'], null), owners: arr(o.ownerEmails), buildingNames: arr(o.buildingNames), deals: num(pick(o, ['dealsCount'], 0)), customers: num(pick(o, ['customersCount'], 0)), lastActivityAt: pick(o, ['lastActivityAt'], null), tariff: o.tariff || null, ownerInfos: arr(o.owners) }; },
    booking(b) { return { id: b.id, apartmentId: b.apartmentId, apartmentNumber: pick(b, ['apartmentNumber'], ''), blockCode: pick(b, ['blockCode'], null), apartmentKind: pick(b, ['apartmentKind'], null), name: pick(b, ['name', 'customerName', 'fullName'], ''), phone: pick(b, ['phone', 'customerPhone'], ''), status: String(pick(b, ['status'], 'Active')), createdAt: pick(b, ['createdAt'], ''), expiresAt: pick(b, ['expiresAt'], '') }; },
    // Author and object come readable from the server (C-06): userName/userEmail of the author, bySystem for the seeder and jobs.
    audit(a) { return { id: a.id, at: pick(a, ['at', 'createdAt', 'timestamp'], ''), userEmail: a.userEmail || null, userName: a.userName || null, bySystem: !!a.bySystem || (!a.userEmail && !a.userName), action: pick(a, ['action'], ''), entity: pick(a, ['entity', 'entityType'], ''), entityId: pick(a, ['entityId'], ''), entityName: a.entityName || null, apartmentNumber: a.apartmentNumber == null ? null : a.apartmentNumber, before: parseJson(pick(a, ['before', 'oldValues'], null)), after: parseJson(pick(a, ['after', 'newValues'], null)), viaPlatform: !!a.impersonatedById }; },
  });

  // ---------- transport ----------
  let refreshing = null;
  function langHeader() { return S.lang || 'ru'; }
  function qs(q) { const p = Object.keys(q || {}).filter((k) => q[k] !== undefined && q[k] !== null && q[k] !== ''); return p.length ? '?' + p.map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(q[k])).join('&') : ''; }
  function origin() { try { return new URL(apiBase(), location.href).origin; } catch (e) { return ''; } }
  function fileHref(u) {
    if (!u) return u; if (/^(https?:|data:|blob:)/.test(u)) return u;
    // Signed links come relative to the server root: /api/v1/files?token=...
    if (u.startsWith('/api/') || u.startsWith('/hubs/')) return origin() + u;
    return apiBase() + (u.startsWith('/') ? '' : '/') + u;
  }
  S.fileHref = fileHref;

  // ---------- the server is waking up ----------
  // The free Render plan puts the API to sleep after 15 idle minutes; the first request then takes up to a minute.
  // Until the API has answered once (the quiet /health/live at load counts), a request slower than 6 s shows a bar «Сервер просыпается…» instead of an empty
  // page, and GET requests that hit the sleeping gateway (no connection, 502/504, a 503 that is not the API's own
  // problem+json) are repeated every 5 s for up to 90 s. After the first answer the bar is gone and nothing is retried.
  let awake = false, pending = 0, wakeTimer = 0, wakeBar = null;
  function wakeShow() {
    if (wakeBar || !document.body) return;
    wakeBar = document.createElement('div');
    wakeBar.className = 'wake-bar';
    wakeBar.setAttribute('role', 'status');
    wakeBar.textContent = S.t ? S.t('wake.text') : 'Сервер просыпается, это займёт до минуты…';
    document.body.appendChild(wakeBar);
  }
  function wakeHide() {
    clearTimeout(wakeTimer); wakeTimer = 0;
    if (wakeBar) { wakeBar.remove(); wakeBar = null; }
  }
  const sleepyGateway = (res) => res.status === 502 || res.status === 504
    || (res.status === 503 && !(res.headers.get('content-type') || '').includes('json'));

  // A POST/PUT/DELETE is never repeated (it could create a record twice). So before the first one, while the API has
  // not answered yet, it is woken with GET /health/live (repeated like any GET); only then the real request goes out.
  // Otherwise a form sent to a sleeping API gets the gateway's answer without CORS headers — «Нет связи с сервером».
  let waking = null;
  function wakeUp() {
    if (awake) return Promise.resolve();
    if (!waking) {
      waking = doFetch('GET', '/health/live', { absolute: true, auth: false })
        .catch(() => null)
        .finally(() => { waking = null; });
    }
    return waking;
  }

  async function doFetch(method, path, o) {
    if (method !== 'GET' && !awake) await wakeUp();
    const base = apiBase(); const headers = { 'Accept-Language': langHeader() };
    if (o.auth !== false && auth && auth.accessToken) headers.Authorization = 'Bearer ' + auth.accessToken;
    let body;
    if (o.form) body = o.form; else if (o.body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(o.body); }
    const url = (o.absolute ? origin() : base) + path + qs(o.query);
    const retry = !awake && method === 'GET';
    const until = Date.now() + 90000;
    pending++;
    if (!awake && !wakeTimer && !wakeBar) wakeTimer = setTimeout(wakeShow, 6000);
    try {
      for (;;) {
        let res = null;
        // Until the API has answered once, a GET attempt waits at most 45 s: a sleeping gateway sometimes holds the
        // connection with no answer, and «Загрузка…» must not hang forever (then a retry, or the error card).
        const ctl = retry && typeof AbortController === 'function' ? new AbortController() : null;
        const stop = ctl ? setTimeout(() => ctl.abort(), 45000) : 0;
        try { res = await fetch(url, ctl ? { method, headers, body, signal: ctl.signal } : { method, headers, body }); } catch (e) { res = null; } finally { clearTimeout(stop); }
        if (res && !sleepyGateway(res)) { awake = true; return res; }
        if (!retry || Date.now() > until) {
          if (res) return res;
          throw new ApiError(0, S.t ? S.t('err.network') : 'Нет связи с сервером'); // TODO: i18n
        }
        wakeShow();
        await new Promise((r) => setTimeout(r, 5000));
      }
    } finally {
      pending--;
      if (awake || !pending) wakeHide();
    }
  }

  // Form field names that differ between the views and the API (validation errors come back with API names).
  const FIELD_ALIASES = { downpaymentpct: 'downPaymentPercent', paidat: 'date', passportdata: 'passport', ratetotjs: 'rate', priceperm2: 'pricePerSqm', sortorder: 'order', isactive: 'blocked' };
  function renameErrors(errs, extra) {
    if (!errs) return null; const out = {};
    Object.keys(errs).forEach((k) => { const low = k.toLowerCase().replace(/^\$\./, ''); const to = (extra && extra[low]) || FIELD_ALIASES[low] || k; out[to] = [].concat(out[to] || [], errs[k]); });
    return out;
  }

  async function readError(res) {
    let data = null; try { data = await res.json(); } catch (e) { /* no body */ }
    let errs = null, msg = (data && (data.detail || data.message)) || '';
    if (data && Array.isArray(data.errors)) {
      // 422 from the Excel import: [{ row, message }]
      const lines = data.errors.map((x) => (x && x.row ? (S.t ? S.t('err.row', { n: x.row }, 'Строка ' + x.row) : 'Строка ' + x.row) + ': ' + x.message : x && x.message ? x.message : String(x))); // TODO: i18n
      msg = lines.join('\n') || msg;
    } else if (data && data.errors && typeof data.errors === 'object') {
      errs = renameErrors(data.errors);
      if (!msg) msg = Object.values(data.errors).flat().join(' ');
    }
    if (res.status === 429) { const ra = res.headers.get('Retry-After'); msg = msg || (S.t ? S.t('err.429') : 'Слишком много запросов') + (ra ? ' (' + ra + ' c)' : ''); } // TODO: i18n
    // Titles of generic ProblemDetails are English ("Unauthorized", "One or more validation errors occurred.") — not shown to people.
    if (!msg) msg = S.t ? S.t('err.' + (res.status >= 500 ? '500' : res.status), {}, S.t('err.unknown')) : 'Ошибка ' + res.status; // TODO: i18n
    const er = new ApiError(res.status, msg, errs, data && data.title, data && data.code);
    er.data = data || null;
    return er;
  }

  async function demoCall(method, path, o) {
    const hdr = auth && auth.accessToken ? auth.accessToken : null;
    try {
      return await S.mock.handle(method, path, { query: o.query, body: o.body, token: hdr, lang: langHeader(), file: o.file });
    } catch (e) {
      if (e.status) throw new ApiError(e.status, e.detail || e.message, e.errors, e.title);
      throw e;
    }
  }

  // A quiet refresh when the access token (15 min) has expired: the session slides — every refresh gives the device another
  // Jwt:RefreshTokenDays. With Auth:RefreshCookie:Mode=Cookie the token is not in localStorage at all: the HttpOnly cookie
  // sitora_rt goes by itself to the API on the same domain (no body); on another domain (Vercel → Render) Dual keeps the body.
  async function refresh() {
    if (!auth || (!auth.refreshToken && (S.isDemo() || auth.platform))) return false;
    if (refreshing) return refreshing;
    const body = auth.refreshToken ? { refreshToken: auth.refreshToken } : undefined;
    refreshing = (async () => {
      try {
        const data = S.isDemo() ? await demoCall('POST', '/auth/refresh', { body }) : await (async () => { const r = await doFetch('POST', '/auth/refresh', { auth: false, body }); if (!r.ok) throw await readError(r); return r.json(); })();
        setAuth(data, auth.user); return true;
      } catch (e) { clearAuth(); return false; } finally { refreshing = null; }
    })();
    return refreshing;
  }

  // R-06: the access token's own expiry (JWT exp, 15 min). An expired token is refreshed before the request, so a page
  // load does not first get 401 from /auth/me in the console. A token that cannot be read counts as valid (the server decides).
  function accessExpired(token) {
    try {
      const p = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof p.exp === 'number' && p.exp * 1000 < Date.now() + 15000;
    } catch (e) { return false; }
  }

  async function request(method, path, o) {
    o = o || {};
    let tried = false;
    if (!S.isDemo() && o.auth !== false && auth && auth.accessToken && !auth.platform && accessExpired(auth.accessToken)) {
      tried = true;
      if (!(await refresh())) throw new ApiError(401, S.t ? S.t('err.401') : 'Требуется вход');
    }
    for (;;) {
      if (S.isDemo()) {
        try { return await demoCall(method, path, o); } catch (e) { if (e.status === 401 && o.auth !== false && !tried && auth && (await refresh())) { tried = true; continue; } throw e; }
      }
      const res = await doFetch(method, path, o);
      // The "as owner" token has no refresh token: when it expires, the platform owner's own session comes back.
      if (res.status === 401 && o.auth !== false && !tried && auth && auth.platform) { const msg = auth.platform.kind === 'owner' ? 'imp.backDone' : 'imp.expired'; endImpersonation(); tried = true; S.toast && S.toast(S.t(msg), 'warn'); continue; }
      if (res.status === 401 && o.auth !== false && !tried && auth && (await refresh())) { tried = true; continue; }
      if (!res.ok) {
        const er = await readError(res);
        if (res.status === 401 && o.auth !== false && auth) { clearAuth(); er.message = S.t ? S.t('err.401') : er.message; }
        throw er;
      }
      if (res.headers.get('X-Impersonated-By') && auth && auth.user && !auth.user.impersonation) { auth.user.impersonation = { impersonatedBy: res.headers.get('X-Impersonated-By') }; saveAuth(); S.bus.emit('auth', auth.user); }
      if (o.raw) return res;
      if (o.blob) return res.blob();
      if (res.status === 204) return {};
      const ct = res.headers.get('content-type') || '';
      return ct.includes('json') ? res.json() : {};
    }
  }

  // Lists in the real API are paged (max 100 per page); the demo returns plain arrays.
  async function all(path, query, maxPages, pageSize) {
    if (S.isDemo()) return arr(await request('GET', path, { query }));
    const out = [];
    for (let page = 1; page <= (maxPages || 20); page++) {
      const r = await request('GET', path, { query: Object.assign({}, query, { page, pageSize: pageSize || 100 }) });
      const items = arr(r); out.push(...items);
      if (Array.isArray(r) || !items.length || out.length >= num(r.totalCount, 0)) break;
    }
    return out;
  }

  // Re-throws an API error with view field names (for requests whose body names differ from the form).
  const withFields = (promise, extra) => promise.catch((e) => { if (e && e.errors) e.errors = renameErrors(e.errors, extra); throw e; });

  function setAuth(data, prevUser) {
    const user = data.user ? M.user(data.user) : prevUser || null;
    auth = { accessToken: pick(data, ['accessToken', 'token', 'access_token'], null), refreshToken: pick(data, ['refreshToken', 'refresh_token'], null), user };
    saveAuth(); S.bus.emit('auth', auth.user);
  }
  function clearAuth() { auth = null; saveAuth(); S.bus.emit('auth', null); }
  // Back to the platform owner's own session (kept aside while working "as owner").
  function endImpersonation(accessToken) {
    if (!auth || !auth.platform) return;
    const p = auth.platform;
    auth = { accessToken: accessToken || p.accessToken, refreshToken: p.refreshToken, user: p.user };
    saveAuth(); S.bus.emit('auth', auth.user);
  }
  // Login result: tokens, or a request for the authenticator code (staff with 2FA turned on).
  async function signedIn(d) {
    if (d && d.requiresTwoFactor) return { challenge: { token: d.tempToken, expiresAt: d.expiresAt || null } };
    setAuth(d);
    if (!auth.user || !auth.user.roles.length) await api.loadMe();
    // «Войти как …»: the buyer's e-mail (never the code) is remembered on this device for the next sign-in.
    if (auth.user && auth.user.role === 'Customer' && auth.user.email) store.set(LAST_EMAIL, auth.user.email);
    return { user: auth.user };
  }

  // Apartment details for a deal (floor, rooms, area, building) — the real deal only carries the apartment id.
  const aptCache = new Map();
  async function withApartment(d) {
    if (!real() || !d.apartmentId || (d.floor !== undefined && d.floor !== null && d.buildingId)) return d;
    try {
      if (!aptCache.has(d.apartmentId)) aptCache.set(d.apartmentId, request('GET', '/apartments/' + d.apartmentId).then((a) => M.apt(a)));
      const a = await aptCache.get(d.apartmentId);
      return Object.assign(d, { floor: a.floor, rooms: a.rooms, area: a.area, buildingId: a.buildingId });
    } catch (e) { aptCache.delete(d.apartmentId); return d; }
  }
  async function withSchedule(d) {
    if (!real()) return d;
    try { const s = await api.schedule(d.id); return Object.assign(d, { paid: s.paid, remaining: s.remaining, hasPlan: true }); } catch (e) { return Object.assign(d, { hasPlan: false, paid: d.paid === null ? 0 : d.paid, remaining: d.remaining === null ? d.price - d.discount : d.remaining }); }
  }

  // Positions inside an organization; leaders (Owner, ObjectAdmin) can do everything the positions can.
  const STAFF_ROLES = ['Owner', 'ObjectAdmin', 'Manager', 'Accountant', 'Content'];
  const LEADERS = ['Owner', 'ObjectAdmin'];
  const role = () => (auth && auth.user ? auth.user.role : '');
  const cfgSlug = () => String(cfg.ORG_SLUG || '').trim();
  const api = (S.api = {
    request,
    get user() { return auth && auth.user; },
    get isAuthed() { return !!(auth && auth.accessToken); },
    // Access token of the current session (kept in localStorage under sitora.auth together with the refresh token).
    get token() { return (auth && auth.accessToken) || null; },
    isStaff() { return !!(auth && auth.user && auth.user.roles.some((r) => STAFF_ROLES.includes(r))); },
    isCustomer() { return role() === 'Customer'; },
    // The platform owner's own section (not while working "as owner" of an organization).
    isPlatform() { return role() === 'SuperAdmin'; },
    isLeader() { return LEADERS.includes(role()); },
    isOwner() { return role() === 'Owner'; },
    // Releases a hold that does not end by itself (a staff booking, a deal, a contract, a payment) and changes the apartment of a deal.
    canReleaseHold() { return role() === 'Owner' || role() === 'ObjectAdmin'; },
    // R-11: demo access «только просмотр и чат» (/auth/me readOnly) — the CRM hides the buttons that change data.
    isReadOnly() { return !!(auth && auth.user && auth.user.readOnly); },
    get impersonating() { return !!(auth && (auth.platform || (auth.user && auth.user.impersonation))); },
    has(...roles) { return !!(auth && auth.user && (api.isLeader() || auth.user.roles.some((r) => roles.includes(r)))); },
    // Buyers sign in with their e-mail and own 6-digit code (PIN); staff (and the super admin) with a password, then a 2FA code.
    // Which sign-ins work: { pin, email, sms, demo } (email — confirmation codes reach people, a mail provider is configured).
    authMethods() { return request('GET', '/auth/methods', { auth: false }); },
    // A buyer by the phone from the contract: SMS with a code (503 sms_not_configured while there is no SMS provider).
    smsSend(phone) { return request('POST', '/auth/sms/send', { auth: false, body: { phone } }); },
    async smsVerify(phone, code) { return signedIn(await request('POST', '/auth/sms/verify', { auth: false, body: { phone, code } })); },
    // A buyer registers on the developer's site (ORG_SLUG) with their own 6-digit code; a confirmation code comes by e-mail.
    customerRegister(b) { return request('POST', '/auth/customer/register', { auth: false, body: { name: b.name, email: b.email, phone: b.phone, pin: b.pin, organization: cfgSlug() || null } }); },
    customerResend(email) { return request('POST', '/auth/customer/confirm/resend', { auth: false, body: { email } }); },
    async customerConfirm(email, code) { return signedIn(await request('POST', '/auth/customer/confirm', { auth: false, body: { email, code } })); },
    async customerLogin(email, pin) { return signedIn(await request('POST', '/auth/customer/login', { auth: false, body: { email, pin } })); },
    // «Забыли код?»: a confirmation code by e-mail, then the new 6-digit code (all other sessions are closed).
    pinResetRequest(email) { return request('POST', '/auth/customer/pin/reset-request', { auth: false, body: { email } }); },
    async pinReset(email, code, newPin) { return signedIn(await request('POST', '/auth/customer/pin/reset', { auth: false, body: { email, code, newPin } })); },
    async passwordLogin(email, password) { return signedIn(await request('POST', '/auth/login', { auth: false, body: { email, password } })); },
    async twoFactorVerify(tempToken, code) { return signedIn(await request('POST', '/auth/2fa/verify', { auth: false, body: { tempToken, code } })); },
    // "Forgot password?": a link by e-mail (24 hours), then the new password with the token from that link.
    passwordResetRequest(email) { return request('POST', '/auth/password/reset-request', { auth: false, body: { email } }); },
    passwordReset(token, newPassword) { return request('POST', '/auth/password/reset', { auth: false, body: { token, newPassword } }); },
    // What the invitation is (organization, role, name) before accepting it; an optional password also allows /auth/login.
    invitationInfo(token) { return request('GET', '/auth/invitations/' + encodeURIComponent(token), { auth: false }); },
    async acceptInvitation(token, password) { return signedIn(await request('POST', '/auth/invitations/accept', { auth: false, body: { token, password: password || null } })); },
    async loadMe() { const u = M.user(await request('GET', '/auth/me')); auth.user = u; saveAuth(); S.bus.emit('auth', u); return u; },
    // «Выйти»: the refresh token of this device is revoked (from the body or the cookie) and the remembered e-mail forgotten.
    async logout() {
      if (auth && auth.platform) auth = Object.assign({}, auth.platform);
      try { if (auth) await request('POST', '/auth/logout', { auth: false, body: auth.refreshToken ? { refreshToken: auth.refreshToken } : undefined }); } catch (e) { /* ignore */ }
      store.del(LAST_EMAIL);
      clearAuth();
    },
    // The e-mail of the buyer who signed in on this device last («Войти как …»); '' — none.
    get lastEmail() { return store.get(LAST_EMAIL) || ''; },
    forgetEmail() { store.del(LAST_EMAIL); },
    // «Устройства»: active sign-ins of this account; one of them is this device (current).
    async sessions() { return arr(await request('GET', '/auth/sessions')).map((s) => ({ id: s.id, device: s.device || '', startedAt: s.startedAt, lastActiveAt: s.lastActiveAt, expiresAt: s.expiresAt, current: !!s.current })); },
    revokeSession(id) { return request('DELETE', '/auth/sessions/' + id); },
    // Notifications of the buyer: channels (Telegram, e-mail), events, what is connected; the site language is saved with them.
    notificationSettings() { return request('GET', '/profile/notifications'); },
    saveNotificationSettings(b) { return request('PUT', '/profile/notifications', { body: { telegram: !!b.telegram, email: !!b.email, events: b.events } }); },
    // «Получать уведомления в Telegram»: { url: https://t.me/<bot>?start=<token>, expiresAt } — one-time, 15 minutes.
    telegramLink() { return request('POST', '/profile/telegram/link'); },
    telegramUnlink() { return request('DELETE', '/profile/telegram'); },
    // CRM: the log of messages to the buyer about a deal and «Напомнить сейчас» for one schedule item (once a day).
    async reminders(dealId) { return arr(await request('GET', '/deals/' + dealId + '/reminders')); },
    remindNow(dealId, dueDate) { return request('POST', '/deals/' + dealId + '/reminders', { body: { dueDate } }); },
    // «Выйти на всех устройствах»: every refresh token is revoked, this device signs out too.
    async revokeAllSessions() { try { await request('POST', '/auth/sessions/revoke-all'); } finally { store.del(LAST_EMAIL); clearAuth(); } },

    // developer applications: the public form (/register) and their review by the platform owner
    submitApplication(b) { return request('POST', '/public/applications', { auth: false, body: { companyName: b.companyName, contactEmail: b.contactEmail, contactPhone: b.contactPhone, ownerFullName: b.ownerFullName, comment: b.comment || null } }); },
    async applications(status) { return all('/platform/applications', status ? { status } : undefined); },
    approveApplication(id, slug) { return request('POST', '/platform/applications/' + id + '/approve', { body: { organizationSlug: slug } }); },
    rejectApplication(id, reason) { return request('POST', '/platform/applications/' + id + '/reject', { body: { reason } }); },
    // platform owner
    async organizations() { return arr(await request('GET', '/platform/organizations')).map(M.organization); },
    setOrganizationActive(id, isActive) { return isActive ? request('POST', '/platform/organizations/' + id + '/activate') : request('DELETE', '/platform/organizations/' + id + '/suspend'); },
    // Super admin's panel: platform dashboard, organization card, owners, users, reviews and tariffs.
    platformDashboard() { return request('GET', '/platform/dashboard'); },
    // Block 3: platform activity log, notifications to organizations, platform settings.
    platformActivity(q) { return request('GET', '/platform/activity', { query: { organizationId: q.organizationId || undefined, action: q.action || undefined, from: q.from || undefined, to: q.to || undefined, page: q.page || 1, pageSize: q.pageSize || 50 } }); },
    platformActivityActions() { return request('GET', '/platform/activity/actions'); },
    platformNotify(b) { return request('POST', '/platform/notifications', { body: { organizationId: b.organizationId || null, type: b.type, title: b.title, message: b.message } }); },
    platformSettings() { return request('GET', '/platform/settings'); },
    savePlatformSettings(b) { return request('PATCH', '/platform/settings', { body: b }); },
    // Block 3, CRM: clients from Excel (dryRun — preview), message templates, sales analytics, project card.
    importClients(file, dryRun) { const f = new FormData(); f.append('file', file); return request('POST', '/crm/clients/import', { form: f, file, query: { dryRun: dryRun ? 'true' : undefined } }); },
    templates() { return request('GET', '/crm/templates'); },
    saveTemplate(id, b) { return request(id ? 'PUT' : 'POST', '/crm/templates' + (id ? '/' + id : ''), { body: { name: b.name, text: b.text, type: b.type } }); },
    deleteTemplate(id) { return request('DELETE', '/crm/templates/' + id); },
    // R-12: a template to the buyer in Telegram; the server fills {name}, {apt}, {amount} (dryRun — the preview only).
    templateTelegram(customerId, b) { return request('POST', '/customers/' + customerId + '/telegram-message', { body: { templateId: b.templateId, dealId: b.dealId || null, dryRun: !!b.dryRun } }); },
    // Contracts from templates: templates and requisites (owner); the check and the PDF for a deal (sales).
    async contractTemplates() { return arr(await request('GET', '/contract-templates')); },
    async contractFields(lang) { return arr(await request('GET', '/contract-templates/fields', { query: { lang: lang || S.lang || 'ru' } })); },
    saveContractTemplate(id, b) { return request(id ? 'PUT' : 'POST', '/contract-templates' + (id ? '/' + id : ''), { body: { kind: b.kind, lang: b.lang, name: b.name, body: b.body, numberMask: b.numberMask || null, isActive: !!b.isActive } }); },
    requisites() { return request('GET', '/owner/requisites'); },
    saveRequisites(b) { return request('PUT', '/owner/requisites', { body: b }); },
    previewContract(dealId, templateId) { return request('POST', '/deals/' + dealId + '/contracts/preview', { body: { templateId }, query: { lang: S.lang || 'ru' } }); },
    generateContract(dealId, templateId) { return request('POST', '/deals/' + dealId + '/contracts', { body: { templateId } }); },
    addDefaultTemplates() { return request('POST', '/contract-templates/defaults'); },
    // Documents the system forms (booking confirmation, debt notice, full-payment certificate, acceptance act, termination),
    // the buyer's data for them, the organization's document terms and the public check by QR.
    documentSettings() { return request('GET', '/owner/document-settings'); },
    saveDocumentSettings(b) { return request('PUT', '/owner/document-settings', { body: b }); },
    generateDocument(dealId, b) { return request('POST', '/deals/' + dealId + '/documents/generate', { body: b }); },
    bookingConfirmation(bookingId, lang) { return request('POST', '/bookings/' + bookingId + '/confirmation', { body: { lang: lang || null } }); },
    async bookingDocuments(bookingId) { return arr(await request('GET', '/bookings/' + bookingId + '/documents')).map(M.doc); },
    buyerIdentity(dealId) { return request('GET', '/deals/' + dealId + '/buyer-identity'); },
    saveBuyerIdentity(dealId, b) { return request('PUT', '/deals/' + dealId + '/buyer-identity', { body: b }); },
    requestBuyerIdentity(dealId) { return request('POST', '/deals/' + dealId + '/buyer-identity/request'); },
    myIdentity() { return request('GET', '/profile/identity'); },
    saveMyIdentity(b) { return request('PUT', '/profile/identity', { body: b }); },
    saveContractInfo(buildingId, b) { return request('PUT', '/buildings/' + buildingId + '/contract-info', { body: b }); },
    setCommissioning(buildingId, date) { return request('PUT', '/buildings/' + buildingId + '/commissioning', { body: { commissionedOn: date || null } }); },
    customerIdentity(customerId) { return request('GET', '/customers/' + customerId + '/identity'); },
    saveCustomerIdentity(customerId, b) { return request('PUT', '/customers/' + customerId + '/identity', { body: b }); },
    assignDeal(dealId, newCustomerId, lang) { return request('POST', '/deals/' + dealId + '/assignment', { body: { newCustomerId, lang: lang || null } }); },
    setAcceptanceTime(dealId, at) { return request('PUT', '/deals/' + dealId + '/acceptance-time', { body: { at } }); },
    async buildingDocuments(buildingId) { return arr(await request('GET', '/buildings/' + buildingId + '/documents')).map(M.doc); },
    timesheet(buildingId, month, lang) { return request('POST', '/buildings/' + buildingId + '/timesheet', { body: { month, lang: lang || null } }); },
    materialsAct(materialId, lang) { return request('POST', '/materials/' + materialId + '/act', { body: { lang: lang || null } }); },
    progressReport(buildingId, lang) { return request('POST', '/buildings/' + buildingId + '/progress-report', { body: { lang: lang || null } }); },
    checkDocument(code) { return request('GET', '/public/documents/verify/' + encodeURIComponent(code), { auth: false }); },
    salesAnalytics() { return request('GET', '/crm/analytics/sales'); },
    projectCards() { return request('GET', '/crm/analytics/project'); },
    async organizationDetails(id) { const d = await request('GET', '/platform/organizations/' + id); return Object.assign({}, d, { organization: M.organization(d.organization) }); },
    updateOrganization(id, b) { return withFields(request('PUT', '/platform/organizations/' + id, { body: { name: b.name, slug: b.slug || null } })); },
    inviteOwner(id, b) { return withFields(request('POST', '/platform/organizations/' + id + '/invite-owner', { body: { email: b.email, firstName: b.firstName, lastName: b.lastName } })); },
    platformUsers(q) { return request('GET', '/platform/users', { query: { role: q.role || undefined, organizationId: q.organizationId || undefined, search: q.search || undefined, page: q.page || 1, pageSize: q.pageSize || 20 } }); },
    blockUser(id) { return request('POST', '/platform/users/' + id + '/block'); },
    unblockUser(id) { return request('POST', '/platform/users/' + id + '/unblock'); },
    resetUserPassword(id) { return request('POST', '/platform/users/' + id + '/reset-password'); },
    platformReviews(page) { return request('GET', '/platform/reviews', { query: { page: page || 1, pageSize: 50 } }); },
    deleteReview(id) { return request('DELETE', '/platform/reviews/' + id); },
    platformReviewPublish(id, on) { return on ? request('POST', '/platform/reviews/' + id + '/publish') : request('POST', '/platform/reviews/' + id + '/hide'); },
    // Reviews of a building in the CRM (audit 03.12, item 37): all of them, publish / hide, the developer's reply.
    buildingReviews(buildingId) { return request('GET', '/buildings/' + buildingId + '/reviews/all').then(arr); },
    reviewPublish(buildingId, id, on) { return on ? request('POST', '/buildings/' + buildingId + '/reviews/' + id + '/publish') : request('POST', '/buildings/' + buildingId + '/reviews/' + id + '/hide'); },
    reviewReply(buildingId, id, text) { return request('POST', '/buildings/' + buildingId + '/reviews/' + id + '/reply', { body: { text } }); },
    tariffs() { return request('GET', '/platform/tariffs'); },
    saveTariff(id, b) { return withFields(request(id ? 'PUT' : 'POST', '/platform/tariffs' + (id ? '/' + id : ''), { body: b })); },
    assignTariff(organizationId, b) { return withFields(request('POST', '/platform/organizations/' + organizationId + '/tariff', { body: b })); },
    createOrganization(b) { return withFields(request('POST', '/platform/organizations', { body: { name: b.name, slug: b.slug, ownerEmail: b.ownerEmail, ownerFullName: b.ownerFullName } })).then(M.organization); },
    async impersonate(organizationId) {
      const d = await request('POST', '/platform/impersonate/' + organizationId);
      const platform = auth.platform || { accessToken: auth.accessToken, refreshToken: auth.refreshToken, user: auth.user };
      auth = { accessToken: d.accessToken, refreshToken: null, user: M.user(d.user), platform };
      saveAuth(); S.bus.emit('auth', auth.user); return auth.user;
    },
    // «Войти как» of an organization owner: an accountant or building admin of their own organization. Same shape as the
    // platform mode (access token only, the owner's own session saved aside), marked kind 'owner' for the way back.
    async impersonateUser(userId) {
      const d = await request('POST', '/crm/users/' + userId + '/impersonate');
      const platform = { accessToken: auth.accessToken, refreshToken: auth.refreshToken, user: auth.user, kind: 'owner' };
      auth = { accessToken: d.accessToken, refreshToken: null, user: M.user(d.user), platform };
      saveAuth(); S.bus.emit('auth', auth.user); return auth.user;
    },
    // 'owner' — an owner signed in as a staff member; 'platform' — the platform owner inside an organization; null — neither.
    get impersonationKind() { return auth && auth.platform ? auth.platform.kind || 'platform' : null; },
    async stopImpersonation() {
      let token = null;
      const path = auth && auth.platform && auth.platform.kind === 'owner' ? '/crm/impersonate/stop' : '/platform/impersonate/stop';
      try { token = (await request('POST', path)).accessToken; } catch (e) { /* expired: the saved session is enough */ }
      endImpersonation(token); return auth && auth.user;
    },
    // 2FA of the signed-in staff member: { qrCodeUri, manualKey } (sharedKey/authenticatorUri kept for older callers).
    async totpSetup() { const r = await request('GET', '/auth/2fa/setup'); return Object.assign({ sharedKey: r.manualKey, authenticatorUri: r.qrCodeUri }, r); },
    totpEnable(code) { return request('POST', '/auth/2fa/enable', { body: { code } }); },
    totpDisable(code) { return request('POST', '/auth/2fa/disable', { body: { code } }); },
    clearAuth,
    // A live session opens the cabinet at once: an expired access token is refreshed quietly by request() (401 → refresh).
    async restore() { if (!auth || !(auth.accessToken || auth.refreshToken !== undefined)) return null; try { return await api.loadMe(); } catch (e) { if (auth && e.status !== 0) clearAuth(); return null; } },

    // catalog
    // The public site shows one developer's buildings (ORG_SLUG in config.js); a staff token is filtered by the server itself.
    async buildings() { return (await all('/buildings', real() && !api.isStaff() && cfgSlug() ? { organization: cfgSlug() } : undefined)).map(M.building); },
    async building(id) { return M.building(await request('GET', '/buildings/' + id)); },
    async floors(id) { return (await all('/buildings/' + id + '/floors')).map(M.floor).sort((a, b) => a.number - b.number); },
    async floorApartments(f) { return (await all('/floors/' + f.id + '/apartments')).map((a) => M.apt(a, f.number)); },
    // All apartments of the given floors: one request per building (GET /buildings/{id}/apartments, up to 1000 a page)
    // instead of one per floor (audit 29.11: 66 requests for the complex). An older API without it (404) — floor by floor.
    async allApartments(floors) {
      const want = floors.filter((f) => !f.commercial || f.total > 0);
      const ids = [...new Set(want.map((f) => f.buildingId))];
      if (!S.isDemo() && ids.length && ids.every(Boolean)) {
        try {
          const floorNo = new Map(want.map((f) => [String(f.id), f.number]));
          // The site (a guest, a buyer) takes the map of the house (/units): every unit in its place, the closed ones grey
          // «Продана» without a price — the lists below drop them; staff take the full list. An older API without /units — the list.
          const one = async (id) => {
            if (!api.isStaff()) { try { return await all('/buildings/' + id + '/units', undefined, 1, 1000); } catch (e) { if (e.status !== 404) throw e; } }
            return all('/buildings/' + id + '/apartments', undefined, 20, 1000);
          };
          const parts = await Promise.all(ids.map(one));
          return parts.flat().filter((a) => floorNo.has(String(a.floorId))).map((a) => M.apt(a, floorNo.get(String(a.floorId))));
        } catch (e) { if (e.status !== 404) throw e; }
      }
      return (await Promise.all(want.map((f) => api.floorApartments(f)))).flat();
    },
    async apartment(id) { return M.apt(await request('GET', '/apartments/' + id)); },
    async saveBuilding(id, b) {
      if (S.isDemo()) return request('PUT', '/buildings/' + id, { body: b });
      // PUT replaces the whole building: fields the form does not show are taken from the current version.
      const cur = await request('GET', '/buildings/' + id);
      const body = { nameRu: pick(b, ['nameRu'], cur.nameRu), nameTg: pick(b, ['nameTg'], cur.nameTg), address: pick(b, ['address'], cur.address), floorsCount: num(pick(b, ['floorsCount'], cur.floorsCount)), descriptionRu: pick(b, ['descriptionRu'], cur.descriptionRu) || null, descriptionTg: pick(b, ['descriptionTg'], cur.descriptionTg) || null, nameEn: pick(b, ['nameEn'], cur.nameEn) || null, descriptionEn: pick(b, ['descriptionEn'], cur.descriptionEn) || null, modelUrl: pick(b, ['modelUrl'], cur.modelUrl) || null, completionYear: pick(b, ['completionYear'], cur.completionYear) || null, plannedApartments: pick(b, ['plannedApartments'], cur.plannedApartments) || null };
      return request('PUT', '/buildings/' + id, { body }).then(M.building);
    },
    // Estimated energy costs of an apartment (null: the building has no estimated use or the developer no tariff → 204).
    async utility(apartmentId) { const r = await request('GET', '/apartments/' + apartmentId + '/utility', { auth: false }); return r && r.costPerYearTjs !== undefined ? r : null; },
    greenSettings() { return request('GET', '/owner/green-settings'); },
    // «Зелёный эффект»: the public aggregate of the developer's site (ORG_SLUG) and the CRM statistics with months.
    // The developer's sign (name, contacts, buildings) by ORG_SLUG: the complex's name on the site comes from here.
    publicBrand() { return cfgSlug() ? request('GET', '/public/brand', { auth: false, query: { slug: cfgSlug() } }) : Promise.resolve(null); },
    greenImpact() { return request('GET', '/public/green-impact', { auth: false, query: { organization: cfgSlug() } }); },
    greenStats() { return request('GET', '/stats/green'); },
    saveGreenSettings(b) { return request('PUT', '/owner/green-settings', { body: b }); },
    // Construction progress for the public site: stage names and percents, no photos.
    publicProgress(buildingId) { return request('GET', '/public/buildings/' + buildingId + '/progress'); },
    installmentSettings() { return request('GET', '/owner/installment-settings'); },
    saveInstallmentSettings(b) { return request('PUT', '/owner/installment-settings', { body: b }); },
    saveBuildingLocation(id, body) { return request('PUT', '/buildings/' + id + '/location', { body }).then(M.building); },
    // The tour parameters of a building (leaders): the whole set; «Проверено» marks them as seen.
    saveBuildingTour(id, body) { return request('PUT', '/buildings/' + id + '/tour', { body }).then(M.building); },
    verifyBuildingTour(id) { return request('POST', '/buildings/' + id + '/tour/verify').then(M.building); },
    // A block of the complex: the letter, the order, the outline, the place on the site and the setbacks — as a whole.
    // The developer's layouts (JSON, the format of planirovki-data.js): the public list of the site, the CRM's own ones.
    publicLayouts() { return cfgSlug() ? request('GET', '/public/' + encodeURIComponent(cfgSlug()) + '/layouts', { auth: false }) : Promise.resolve([]); },
    layouts() { return request('GET', '/layouts'); },
    saveLayout(code, body) { return request('PUT', '/layouts/' + encodeURIComponent(code), { body }); },
    deleteLayout(code) { return request('DELETE', '/layouts/' + encodeURIComponent(code)); },
    setPublished(id, isPublished) { return request('PUT', '/buildings/' + id + '/published', { body: { isPublished: !!isPublished } }).then(M.building); },
    savePriceRule(id, body) { return request('PUT', '/buildings/' + id + '/price-rule', { body }).then(M.building); },
    // «Пересчитать цены»: { updated, unchanged, skipped } — only free apartments get the new price.
    applyPriceRule(id) { return request('POST', '/buildings/' + id + '/price-rule/apply'); },
    saveBuildingShape(id, body) { return request('PUT', '/buildings/' + id + '/shape', { body }).then(M.building); },
    // The plan of the complex's site (the outline, the yard's zones) of the own organization; null — not set.
    sitePlan() { return request('GET', '/owner/site-plan').then((r) => r || null); },
    saveSitePlan(body) { return request('PUT', '/owner/site-plan', { body }).then((r) => r || null); },
    saveBuildingAmenities(id, keys) { return request('PUT', '/buildings/' + id + '/amenities', { body: { amenities: keys } }).then(M.building); },
    // Eco passport of a building (Content and leaders): the whole passport, empty fields — «not filled».
    saveBuildingEco(id, eco) { return request('PUT', '/buildings/' + id + '/eco', { body: eco }).then(M.building); },
    createBuilding(b) { return withFields(request('POST', '/buildings', { body: { nameRu: b.nameRu, nameTg: b.nameTg, address: b.address, floorsCount: b.floorsCount, descriptionRu: b.descriptionRu || null, descriptionTg: b.descriptionTg || null, modelUrl: null, completionYear: b.completionYear || null, plannedApartments: b.plannedApartments || null } })).then(M.building); },
    // Floors 1..n of a new building, so apartments can be added right away (the server does not create them by itself).
    async createFloors(buildingId, count, onStep, from) { for (let n = from || 1; n <= count; n++) { await request('POST', '/floors', { body: { buildingId, number: n, planImageUrl: null } }); if (onStep) onStep(n); } },

    // the owner's brand: name, short name, contacts, colour and logo of the developer's site
    ownerBrand() { return request('GET', '/owner/brand'); },
    ownTariff() { return request('GET', '/owner/tariff'); },
    saveOwnerBrand(b) { return withFields(request('PUT', '/owner/brand', { body: b })); },
    uploadLogo(file) { const f = new FormData(); f.append('file', file); return request('POST', '/owner/brand/logo', { form: f, file }); },
    deleteLogo() { return request('DELETE', '/owner/brand/logo'); },
    // The point of the complex on the map (latitude and longitude together; empty — remove).
    saveOwnerLocation(body) { return request('PUT', '/owner/brand/location', { body }); },
    createApartment(b) { return withFields(request('POST', '/apartments', { body: Object.assign({}, b, { pricePerM2: pick(b, ['pricePerM2', 'pricePerSqm'], 0) }) })).then((a) => M.apt(a)); },
    updateApartment(id, b) { return withFields(request('PUT', '/apartments/' + id, { body: Object.assign({}, b, { pricePerM2: pick(b, ['pricePerM2', 'pricePerSqm'], 0) }) })).then((a) => M.apt(a)); },
    onRequest(id, on) { return request('PATCH', '/apartments/' + id + '/on-request', { body: { onRequest: on } }); },
    async importApartments(buildingId, file) {
      const f = new FormData(); f.append('file', file);
      const r = await request('POST', '/apartments/import', { query: { buildingId }, form: f, file });
      if (r && r.message) return r;
      return Object.assign({}, r, { message: S.t ? S.t('cat.importedN', { c: num(r && r.created), u: num(r && r.updated) }, 'Создано: ' + num(r && r.created) + ', обновлено: ' + num(r && r.updated)) : '' }); // TODO: i18n
    },

    // leads & bookings
    // The building tells the server which developer the lead is for.
    createLead(b) { return request('POST', '/leads', { auth: false, body: { name: b.name, phone: b.phone, comment: b.comment || null, apartmentId: b.apartmentId || null, buildingId: b.buildingId || S.siteBuildingId || null, source: 'Website' } }); },
    // Finish levels of a building (XONAI_MAN PR 3): a guest gets the active ones of a published building, staff all of their own.
    // The renovation configurator (XONAI_MAN PR 4)
    apartmentRooms(id) { return request('GET', '/apartments/' + id + '/rooms'); },
    renovationMaterials(buildingId) { return request('GET', '/buildings/' + buildingId + '/renovation-materials'); },
    saveRenovationMaterial(id, b) { return id ? request('PUT', '/renovation-materials/' + id, { body: b }) : request('POST', '/renovation-materials', { body: b }); },
    uploadRenovationTexture(id, file) { const f = new FormData(); f.append('file', file); return request('POST', '/renovation-materials/' + id + '/texture', { form: f, file }); },
    renovationEstimate(apartmentId, selections) { return request('POST', '/apartments/' + apartmentId + '/renovation/estimate', { body: { selections } }); },
    myRenovationVariants() { return request('GET', '/cabinet/renovation-variants'); },
    saveRenovationVariant(id, b) { return id ? request('PUT', '/cabinet/renovation-variants/' + id, { body: b }) : request('POST', '/cabinet/renovation-variants', { body: b }); },
    sendRenovationVariant(id) { return request('POST', '/cabinet/renovation-variants/' + id + '/send'); },
    deleteRenovationVariant(id) { return request('DELETE', '/cabinet/renovation-variants/' + id); },
    sharedRenovation(token) { return request('GET', '/public/renovation/' + encodeURIComponent(token), { auth: false }); },
    renovationRequests(pending) { return request('GET', '/renovation-requests', { query: { pending: pending === false ? 'false' : 'true' } }); },
    approveRenovation(id, comment) { return request('POST', '/renovation-requests/' + id + '/approve', { body: { comment: comment || null } }); },
    rejectRenovation(id, comment) { return request('POST', '/renovation-requests/' + id + '/reject', { body: { comment } }); },
    // Renovation orders for the developer (KLASS_REMONT_RAQAM PR В)
    renovationOrders(active) { return request('GET', '/renovation-orders', { query: active ? { active: 'true' } : {} }); },
    renovationOrder(id) { return request('GET', '/renovation-orders/' + id); },
    updateRenovationOrder(id, b) { return request('PUT', '/renovation-orders/' + id, { body: b }); },
    renovationOrderStage(id, stage) { return request('POST', '/renovation-orders/' + id + '/stage', { body: { stage } }); },
    renovationOrderWorkers(id) { return request('GET', '/renovation-orders/' + id + '/workers'); },
    uploadRenovationPhoto(id, file, stage, takenOn, caption) { const f = new FormData(); f.append('file', file); f.append('stage', stage); if (takenOn) f.append('takenOn', takenOn); if (caption) f.append('caption', caption); return request('POST', '/renovation-orders/' + id + '/photos', { form: f, file }); },
    deleteRenovationPhoto(id, photoId) { return request('DELETE', '/renovation-orders/' + id + '/photos/' + photoId); },
    renovationPurchaseList(id) { return request('GET', '/renovation-orders/' + id + '/purchase-list'); },
    renovationToMaterials(id) { return request('POST', '/renovation-orders/' + id + '/purchase-list/to-materials'); },
    myRenovationOrders() { return request('GET', '/cabinet/renovation-orders'); },
    acceptRenovation(id) { return request('POST', '/cabinet/renovation-orders/' + id + '/accept'); },
    // A private photo (staff or buyer) as an object URL: the API needs the token, an <img src> would not send it.
    async photoUrl(url) { const res = await request('GET', String(url).replace(/^\/api\/v1/, ''), { raw: true }); return URL.createObjectURL(await res.blob()); },
    // «About the company»
    company() { return cfgSlug() ? request('GET', '/public/' + encodeURIComponent(cfgSlug()) + '/company') : Promise.resolve(null); },
    companyAdmin() { return request('GET', '/owner/company'); },
    saveCompanyProfile(b) { return request('PUT', '/owner/company', { body: b }); },
    saveCompanyProject(id, b) { return id ? request('PUT', '/owner/company/projects/' + id, { body: b }) : request('POST', '/owner/company/projects', { body: b }); },
    deleteCompanyProject(id) { return request('DELETE', '/owner/company/projects/' + id); },
    uploadCompanyPhoto(id, file) { const f = new FormData(); f.append('file', file); return request('POST', '/owner/company/projects/' + id + '/photo', { form: f, file }); },
    // Apartment classes (KLASS_REMONT_RAQAM PR Б): the developer's descriptions for the site; the CRM sets classes.
    apartmentClasses() { return cfgSlug() ? request('GET', '/public/' + encodeURIComponent(cfgSlug()) + '/apartment-classes') : Promise.resolve([]); },
    ownApartmentClasses() { return request('GET', '/owner/apartment-classes'); },
    saveApartmentClasses(list) { return request('PUT', '/owner/apartment-classes', { body: list }); },
    setBuildingClass(id, cls) { return request('PUT', '/buildings/' + id + '/class', { body: { defaultClass: cls || null } }); },
    setApartmentClass(id, cls) { return request('PUT', '/apartments/' + id + '/class', { body: { class: cls || null } }); },
    assignFloorsClass(buildingId, floorIds, cls) { return request('POST', '/buildings/' + buildingId + '/class/floors', { body: { floorIds, class: cls || null } }); },
    classSales(buildingId) { return request('GET', '/deals/class-sales', { query: { buildingId: buildingId || undefined } }); },
    finishLevels(buildingId) { return request('GET', '/buildings/' + buildingId + '/finish-levels'); },
    saveFinishLevel(buildingId, id, b) { return id ? request('PUT', '/finish-levels/' + id, { body: b }) : request('POST', '/buildings/' + buildingId + '/finish-levels', { body: b }); },
    uploadFinishImage(id, file) { const f = new FormData(); f.append('file', file); return request('POST', '/finish-levels/' + id + '/image', { form: f, file }); },
    deleteFinishImage(id) { return request('DELETE', '/finish-levels/' + id + '/image'); },
    setDealFinish(dealId, finishLevelId, reason) { return request('PUT', '/deals/' + dealId + '/finish', { body: { finishLevelId: finishLevelId || null, reason: reason || null } }); },
    finishSales(buildingId) { return request('GET', '/deals/finish-sales', { query: { buildingId: buildingId || undefined } }); },
    book(aptId, b) { return request('POST', '/apartments/' + aptId + '/bookings', { body: { name: b.name || null, phone: b.phone || null, customerId: b.customerId || null, comment: b.comment || null } }); },
    async leads() { return (await all('/leads')).map(M.lead); },
    updateLead(id, b) {
      if (S.isDemo()) return request('PATCH', '/leads/' + id, { body: b });
      // 'Closed' in the views is a rejection: a lead becomes Converted only by creating a customer from it.
      const status = b.status === 'Closed' ? 'Rejected' : b.status || null;
      const managerId = b.managerId || (b.assignee !== undefined && auth && auth.user ? auth.user.id : null);
      return request('PATCH', '/leads/' + id, { body: { status, comment: b.comment, managerId } }).then(M.lead);
    },
    extendBooking(id) { return request('POST', '/bookings/' + id + '/extend'); },
    cancelBooking(id, reason) { return request('POST', '/bookings/' + id + '/cancel', { body: { reason } }); },

    // customers & deals
    // telegram — only buyers with Telegram linked and turned on (the «Отправить в Telegram» dialog).
    // segment: 'new' — the tab «Новые», 'buyers' — «Покупатели», nothing — everyone.
    async customers(search, telegram, segment) { return (await all('/customers', { search: search || undefined, telegram: telegram ? 'true' : undefined, segment: segment || undefined })).map(M.customer); },
    updateCustomer(id, b) { return withFields(request('PUT', '/customers/' + id, { body: b })); },
    // Дом клиента «без дома» выбирает владелец или руководитель дома.
    setCustomerBuilding(id, buildingId) { return request('PUT', '/customers/' + id + '/building', { body: { buildingId } }); },
    setCustomerManager(id, managerId) { return request('PUT', '/customers/' + id + '/manager', { body: { managerId: managerId || null } }); },
    // A lead from the office on a client (CRM «Создать заявку»): signed in, source Office.
    createStaffLead(b) { return request('POST', '/leads', { body: { name: b.name, phone: b.phone, comment: b.comment || null, apartmentId: null, buildingId: b.buildingId || null, source: 'Office' } }); },
    async customer(id) {
      const c = M.customer(await request('GET', '/customers/' + id));
      if (real() && !c.deals.length) c.deals = (await all('/deals', { customerId: id })).map(M.deal);
      return c;
    },
    createCustomer(b) { return withFields(request('POST', '/customers', { body: { fullName: b.fullName, phone: b.phone, email: b.email || null, passportData: b.passport || b.passportData || null, passport: b.passport, leadId: b.leadId || null, buildingId: b.buildingId || null } })).then(M.customer); },
    async deals(stage) { return (await all('/deals', { stage: stage && stage !== 'all' ? stage : undefined })).map(M.deal); },
    async myDeals() {
      const list = arr(await request('GET', '/me/deals')).map(M.deal);
      // Active deals first: a cancelled one should not open the cabinet.
      list.sort((a, b) => (a.stage === 'Cancelled') - (b.stage === 'Cancelled'));
      return Promise.all(list.map((d) => withApartment(d).then(withSchedule)));
    },
    /* hint — what the caller already knows about the deal (a report row). The deal card is for managers;
       an accountant gets 403 and sees the deal assembled from the schedule and the hint. */
    async deal(id, hint) {
      try {
        const d = M.deal(await request('GET', '/deals/' + id));
        if (!real()) return d;
        // Customer cards (phone, passport) are for sales only: an accountant would get 403 here.
        const canSeeCustomer = d.customerId && api.has('Manager');
        await Promise.all([withApartment(d), withSchedule(d), canSeeCustomer ? request('GET', '/customers/' + d.customerId).then((c) => { d.customerPhone = c.phone || ''; }).catch(() => {}) : null]);
        return d;
      } catch (e) {
        if (!real() || e.status !== 403) throw e;
        const s = await api.schedule(id);
        return Object.assign(M.deal({ id, stage: 'Payment', price: s.total, currency: s.currency, apartmentNumber: hint && hint.apartmentNumber, customerName: hint && hint.customerName, customerPhone: hint && hint.phone }), { paid: s.paid, remaining: s.remaining, readOnly: true });
      }
    },
    createDeal(b) { return withFields(request('POST', '/deals', { body: { customerId: b.customerId || null, apartmentId: b.apartmentId || null, currency: b.currency || 'TJS', discount: b.discount || null, discountReason: b.discountReason || null, stage: b.stage || null } })).then(M.deal); },
    setStage(id, stage, reason) { return request('PATCH', '/deals/' + id + '/stage', { body: { stage, reason: reason || null } }); },
    // «Сменить квартиру» (Owner, ObjectAdmin) and the manager's request for it (XONAI_MAN PR 1).
    changeDealApartment(id, newApartmentId, reason) { return request('POST', '/deals/' + id + '/change-apartment', { body: { newApartmentId, reason } }); },
    requestApartmentChange(id, newApartmentId, reason) { return request('POST', '/deals/' + id + '/apartment-change-requests', { body: { newApartmentId, reason } }); },
    apartmentChangeRequests(pending) { return request('GET', '/apartment-change-requests', { query: { pending: pending === false ? 'false' : 'true' } }); },
    approveApartmentChange(id) { return request('POST', '/apartment-change-requests/' + id + '/approve'); },
    rejectApartmentChange(id, reason) { return request('POST', '/apartment-change-requests/' + id + '/reject', { body: { reason } }); },
    // The public check of an apartment by its number (/verify): status, whether the contract is valid and its date.
    checkApartment(unit) { return request('GET', '/public/' + encodeURIComponent(cfgSlug()) + '/apartments/verify', { auth: false, query: { unit } }); },
    // statistics of the buildings this employee sees (5-minute cache on the server)
    stats() { return request('GET', '/stats/dashboard'); },
    // The owner's cabinet (Обзор / Деньги / Продажи / Объекты): one request per screen with the page's filters.
    ownerDashboard(q) { return request('GET', '/dashboard/owner', { query: q }); },
    statsSales(from, to) { return request('GET', '/stats/sales', { query: from ? { from, to } : undefined }).then(arr); },
    statsBuildings() { return request('GET', '/stats/buildings').then(arr); },
    async summary() {
      const r = await request('GET', '/crm/summary');
      if (S.isDemo()) return r;
      // Sales are kept per currency; the dashboard shows one figure in somoni (USD at the current rate).
      const sold = arr(r.soldAmount);
      const rate = sold.some((m) => m.currency === 'USD') ? await api.rate().then((x) => x.rate).catch(() => 0) : 0;
      const salesTotalTjs = Math.round(sold.reduce((s, m) => s + (m.currency === 'USD' ? num(m.amount) * rate : num(m.amount)), 0));
      return Object.assign({}, r, { openLeads: num(r.newLeads) + num(r.leadsInProgress), expiringBookings: r.bookingsExpiringIn24Hours, salesTotalTjs, salesNote: sold.some((m) => m.currency === 'USD') && !rate ? 'usdWithoutRate' : null });
    },
    async pipeline() {
      const r = await request('GET', '/crm/pipeline');
      return arr(r.columns || r.stages || r).map((c) => ({
        stage: normStage(pick(c, ['stage', 'name'], '')),
        count: pick(c, ['count'], null),
        items: arr(c.items || c.cards || c.deals).map((it) => {
          const kind = String(it.kind || '').toLowerCase();
          const client = pick(it, ['clientName', 'customerName', 'name'], '');
          const aptNo = pick(it, ['apartmentNumber'], null);
          return Object.assign({}, it, {
            kind: kind || undefined,
            title: it.title || (aptNo && kind !== 'lead' ? (S.aptShort ? S.aptShort(it) : '№ ' + aptNo) + ' · ' + client : client),
            subtitle: it.subtitle || it.phone || '',
            price: pick(it, ['price', 'amount'], null),
            dealId: kind === 'deal' ? it.id : it.dealId,
          });
        }),
      }));
    },

    // schedule & money
    createPlan(id, b) { return withFields(request('POST', '/deals/' + id + '/plan', { body: { downPaymentPct: pick(b, ['downPaymentPct', 'downPaymentPercent'], 0), downPaymentPercent: pick(b, ['downPaymentPct', 'downPaymentPercent'], 0), months: b.months, paymentDay: b.paymentDay, startDate: b.startDate || S.today() } })).then(M.schedule); },
    async schedule(id) { return M.schedule(await request('GET', '/deals/' + id + '/schedule')); },
    async payments(id) {
      if (real()) return (await api.schedule(id)).payments;
      const r = await api.reportPayments(S.addDays(-365), S.today()); return r.rows.filter((p) => String(p.dealId) === String(id));
    },
    addPayment(id, b) { return withFields(request('POST', '/deals/' + id + '/payments', { body: { amount: b.amount, currency: b.currency, paidAt: b.date || b.paidAt, date: b.date || b.paidAt, method: b.method || 'Cash', comment: b.comment || null } })); },
    notifications() { return request('GET', '/notifications'); },
    readNotification(id) { return request('POST', '/notifications/' + id + '/read'); },
    readAllNotifications() { return request('POST', '/notifications/read-all'); },
    reversePayment(id, reason) { return request('POST', '/payments/' + id + '/reverse', { body: { reason } }); },
    // Cash book of a building (the real API only).
    floorOccupancy(id, floor) { return request('GET', '/buildings/' + id + '/floorplan/' + floor + '/occupancy').then(arr); },
    floorPlanFloors(buildingId) { return request('GET', '/buildings/' + buildingId + '/floorplan'); },
    async floorPlan(buildingId, floor) { return (await request('GET', '/buildings/' + buildingId + '/floorplan/' + floor, { raw: true })).text(); },
    cashBook(buildingId, from, to) { return request('GET', '/buildings/' + buildingId + '/cash', { query: { from, to } }); },
    addCash(buildingId, b) { return withFields(request('POST', '/buildings/' + buildingId + '/cash', { body: b })); },
    reverseCash(buildingId, id, reason) { return request('POST', '/buildings/' + buildingId + '/cash/' + id + '/reverse', { body: { reason } }); },
    // Each developer has its own manual rate: staff get theirs from the token, the public site names its organization.
    // No rate yet: the server answers 204 (allowEmpty) instead of 404, so the console stays clean; callers still get an error.
    async rate() { const r = await request('GET', '/rates/current', { auth: api.isStaff(), query: real() ? { currency: 'USD', organization: api.isStaff() ? undefined : cfgSlug() || undefined, allowEmpty: true } : undefined }); if (!r || r.rateToTjs === undefined && r.rate === undefined) throw new ApiError(404, S.t ? S.t('rate.none') : 'Курс ещё не задан'); return { rate: num(pick(r, ['rateToTjs', 'rate', 'value', 'usdRate'], 0)), date: day(pick(r, ['date', 'rateDate'], '')), source: pick(r, ['source'], '') }; },
    rateStatus() { return request('GET', '/rates/status'); },
    setRate(rate, date) { return withFields(request('PUT', '/rates', { body: { date, currency: 'USD', rateToTjs: rate, rate } })); },
    async reportPayments(from, to) {
      const r = await request('GET', '/reports/payments', { query: { from, to } });
      const t = pick(r, ['totalsByCurrency', 'totals'], {});
      const totals = Array.isArray(t) ? t.reduce((o, m) => { o[m.currency] = num(m.amount); return o; }, {}) : t;
      return { from: r.from, to: r.to, rows: arr(r.rows || r.payments || r.items).map(M.payment), totalTjs: pick(r, ['totalTjs', 'total'], null), totals };
    },
    // Upcoming schedule items (from today to +days) for the accountant's overview.
    async reportUpcoming(days) { return arr(await request('GET', '/reports/upcoming', { query: { days } })); },
    async reportDebts(asOf) { const r = await request('GET', '/reports/debts', { query: { asOf } }); return { asOf: r.asOf, rows: arr(r.rows || r.items || r.debts).map((x) => ({ dealId: x.dealId, customerName: pick(x, ['customerName'], ''), phone: pick(x, ['phone', 'customerPhone'], ''), apartmentNumber: pick(x, ['apartmentNumber'], ''), blockCode: pick(x, ['blockCode'], null), apartmentKind: pick(x, ['apartmentKind'], null), currency: pick(x, ['currency'], 'TJS'), overdue: num(pick(x, ['overdue', 'overdueAmount', 'amount'], 0)), since: day(pick(x, ['oldestOverdueDate', 'since', 'overdueSince'], '')), days: num(pick(x, ['daysOverdue', 'days', 'overdueDays'], 0)), remaining: num(pick(x, ['remaining'], 0)) })) }; },

    // documents, files, chat, construction
    async documents(id) { return arr(await request('GET', '/deals/' + id + '/documents')).map(M.doc); },
    uploadDocument(id, file, type) { const f = new FormData(); f.append('file', file); f.append('type', type || 'Other'); return request('POST', '/deals/' + id + '/documents', { form: f, file }); },
    docLink(id) { return request('GET', '/documents/' + id + '/download'); },
    // conversations of the staff (fresh first, unread from the buyer) and what is unread for the reader of one deal
    chats(search) { return request('GET', '/chats', { query: search ? { search } : undefined }).then(arr); },
    chatUnread(id) { return request('GET', '/deals/' + id + '/messages/unread'); },
    // Buyer cabinet: whether there are deals, the developer's contacts and a summary of each apartment (with one's own review).
    cabinetOverview() { return request('GET', '/cabinet/overview'); },
    // «Написать менеджеру» without a deal: a request (lead, source «Кабинет»); the buyer's own requests, newest first.
    cabinetRequest(text) { return request('POST', '/cabinet/requests', { body: { text } }); },
    cabinetRequests() { return request('GET', '/cabinet/requests').then(arr); },
    // Demo wallet of the buyer (created at the first call); the full card only with the wallet's own 4-digit code.
    wallet() { return request('GET', '/cabinet/wallet'); },
    walletSetPin(pin) { return request('POST', '/cabinet/wallet/pin', { body: { pin } }); },
    walletReveal(pin) { return request('POST', '/cabinet/wallet/reveal', { body: { pin } }); },
    walletPay(dealId, pin, amount) { return request('POST', '/cabinet/wallet/pay', { body: { dealId, pin, amount } }); },
    // CRM «Кошельки»: mask and balance.
    wallets(search) { return all('/wallets', { search: search || undefined }); },
    // One's own review of a building: a new one, or a change while it is not published yet.
    saveReview(buildingId, reviewId, b) { return request(reviewId ? 'PUT' : 'POST', '/buildings/' + buildingId + '/reviews' + (reviewId ? '/' + reviewId : ''), { body: { rating: b.rating, text: b.text } }); },
    // Online card payment: the bank's page (paymentUrl) takes the card; the payment appears in the schedule
    // when paymentStatus sees that the bank confirmed it.
    initiatePayment(id, b) { return request('POST', '/deals/' + id + '/payment/initiate', { body: b || {} }); },
    paymentStatus(id, gatewayId) { return request('GET', '/deals/' + id + '/payment/' + encodeURIComponent(gatewayId) + '/status'); },
    // Only the test bank (Development): the bank page reports "paid" or "declined" — without the buyer's token, like a real bank.
    // Is the test bank on (Development, or Payments__MockEnabled=true for a demo)?
    walletOperations() { return request('GET', '/cabinet/wallet/operations').then(arr); },
    mockBankStatus() { return request('GET', '/payment/mock/status', { auth: false }); },
    simulatePayment(gatewayId, success) { return request('POST', '/payment/mock/simulate', { auth: false, body: { gatewayPaymentId: gatewayId, success: !!success } }); },
    async messages(id) { return arr(await request('GET', '/deals/' + id + '/messages', { query: real() ? { page: 1, pageSize: 100 } : undefined })).map(M.message); },
    sendMessage(id, text) { return request('POST', '/deals/' + id + '/messages', { body: { text } }); },
    async stages(buildingId) { const r = await request('GET', '/buildings/' + buildingId + '/stages'); return arr(Array.isArray(r) ? r : r.stages).map(M.stage).sort((a, b) => a.order - b.order); },
    async createStage(buildingId, b) {
      const order = b.order !== undefined ? b.order : real() ? (await api.stages(buildingId)).length + 1 : undefined;
      return withFields(request('POST', '/buildings/' + buildingId + '/stages', { body: { name: b.title, title: b.title, percent: b.percent, sortOrder: order, description: b.description } }), { name: 'title' });
    },
    updateStage(id, b) { return withFields(request('PUT', '/stages/' + id, { body: { name: b.title, title: b.title, percent: b.percent, sortOrder: b.order || 1, description: b.description } }), { name: 'title' }); },
    uploadPhoto(stageId, file) { const f = new FormData(); f.append('file', file); return request('POST', '/stages/' + stageId + '/photos', { form: f, file: { name: file.name, size: file.size, dataUrl: file.dataUrl } }); },

    // admin
    async users() { return (await all('/users')).map(M.user).filter((u) => !u.roles.length || u.roles.some((r) => STAFF_ROLES.includes(r))); },
    // Staff are invited with a sign-in code the leader sets in the form (the letter with it is extra).
    async invitations() { return arr(await request('GET', '/invitations')).map(M.invitation); },
    // The account is created at once; the password (8 letters and digits) reaches the person by e-mail.
    // password — the sign-in code the leader sets and passes on in person; emailSent — whether the letter with it went out.
    invite(b) { return withFields(request('POST', '/invitations', { body: { email: b.email, firstName: b.firstName, lastName: b.lastName, role: b.role, buildingIds: b.buildingIds && b.buildingIds.length ? b.buildingIds : null, password: b.password } })).then((r) => Object.assign(M.invitation(r), { emailSent: !!(r && r.emailSent) })); },
    revokeInvitation(id) { return request('DELETE', '/invitations/' + id); },
    setUserRole(id, role, buildingIds) { return request('PUT', '/users/' + id + '/role', { body: { role, buildingIds } }).then(M.user); },
    setUserBuildings(id, buildingIds) { return request('PUT', '/users/' + id + '/buildings', { body: { buildingIds } }).then(M.user); },
    setUserBlocked(id, blocked) { return request('PATCH', '/users/' + id + '/status', { body: { isActive: !blocked, blocked } }); },
    async audit(entity) { return (await all('/audit', { entity: entity || undefined }, 1)).map(M.audit); },
    // AI assistant: the server chooses the prompt by role; history = [{ role: 'user'|'assistant', content }].
    // dealId — only for staff: the deal's buyer, apartment, price, stage and payments go into the assistant's prompt.
    // The guest assistant of the public site (ORG_SLUG): no token is sent, the server limits it by IP and per day.
    // Without ORG_SLUG the site shows several developers, so there is no one complex to answer about: no assistant.
    aiPublicStatus() { return cfgSlug() && !S.isDemo() ? request('GET', '/public/' + encodeURIComponent(cfgSlug()) + '/ai/status', { auth: false }) : Promise.resolve({ enabled: false }); },
    aiPublicChat(message, history) { return request('POST', '/public/' + encodeURIComponent(cfgSlug()) + '/ai/chat', { auth: false, body: { message, history: history || [] } }); },
    aiChat(message, history, dealId) { return request('POST', '/ai/chat', { body: { message, history: history || [] }, query: dealId ? { dealId } : undefined }); },
    // AI reading of documents and receipts (Claude); nothing in the deal changes until a person acts on the result.
    verifyDocument(id) { return request('POST', '/documents/' + id + '/verify'); },
    // 3D-помощник нового дома: разбор материалов в Claude (ничего не сохраняет) и сохранение проверенных человеком данных.
    assistant3dAnalyze(buildingId, files, description) { const f = new FormData(); (files || []).forEach((x) => f.append('files', x)); if (description) f.append('description', description); return request('POST', '/buildings/' + buildingId + '/assistant-3d/analyze', { form: f }); },
    assistant3dApply(buildingId, b) { return request('POST', '/buildings/' + buildingId + '/assistant-3d/apply', { body: b }); },
    // Workers (усто) of a building and their attendance: owner and building admin only.
    async workers(buildingId, includeInactive) { return arr(await request('GET', '/buildings/' + buildingId + '/workers', { query: includeInactive ? { includeInactive: true } : undefined })); },
    saveWorker(buildingId, id, b) { return id ? request('PUT', '/workers/' + id, { body: b }) : request('POST', '/buildings/' + buildingId + '/workers', { body: b }); },
    deleteWorker(id) { return request('DELETE', '/workers/' + id); },
    // mark: 'in' | 'out' — the current Dushanbe time (today only); checkIn/checkOut 'HH:mm' — by hand.
    markAttendance(workerId, b) { return request('POST', '/workers/' + workerId + '/attendance', { body: b }); },
    buildingAttendance(buildingId, from, to) { return request('GET', '/buildings/' + buildingId + '/attendance', { query: { from, to } }); },
    // Building materials (масолеҳ): a buyer gets the list of the own apartment without prices.
    async apartmentMaterials(aptId) { return arr(await request('GET', '/apartments/' + aptId + '/materials')); },
    buildingMaterials(buildingId, apartmentId) { return request('GET', '/buildings/' + buildingId + '/materials', { query: apartmentId ? { apartmentId } : undefined }); },
    floorMaterials(floorId, apartmentId) { return request('GET', '/floors/' + floorId + '/materials', { query: apartmentId ? { apartmentId } : undefined }); },
    saveMaterial(aptId, id, b) { return request(id ? 'PUT' : 'POST', '/apartments/' + aptId + '/materials' + (id ? '/' + id : ''), { body: b }); },
    uploadMaterialPhoto(aptId, id, file) { const f = new FormData(); f.append('file', file); return request('POST', '/apartments/' + aptId + '/materials/' + id + '/photo', { form: f, file }); },
    deleteMaterial(aptId, id) { return request('DELETE', '/apartments/' + aptId + '/materials/' + id); },
    readReceipt(dealId, file) { const f = new FormData(); f.append('file', file); return request('POST', '/deals/' + dealId + '/payments/read-receipt', { form: f, file }); },

    /* Opens a PDF in a tab or downloads Excel: real API -> file from the server; demo -> in-page preview */
    async openDoc(path, query, title) {
      if (S.isDemo()) { const r = await request('GET', path, { query }); S.bus.emit('demoDoc', r.demoDoc || { title: title || 'Документ', lines: [] }); return; } // TODO: i18n
      // The tab is opened right away: a window.open after an await is blocked as a pop-up.
      const isPdf = /\.pdf$/i.test(path); const tab = isPdf ? window.open('', '_blank') : null;
      try {
        const res = await request('GET', path, { query, raw: true });
        const blob = await res.blob(); const url = URL.createObjectURL(blob);
        if (tab) tab.location.href = url;
        else {
          const cd = res.headers.get('Content-Disposition') || ''; const m = /filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i.exec(cd);
          const a = document.createElement('a'); a.href = url; a.download = m ? decodeURIComponent(m[1] || m[2]) : (title || 'file') + (/\.xlsx$/i.test(path) ? '.xlsx' : '');
          document.body.appendChild(a); a.click(); a.remove();
        }
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (e) { if (tab) tab.close(); throw e; }
    },
    async openSigned(id, title) {
      if (S.isDemo()) { const r = await api.docLink(id); S.bus.emit('demoDoc', r.demoDoc || { title: title || 'Документ', lines: [] }); return; } // TODO: i18n
      const tab = window.open('', '_blank');
      try { const r = await api.docLink(id); const href = fileHref(r.url || r.link || r.downloadUrl); if (tab) tab.location.href = href; else location.href = href; } catch (e) { if (tab) tab.close(); throw e; }
    },
  });
  S.fileSrc = (u) => (S.isDemo() ? u : fileHref(u));
  S.hubUrl = () => origin() + '/hubs/chat';
  S.accessToken = () => (auth && auth.accessToken) || '';

  /* Live apartment statuses (XONAI_MAN PR 1): the catalog hub /hubs/catalog sends «apartmentStatusChanged» for every booking,
     release, sale and apartment change — the tour, the catalog and the CRM chessboard repaint without a reload.
     The SignalR client (cdnjs, allowed by the CSP) is loaded only when a page asks to watch; no hub (old API, network) —
     the page keeps the data it has. The event has no personal data and no price of a sold apartment. */
  S.live = (function () {
    const LIB = 'https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/8.0.7/signalr.min.js';
    const watched = new Set(), handlers = new Set();
    let conn = null, starting = null;
    function lib() {
      if (window.signalR) return Promise.resolve(window.signalR);
      return new Promise((ok, no) => { const el = document.createElement('script'); el.src = LIB; el.async = true; el.onload = () => (window.signalR ? ok(window.signalR) : no(new Error('signalR'))); el.onerror = no; document.head.append(el); });
    }
    const norm = (e) => ({ apartmentId: e.apartmentId, buildingId: e.buildingId, block: e.blockCode || null, floor: num(e.floorNumber), number: num(e.number),
      status: normStatus(e.status), price: e.price == null ? null : num(e.price), currency: e.currency || null, closed: !!e.closed, code: e.code || null });
    function send() { return conn && watched.size ? conn.invoke('Watch', [...watched]).catch(() => { /* not allowed or gone */ }) : Promise.resolve(); }
    // The hub is a bonus, never in the page's way: the client script is fetched only after the page has loaded.
    const loaded = () => (document.readyState === 'complete' ? Promise.resolve() : new Promise((ok) => window.addEventListener('load', ok, { once: true })));
    function start() {
      if (starting) return starting;
      starting = loaded().then(lib).then(async (sr) => {
        const opts = auth && auth.accessToken ? { accessTokenFactory: () => S.accessToken() } : {};
        conn = new sr.HubConnectionBuilder().withUrl(origin() + '/hubs/catalog', opts).withAutomaticReconnect().configureLogging(sr.LogLevel.None).build();
        conn.on('apartmentStatusChanged', (e) => { const ev = norm(e || {}); handlers.forEach((fn) => { try { fn(ev); } catch (x) { /* one page part must not stop the others */ } }); });
        conn.onreconnected(() => { send(); });
        await conn.start();
        await send();
        return conn;
      }).catch(() => { starting = null; conn = null; return null; });
      return starting;
    }
    return {
      // buildingIds — the buildings on the screen; fn(event) on every change. Returns «stop watching» for the page's teardown.
      watch(buildingIds, fn) {
        if (S.isDemo && S.isDemo()) return () => {};
        let added = false;
        (buildingIds || []).filter(Boolean).forEach((id) => { if (!watched.has(String(id))) { watched.add(String(id)); added = true; } });
        handlers.add(fn);
        if (conn && added) send(); else start();
        return () => { handlers.delete(fn); };
      },
      // e2e and the demo: deliver an event as if the hub sent it.
      emit(e) { const ev = norm(e || {}); handlers.forEach((fn) => fn(ev)); },
    };
  })();

  // Wake the API as soon as any page opens: on the free Render plan it sleeps after 15 idle minutes, and waking takes
  // 30–50 s. One quiet request at load starts that while the visitor is still looking at the page.
  try {
    if (!(S.isDemo && S.isDemo()) && origin()) {
      fetch(origin() + '/health/live', { cache: 'no-store', credentials: 'omit' })
        .then((r) => { if (r && r.ok) { awake = true; wakeHide(); } })   // the API answered — it is not asleep
        .catch(() => {});
    }
  } catch (e) { /* no fetch — nothing to wake */ }
})();
