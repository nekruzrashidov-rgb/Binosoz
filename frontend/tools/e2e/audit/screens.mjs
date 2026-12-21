// What to walk through for every role. `path` — the address, `act` — a step after loading, `mode` — 'loading' (the API never
// answers) or 'down' (no connection), `en` — also in English. Dialogs are found by `npm run audit -- --discover`.
const js = (fn, arg) => (page) => page.evaluate(fn, arg);
const crm = (keys, en) => [...keys.map((k) => ({ name: k.replace('/', '-'), path: `/crm?s=${k}#${k}`, en: k === en })),
  { name: 'sostoyanie-zagruzka', path: '/crm', mode: 'loading', noAxe: true }, { name: 'sostoyanie-net-api', path: '/crm', mode: 'down' },
  { name: 'menyu', path: '/crm', only: 'mobile', act: js(() => document.querySelector('.mob-sidebar-toggle').click()), noDiscover: true },
  { name: 'kolokolchik', path: '/crm', act: js(() => document.querySelector('.bell-btn').click()), noDiscover: true }];
const cab = (keys, en) => [...keys.map((k) => ({ name: k, path: '/cabinet', en: k === en, act: js((x) => { document.getElementById('cab-tab-' + x).click(); }, k) })),
  { name: 'sostoyanie-zagruzka', path: '/cabinet', mode: 'loading', noAxe: true }, { name: 'sostoyanie-net-api', path: '/cabinet', mode: 'down' }];
const scrollAll = js(async () => { for (let y = 0; y < document.scrollingElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); });
const cardOpen = async (page) => { await page.evaluate(() => document.querySelector('.nr-unit.st-free, .nr-unit-card')?.click()); await page.waitForTimeout(900); };

