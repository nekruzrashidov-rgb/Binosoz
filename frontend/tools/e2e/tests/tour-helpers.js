// Shared by the 3D tests (not a spec): the rest of the public API answered as a real API with nothing to show would answer, the
// console's errors, the tour's ready state.
async function mockRest(page) {
  const json = (body) => (r) => r.fulfill({ status: 200, contentType: 'application/json', body });
  await page.route('**/health/live', json('{"status":"ok","version":"test"}'));
  await page.route('**/api/v1/public/*/ai/status', json('{"enabled":false}'));
  await page.route('**/api/v1/public/green-impact**', json('{}'));
  await page.route('**/api/v1/public/*/layouts', json('[]'));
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
module.exports = { mockRest, watchErrors, ready };
