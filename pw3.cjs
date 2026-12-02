const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: 'dark' })).newPage();
  await p.goto('http://127.0.0.1:8789/projects/', { waitUntil: 'networkidle' });
  await p.locator('#rf-amplifier').screenshot({ path: 'rf-card.png' });
  await b.close();
})();