export const ROLES = {
  guest: {
    screens: [
      { name: 'glavnaya', path: '/', act: scrollAll, en: true },
      { name: 'kvartiry', path: '/apartments', act: scrollAll },
      { name: 'kvartiry-kartochka', path: '/apartments', act: cardOpen },
      { name: 'kvartiry-bron', path: '/apartments', act: async (p) => { await cardOpen(p); await p.evaluate(() => document.querySelector('.nr-btn--primary.block')?.click()); await p.waitForTimeout(400); } },
      { name: 'kvartiry-bron-oshibka', path: '/apartments', act: async (p) => { await cardOpen(p); await p.evaluate(() => document.querySelector('.nr-btn--primary.block')?.click()); await p.waitForTimeout(400); await p.evaluate(() => document.querySelector('.modal button[type=submit]')?.click()); await p.waitForTimeout(300); } },
      { name: 'o-proekte', path: '/about', act: scrollAll },
      { name: 'galereya', path: '/gallery', act: scrollAll },
      { name: 'galereya-prosmotr', path: '/gallery', act: async (p) => { await p.evaluate(() => document.querySelector('.galpg-shot')?.click()); await p.waitForTimeout(900); } },
      { name: 'kontakty', path: '/contact' },
      { name: 'kontakty-karta', path: '/contact', act: js(() => document.querySelector('.nr-map button')?.click()) },
      { name: 'politika', path: '/privacy' },
      { name: 'tur', path: '/tour.html', noAxe: true, act: async (p) => { await p.waitForFunction(() => window.RT && window.RT.started, null, { timeout: 25000 }).catch(() => {}); await p.waitForTimeout(2500); } },
      { name: 'vhod-pokupatel', path: '/login', act: js(() => document.querySelectorAll('.login-tabs button')[0]?.click()) },
      { name: 'vhod-sotrudnik', path: '/login', act: js(() => document.querySelectorAll('.login-tabs button')[1]?.click()) },
      { name: 'registraciya', path: '/register' },
      { name: 'priglashenie', path: '/accept-invite' },
      { name: 'priglashenie-token', path: '/accept-invite#token=test' },
      { name: 'proverka-dokumenta', path: (s) => '/verify/' + s.verifyCode },
      { name: 'proverka-net-koda', path: '/verify/AAAA-BBBB' },
      { name: '404', path: '/net-takoy-stranicy' },
      { name: 'offline', path: '/offline.html' },
      { name: 'ai-pomoshchnik', path: '/', act: js(() => document.querySelector('.ai-fab')?.click()) },
      { name: 'menyu', path: '/', only: 'mobile', act: js(() => document.querySelector('.menu-btn').click()) },
      { name: 'sostoyanie-zagruzka-kvartiry', path: '/apartments', mode: 'loading', noAxe: true },
      { name: 'sostoyanie-net-api-glavnaya', path: '/', mode: 'down' }, { name: 'sostoyanie-net-api-kvartiry', path: '/apartments', mode: 'down' },
    ],
  },
  customer: { user: 'buyer', discover: true, screens: [...cab(['apt', 'pay', 'wallet', 'docs', 'mat', 'build', 'chat', 'review', 'settings'], 'pay'),
    { name: 'test-bank', path: '/payment/mock-card?id=audit&amount=12500&currency=TJS&returnUrl=/cabinet', noDiscover: true }, { name: 'ai-pomoshchnik', path: '/cabinet', act: js(() => document.querySelector('.ai-fab')?.click()), noDiscover: true }] },
  'customer-bez-sdelok': { user: 'newbuyer', screens: cab(['apt', 'pay', 'wallet', 'docs', 'mat', 'build', 'chat', 'settings'], 'apt') },
  manager: { user: 'manager', discover: true, screens: crm(['dashboard', 'pipeline', 'leads', 'deals', 'clients', 'clients/new', 'templates', 'reviews', 'chats', 'objects', 'plan'], 'deals').concat([
    { name: 'plan-bron', path: '/crm?s=plan#plan', noDiscover: true, act: js(() => { const a = document.querySelector('.fp-apt.free, .fp-apt.st-free, .fp-apt[class*=ree]') || document.querySelector('.fp-apt'); a.dispatchEvent(new MouseEvent('click', { bubbles: true })); }) },
    { name: 'ai-pomoshchnik', path: '/crm', noDiscover: true, act: js(() => document.querySelector('.ai-fab')?.click()) },
    { name: 'ustroystva', path: '/crm', noDiscover: true, act: js(() => { document.querySelector('.userchip').click(); document.querySelectorAll('.user-menu-item')[0].click(); }) }]) },
  accountant: { user: 'accountant', discover: true, screens: crm(['accOverview', 'deals', 'chats', 'payments', 'debts', 'cash', 'rate', 'wallets', 'materials'], 'payments') },
  content: { user: 'content', discover: true, screens: crm(['catalog', 'construction'], 'catalog') },
  objectadmin: { user: 'objectadmin', discover: true, screens: crm(['adminOverview', 'project', 'objects', 'workers', 'users', 'materials', 'payments', 'cash', 'wallets', 'catalog', 'construction'], 'adminOverview') },
  owner: { user: 'owner', discover: true, screens: crm(['ownOverview', 'ownMoney', 'ownSales', 'ownObjects', 'plan', 'users', 'audit', 'contracts', 'settings', 'reviews', 'workers'], 'ownOverview') },
  superadmin: { user: 'superadmin', discover: true, screens: [...['dashboard', 'orgs', 'users', 'reviews', 'tariffs', 'apps', 'activity', 'notify', 'psettings', 'security'].map((k) => ({ name: k, path: '/platform', en: k === 'orgs', act: js((x) => { document.querySelector('.side-list button[data-key="' + x + '"]').click(); }, k) })),
    { name: 'sostoyanie-zagruzka', path: '/platform', mode: 'loading', noAxe: true }, { name: 'sostoyanie-net-api', path: '/platform', mode: 'down' }] },
  'demo-manager': { user: 'demo', screens: crm(['dashboard', 'pipeline', 'leads', 'deals', 'clients', 'templates', 'reviews', 'chats', 'objects', 'plan'], 'dashboard') },
  // The second builder: a building and no sales — the empty states of the staff sections (full menu).
  'pustye-sostoyaniya': { user: 'empty', screens: crm(['ownOverview', 'ownMoney', 'ownSales', 'ownObjects', 'pipeline', 'leads', 'deals', 'clients', 'templates', 'reviews', 'chats', 'payments', 'debts', 'cash', 'rate', 'wallets', 'plan', 'catalog', 'construction', 'workers', 'users', 'audit', 'contracts', 'settings'], 'leads') },
};
