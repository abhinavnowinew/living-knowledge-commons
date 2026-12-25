import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';

const OUT = '/private/var/folders/xw/r27qdv993x1g33pg5vf6x02m0000gn/T/opencode/lkc-qa2';
await fs.mkdir(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
});

async function prepare(viewport) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
  // scroll through to trigger reveal animations
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += Math.floor(viewport.height * 0.7)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  return { ctx, page };
}

async function view(page, name, selector, offset = 64) {
  await page.evaluate(
    ({ sel, off }) => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      const el = document.querySelector(sel);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - off;
      window.scrollTo(0, Math.max(0, y));
    },
    { sel: selector, off: offset },
  );
  await page.waitForTimeout(1300);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

/* Desktop */
{
  const { ctx, page } = await prepare({ width: 1440, height: 900 });
  await page.screenshot({ path: `${OUT}/d-01-hero.png` });
  await view(page, 'd-02-bridge', '.bridge');
  await view(page, 'd-03-atlas', '#atlas');
  await view(page, 'd-04-atlas-side', '.atlas-side', 96);
  await view(page, 'd-05-walk', '#walkthrough');
  await view(page, 'd-06-landscape', '#landscape');
  await view(page, 'd-07-land-mid', '.card-seasons', 140);
  await view(page, 'd-08-inat', '#field-notes');
  await view(page, 'd-09-inat-mid', '.inat-panel', 140);
  await view(page, 'd-10-ledger', '#ledger');
  await view(page, 'd-11-ledger-summary', '.ledger-summary', 90);
  await view(page, 'd-12-module', '#wp1', 84);
  await view(page, 'd-13-timeline', '.timeline-block', 80);
  await view(page, 'd-14-closing', '.closing');
  await ctx.close();
}

/* Tablet */
{
  const { ctx, page } = await prepare({ width: 834, height: 1000 });
  await page.screenshot({ path: `${OUT}/t-01-hero.png` });
  await view(page, 't-02-atlas', '#atlas');
  await view(page, 't-03-walk', '#walkthrough');
  await view(page, 't-04-ledger', '#ledger');
  await ctx.close();
}

/* Mobile */
{
  const { ctx, page } = await prepare({ width: 390, height: 844 });
  await page.screenshot({ path: `${OUT}/m-01-hero.png` });
  await view(page, 'm-02-bridge', '.bridge', 50);
  await view(page, 'm-03-atlas', '#atlas', 50);
  await view(page, 'm-04-atlas-side', '.atlas-side', 60);
  await view(page, 'm-05-walk', '#walkthrough', 50);
  await view(page, 'm-06-walk-story', '.story-card', 70);
  await view(page, 'm-07-landscape', '#landscape', 50);
  await view(page, 'm-08-inat', '#field-notes', 50);
  await view(page, 'm-09-inat-species', '.inat-species', 130);
  await view(page, 'm-10-ledger', '#ledger', 50);
  await view(page, 'm-11-module', '#wp1', 64);
  await view(page, 'm-12-timeline', '.timeline-block', 50);
  await view(page, 'm-13-closing', '.closing', 50);
  await ctx.close();
}

await browser.close();
console.log('done');
