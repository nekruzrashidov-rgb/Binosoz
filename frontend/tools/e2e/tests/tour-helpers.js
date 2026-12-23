// Shared by the 3D tests (not a spec): the rest of the public API answered as a real API with nothing to show would answer, the
// console's errors, the tour's ready state.
async function mockRest(page) {
  const json = (body) => (r) => r.fulfill({ status: 200, contentType: 'application/json', body });
  await page.route('**/health/live', json('{"status":"ok","version":"test"}'));
  await page.route('**/api/v1/public/*/ai/status', json('{"enabled":false}'));
  await page.route('**/api/v1/public/green-impact**', json('{}'));
  await page.route('**/api/v1/public/*/layouts', json('[]'));
  await page.route('**/api/v1/public/*/apartment-classes', json('[]'));
  await page.route('**/api/v1/public/*/company', json('{"name":"Rich Tower","about":null,"foundedYear":null,"stats":null,"projects":[]}'));
  // a building without an energy estimate: the real API answers 204 (GreenController.Utility)
  await page.route('**/api/v1/apartments/*/utility', (r) => r.fulfill({ status: 204, body: '' }));
  await page.route('**/api/v1/public/buildings/*/progress', json('{"stages":[],"percent":0}'));
}
function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('response', (r) => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  return errors;
}
const ready = (page) => page.waitForFunction(() => window.RT && window.RT.started && window.RT.state && !window.RT.data.pending, null, { timeout: 60_000 });
// The SignalR client from cdnjs replaced by a stub: the page's S.live connects to it, the test plays the server
// (window.__hub.h.apartmentStatusChanged(event)) — the same path as a real push from /hubs/catalog.
const HUB_STUB = `window.signalR = { LogLevel: { None: 6 }, HubConnectionBuilder: function () {
  const c = { h: {}, on(n, f) { this.h[n] = f; }, onreconnected() {}, start() { return Promise.resolve(); },
    invoke(m, ids) { window.__watched = ids; return Promise.resolve(); } };
  window.__hub = c;
  const b = { withUrl() { return b; }, withAutomaticReconnect() { return b; }, configureLogging() { return b; }, build() { return c; } };
  return b; } };`;
async function fakeHub(page) {
  await page.route('https://cdnjs.cloudflare.com/ajax/libs/microsoft-signalr/**', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: HUB_STUB }));
}
const push = (page, e) => page.evaluate((ev) => window.__hub.h.apartmentStatusChanged(ev), e);
module.exports = { mockRest, watchErrors, ready, fakeHub, push };
