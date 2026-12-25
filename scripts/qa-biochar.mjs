import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';

const OUT = '/private/var/folders/xw/r27qdv993x1g33pg5vf6x02m0000gn/T/opencode/lkc-biochar-qa';
await fs.mkdir(OUT, { recursive: true });
const URL = process.env.QA_URL || 'http://localhost:3000';

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

const consoleErrors = [];
const failedRequests = [];

async function prepare(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, acceptDownloads: true });
  const page = await ctx.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`${viewport.width}px: ${msg.text()}`);
  });
  page.on('pageerror', (err) => consoleErrors.push(`${viewport.width}px: ${err.message}`));
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} — ${req.failure()?.errorText}`));
  page.on('response', (res) => {
    if (res.status() >= 400) failedRequests.push(`${res.status()} ${res.url()}`);
  });
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
  return { ctx, page };
}

async function revealAll(page) {
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(70);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
}

async function shot(page, name, selector) {
  const loc = page.locator(selector).first();
  await loc.scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await page.addStyleTag({ content: '.site-header{visibility:hidden!important}' }).catch(() => {});
  await loc.screenshot({ path: `${OUT}/${name}.png` });
  // restore header for interactions
  await page.evaluate(() => {
    const h = document.querySelector('.site-header');
    if (h instanceof HTMLElement) h.style.setProperty('visibility', 'visible', 'important');
  });
}

async function overflowReport(page, label) {
  const res = await page.evaluate(() => {
    const vw = window.innerWidth;
    const docOverflow = document.documentElement.scrollWidth - vw;
    const bad = [];
    if (docOverflow > 1) {
      const all = document.querySelectorAll('#biochar *, #biochar');
      for (const el of all) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > vw + 1 || r.left < -1)) {
          const parent = el.parentElement;
          const pr = parent ? parent.getBoundingClientRect() : null;
          // ignore children clipped inside horizontal scrollers
          let clipped = false;
          let p = el.parentElement;
          while (p) {
            const cs = getComputedStyle(p);
            if (/(auto|scroll|hidden)/.test(cs.overflowX) && p.getBoundingClientRect().width <= vw + 1) {
              clipped = true;
              break;
            }
            p = p.parentElement;
          }
          if (!clipped && (!pr || pr.right > vw + 1 || pr.left < -1)) {
            bad.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ').slice(0, 3).join('.')} [${Math.round(r.left)}..${Math.round(r.right)}]`);
          }
        }
      }
    }
    return { vw, docOverflow, bad: bad.slice(0, 15) };
  });
  console.log(`overflow ${label}:`, JSON.stringify(res));
  return res;
}

/* ---------- Screenshots (desktop) ---------- */
{
  const { ctx, page } = await prepare({ width: 1440, height: 900 });
  await revealAll(page);
  await shot(page, 'd-01-biochar-head', '#biochar .section-head');
  await shot(page, 'd-02-shift', '.bc-shift');
  await shot(page, 'd-03-network', '.bc-network');
  await shot(page, 'd-04-modules', '.bc-module-grid');
  await shot(page, 'd-05-powers', '.bc-powers');
  await shot(page, 'd-06-two-col', '.bc-two-col');
  await shot(page, 'd-07-access', '.bc-access');
  await shot(page, 'd-08-data', '.bc-data');
  await shot(page, 'd-09-composer', '.bc-composer');
  await shot(page, 'd-10-wp-explorer', '#wp-explorer');
  await overflowReport(page, 'desktop-1440');
  await ctx.close();
}

/* ---------- Screenshots (tablet) ---------- */
{
  const { ctx, page } = await prepare({ width: 834, height: 1000 });
  await revealAll(page);
  await shot(page, 't-01-network', '.bc-network');
  await shot(page, 't-02-modules', '.bc-module-grid');
  await shot(page, 't-03-two-col', '.bc-two-col');
  await shot(page, 't-04-composer', '.bc-composer');
  await shot(page, 't-05-wp', '#wp-explorer');
  await overflowReport(page, 'tablet-834');
  await ctx.close();
}

/* ---------- Screenshots (mobile) ---------- */
{
  const { ctx, page } = await prepare({ width: 390, height: 844 });
  await revealAll(page);
  await shot(page, 'm-01-biochar-head', '#biochar .section-head');
  await shot(page, 'm-02-shift', '.bc-shift');
  await shot(page, 'm-03-network', '.bc-network');
  await shot(page, 'm-04-modules', '.bc-module-grid');
  await shot(page, 'm-05-powers', '.bc-powers');
  await shot(page, 'm-06-two-col', '.bc-two-col');
  await shot(page, 'm-07-access', '.bc-access');
  await shot(page, 'm-08-data', '.bc-data');
  await shot(page, 'm-09-composer', '.bc-composer');
  await shot(page, 'm-10-wp', '#wp-explorer');
  await overflowReport(page, 'mobile-390');
  await ctx.close();
}

console.log('consoleErrors:', consoleErrors.length, consoleErrors.slice(0, 10));
console.log('failedRequests:', failedRequests.length, failedRequests.slice(0, 10));
await browser.close();
