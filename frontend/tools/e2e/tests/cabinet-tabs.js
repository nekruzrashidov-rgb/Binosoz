// The buyer's cabinet tabs (audit 03.12, item 27): on a desktop every tab is in the bar; on a phone the bar holds the
// four main ones and the rest are in «Ещё» (a menu). Not a test file itself (no .spec).
async function openCabinetTab(page, name) {
  const tab = page.getByRole('tab', { name });
  if (await tab.isVisible().catch(() => false)) return tab.click();
  await page.locator('.cab-tab-more').click();
  await page.getByRole('menuitem', { name }).click();
}

module.exports = { openCabinetTab };
