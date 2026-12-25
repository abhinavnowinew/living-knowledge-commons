import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';

const OUT = '/private/var/folders/xw/r27qdv993x1g33pg5vf6x02m0000gn/T/opencode/lkc-qa';
await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const errors = [];
const failed = [];

async function makePage(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`${viewport.width}: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`${viewport.width}: PAGEERROR ${e.message}`));
  page.on('requestfailed', (r) => {
    const u = r.url();
    if (!u.includes('tile.openstreetmap') && !u.includes('opentopomap') && !u.includes('arcgisonline')) {
      failed.push(`${r.failure()?.errorText} ${u}`);
    }
  });
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(2800);
  return { ctx, page };
}

const shots = [];
async function shot(page, name, locator) {
  const path = `${OUT}/${name}.png`;
  if (locator) {
    const el = page.locator(locator).first();
    await el.scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await el.screenshot({ path });
  } else {
    await page.screenshot({ path });
  }
  shots.push(path);
}

/* ---------- Desktop 1440 ---------- */
{
  const { ctx, page } = await makePage({ width: 1440, height: 900 });
  await shot(page, 'd-hero');

  await page.locator('#atlas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  await shot(page, 'd-atlas', '#atlas');

  await page.locator('#walkthrough').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2400);
  await shot(page, 'd-walkthrough', '#walkthrough');

  await page.locator('#landscape').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await shot(page, 'd-landscape', '#landscape');

  await page.locator('#ledger').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await shot(page, 'd-ledger', '#ledger');

  console.log('desktop overflow', await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, total: document.querySelector('.summary-total')?.textContent })));

  await ctx.close();
}

/* ---------- Mobile 390 ---------- */
{
  const { ctx, page } = await makePage({ width: 390, height: 844 });
  await shot(page, 'm-hero');
  await page.locator('#atlas').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  await shot(page, 'm-atlas', '#atlas');
  await page.locator('#walkthrough').scrollIntoViewIfNeeded();
  await page.waitForTimeout(2200);
  await shot(page, 'm-walkthrough', '#walkthrough');
  await page.locator('#ledger').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);
  await shot(page, 'm-ledger', '#ledger');
  console.log('mobile overflow', await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth })));
  await ctx.close();
}

console.log(JSON.stringify({ shots, errors: [...new Set(errors)], failed: [...new Set(failed)] }, null, 2));
await browser.close();
