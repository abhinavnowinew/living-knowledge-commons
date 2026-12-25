import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = '/private/var/folders/xw/r27qdv993x1g33pg5vf6x02m0000gn/T/opencode/lkc-biochar-qa';
await fs.mkdir(OUT, { recursive: true });
const URL = process.env.QA_URL || 'http://localhost:3000';
const PHOTO = path.resolve('public/inat/chinnayapalem-0.jpg');

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
page.on('dialog', (d) => d.accept());

const results = [];
const ok = (name, detail = '') => {
  results.push({ name, pass: true, detail });
  console.log(`PASS ${name}${detail ? ' — ' + detail : ''}`);
};
const fail = (name, detail = '') => {
  results.push({ name, pass: false, detail });
  console.log(`FAIL ${name}${detail ? ' — ' + detail : ''}`);
};
const check = (cond, name, detail = '') => (cond ? ok(name, detail) : fail(name, detail));
const wait = (ms) => page.waitForTimeout(ms);
const text = async (sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();

await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await wait(1200);
await page.evaluate(() => window.localStorage.removeItem('lkc-dmrv-observations-v1'));
await page.reload({ waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await wait(1000);

/* 1. static checks */
const body0 = (await page.locator('body').innerText()).toLowerCase();
check(!body0.includes('carcinogen'), 'no carcinogenesis / carcinog text anywhere');
check((await page.locator('.summary-total').innerText()).replace(/\s+/g, '') === '₹7,99,100', 'costing calculator default total is ₹7,99,100', await text('.summary-total'));
const ledgerText = await page.locator('#ledger').innerText();
check(!ledgerText.includes('Fabrication') && !ledgerText.toLowerCase().includes('power bank'), 'fabrication and power-bank cost lines are absent from the budget builder');
check((await page.locator('#biochar').count()) === 1, 'biochar section exists');
check((await page.locator('.bc-invest').count()) === 0, 'budget-by-package table removed');

/* 2. nav link */
await page.locator('.site-nav a[href="#biochar"]').click();
await wait(1500);
const bioTop = await page.evaluate(() => document.getElementById('biochar').getBoundingClientRect().top);
check(bioTop > -120 && bioTop < 260, 'nav jumps to biochar section', `top=${Math.round(bioTop)}`);

/* 3. WP explorer tabs */
const expectedWp = [
  ['wp1', 'Mapping & Discovery', 3],
  ['wp2', 'Experimentation Framework', 4],
  ['wp3', 'Motivation & Incentives', 3],
  ['wp4', 'Knowledge Commons', 4],
  ['wp5', 'Interfaces & Access', 3],
  ['wp6', 'Governance & Decisions', 3],
  ['wp7', 'Field Pilot & Handover', 4],
];
const wpSummary = [];
for (const [id] of expectedWp) {
  await page.locator(`#wp-tab-${id}`).click();
  await wait(350);
  const title = await text('.bc-wp-title h4');
  const cost = (await text('.bc-wp-cost strong')).replace(/\s+/g, '');
  const pieces = await page.locator('.bc-wp-panel .bc-piece').count();
  const steps = await page.locator('.bc-wp-panel .bc-journey li').count();
  const actors = await page.locator('.bc-wp-panel .bc-actor-chips span').count();
  const role = await text('.bc-wp-dmrv > p');
  const pathSteps = await page.locator('.bc-wp-pathway li').count();
  wpSummary.push({ id, title, cost, pieces, steps, actors, pathSteps, role: role.slice(0, 40) });
  const sane = cost.startsWith('₹') && !cost.includes('NaN') && pieces > 0 && steps === 5 && actors > 0 && pathSteps > 0 && role.length > 20;
  check(sane, `WP explorer ${id} renders breakdown + journey`, `${title} · ${cost} · ${pieces} pieces · ${steps} steps`);
}
// per-WP piece totals equal panel cost
for (const [id] of expectedWp) {
  await page.locator(`#wp-tab-${id}`).click();
  await wait(120);
  const cost = Number((await text('.bc-wp-cost strong')).replace(/[^\d]/g, ''));
  const pieceAmounts = (await page.locator('.bc-wp-panel .bc-piece-amount b').allInnerTexts()).map((s) => Number(s.replace(/[^\d]/g, '')));
  const sum = pieceAmounts.reduce((a, b) => a + b, 0);
  check(cost === sum, `WP ${id} piece build-ups sum to panel total`, `${sum} vs ${cost}`);
}
// keyboard arrow navigation
await page.locator('#wp-tab-wp1').focus();
await page.keyboard.press('ArrowRight');
await wait(200);
check((await page.locator('#wp-tab-wp2').getAttribute('aria-selected')) === 'true', 'WP tabs support arrow-key navigation');

/* 4. module chip jumps to WP explorer */
await page.locator('.bc-wp-chip', { hasText: 'WP4' }).first().click();
await wait(900);
check((await page.locator('#wp-tab-wp4').getAttribute('aria-selected')) === 'true', 'module WP chip selects that WP tab');

/* 5. module CTA preselects composer */
await page.locator('.bc-module-card').first().locator('.bc-module-cta').click();
await wait(1100);
check((await page.locator('#obs-wp').inputValue()) === 'wp2', 'module CTA preselects WP2');
check((await page.locator('#obs-record').inputValue()) === 'Experiment', 'module CTA preselects Experiment record type');
const focusedId = await page.evaluate(() => document.activeElement?.id);
check(focusedId === 'obs-note', 'composer focuses the note field', `active=${focusedId}`);

/* 6. add first observation (public, with photo, named) */
await page.locator('#obs-village').selectOption('kothapalem');
await page.locator('#obs-name').fill('Lakshmi Rao');
await page.locator('#obs-role').fill('Farmer');
await page.locator('.bc-capital-chip', { hasText: 'Natural' }).click();
await page.locator('.bc-capital-chip', { hasText: 'Social' }).click();
await page.locator('.bc-pintype-chip', { hasText: 'Trial' }).click();
await page.locator('#obs-outcome').fill('Char weighed 12 kg; the treated half stayed moist longer than the check row.');
await page.locator('#obs-verified').fill('Peer steward field check');
await page.locator('#obs-photo').setInputFiles(PHOTO);
await wait(900);
check((await page.locator('.bc-photo-preview img').count()) === 1, 'attached photo gets compressed preview');
const previewLen = await page.locator('.bc-photo-preview img').getAttribute('src').then((s) => s?.length ?? 0);
check(previewLen > 2000 && previewLen < 300000, 'photo preview is a compressed data URL', `length=${previewLen}`);
await page.locator('#obs-note').fill('Paddy husk piles behind the threshing floor at Kothapalem are burnt in the open; a supervised biochar trial could use this feedstock before the monsoon.');
await page.locator('.obs-submit').click();
await wait(500);
check((await page.locator('.obs-success').count()) === 1, 'public observation accepted with success message');
check((await page.locator('.obs-card').count()) === 1, 'observation appears in list');
let stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('lkc-dmrv-observations-v1') || '[]'));
check(stored.length === 1 && stored[0].villageId === 'kothapalem' && stored[0].photo?.startsWith('data:image/jpeg'), 'observation persisted to localStorage with photo');
check(stored[0].capitalStocks?.join(',') === 'Natural,Social', 'capital stocks saved', stored[0].capitalStocks?.join(','));
check(stored[0].pinType === 'trial', 'pin type saved on the observation', stored[0].pinType);
check(/Char weighed 12 kg/.test(stored[0].outcome ?? ''), 'how-it-went outcome saved', stored[0].outcome);
check(stored[0].verifiedBy === 'Peer steward field check', 'verified-by saved', stored[0].verifiedBy);
check((await page.locator('.user-obs-pin').count()) === 1, 'one community pin appears on atlas');
await wait(600);
check((await page.locator('.legend-community-label').innerText()).replace(/\s+/g, ' ').includes('1'), 'atlas legend community count = 1', await text('.legend-community-label'));
await page.screenshot({ path: `${OUT}/i-01-after-add.png` });

/* 7. show on atlas */
await page.locator('.obs-success .btn').click();
await wait(2600);
check((await page.locator('.obs-popup .obs-pop-note').count()) === 1, 'show on atlas opens marker popup');
const popText = await text('.obs-popup');
check(popText.includes('Kothapalem') && popText.includes('Lakshmi Rao'), 'popup shows village and contributor', popText.slice(0, 80));
check(popText.toUpperCase().includes('WP2') && popText.toUpperCase().includes('EXPERIMENT'), 'popup shows WP and record type', popText.slice(0, 60));
check(popText.includes('Natural, Social'), 'popup shows capital stocks');
check(/how it went/i.test(popText) && popText.includes('Char weighed 12 kg'), 'popup shows how it went');
check(/finance unlocked/i.test(popText), 'popup shows finance unlocked for the pin type');
check((await page.locator('.obs-popup img').count()) === 1, 'popup shows attached photo');
await page.screenshot({ path: `${OUT}/i-02-popup.png` });

/* 8. persistence after reload */
await page.reload({ waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
await wait(1300);
check((await page.locator('.obs-card').count()) === 1, 'observation persists after reload');
check((await page.locator('.user-obs-pin').count()) === 1, 'community pin persists after reload');
check((await page.locator('.bc-obs-head h4').innerText()).includes('1 record'), 'list header shows 1 record');
await page.locator('.user-obs-pin').click({ force: true });
await wait(500);
check((await page.locator('.obs-popup .obs-pop-note').count()) === 1, 'clicking community pin opens popup');

/* 9. add private observation via module CTA */
await page.locator('.bc-module-card').nth(4).locator('.bc-module-cta').click();
await wait(1000);
check((await page.locator('#obs-wp').inputValue()) === 'wp6', 'governance module CTA preselects WP6');
await page.locator('#obs-note').fill('Consent question: should the elder’s audio note about biochar be shared outside the village?');
await page.locator('.bc-consent-option', { hasText: 'Do not map' }).click();
await page.locator('.obs-submit').click();
await wait(600);
check((await page.locator('.obs-success').innerText()).includes('Do not map'), 'private observation confirms it is kept off atlas');
check((await page.locator('.obs-card').count()) === 2, 'private observation appears in list');
check((await page.locator('.user-obs-pin').count()) === 1, 'private observation is NOT pinned on atlas');
check((await page.locator('.obs-card.consent-private').count()) === 1, 'private card marked consent-private');
check((await page.locator('.obs-success .btn').count()) === 0, 'no Show on atlas button for private record');

/* 10. add community-only observation via WP journey CTA */
await page.locator('#wp-tab-wp4').click();
await wait(250);
await page.locator('.bc-journey-cta .btn').click();
await wait(1100);
check((await page.locator('#obs-wp').inputValue()) === 'wp4', 'journey CTA preselects WP4');
check((await page.locator('#obs-record').inputValue()) === 'Evidence', 'journey CTA preselects Evidence record type');
const wp4 = await text('.bc-journey-cta span');
check(wp4.includes('preselected'), 'journey CTA helper text present');
await page.locator('#obs-note').fill('Elder’s oral note on biochar and termite mounds near the Chinnayapalem tank; community-only until the review circle agrees.');
await page.locator('#obs-village').selectOption('chinnayapalem');
await page.locator('.bc-consent-option', { hasText: 'Community-only' }).click();
await page.locator('.obs-submit').click();
await wait(600);
check((await page.locator('.obs-card').count()) === 3, 'three observations in list');
check((await page.locator('.user-obs-pin').count()) === 2, 'two pins on atlas (public + community)');
check((await page.locator('.user-obs-pin.consent-community').count()) === 1, 'community-only pin uses distinct style');
stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('lkc-dmrv-observations-v1') || '[]'));
check(stored.length === 3, 'three records in localStorage');

/* 11. filters */
await page.locator('.bc-obs-filters select').nth(0).selectOption('chinnayapalem');
await wait(200);
check((await page.locator('.obs-card').count()) === 1, 'village filter narrows list to Chinnayapalem');
await page.locator('.bc-obs-filters select').nth(1).selectOption('wp2');
await wait(200);
check((await page.locator('.obs-card').count()) === 0 && (await page.locator('.bc-obs-empty.is-compact').count()) === 1, 'combined filters show empty-match state');
await page.locator('.bc-obs-empty .bc-clear-btn').click();
await wait(200);
check((await page.locator('.obs-card').count()) === 3, 'clear filters restores all three records');

/* 12. exports */
const [dlCsv] = await Promise.all([page.waitForEvent('download'), page.locator('.bc-obs-export button').nth(0).click()]);
const csvPath = `${OUT}/observations.csv`;
await dlCsv.saveAs(csvPath);
const csv = await fs.readFile(csvPath, 'utf8');
check(dlCsv.suggestedFilename() === 'living-knowledge-commons-observations.csv', 'CSV export filename', dlCsv.suggestedFilename());
check(csv.split('\n').length === 4, 'CSV has header + 3 rows', `lines=${csv.split('\n').length}`);
check(csv.includes('Paddy husk piles') && csv.includes('Kothapalem') && csv.includes('Do not map'), 'CSV contains observations and consent');
const [dlJson] = await Promise.all([page.waitForEvent('download'), page.locator('.bc-obs-export button').nth(1).click()]);
const jsonPath = `${OUT}/observations.json`;
await dlJson.saveAs(jsonPath);
const json = JSON.parse(await fs.readFile(jsonPath, 'utf8'));
check(json.observations.length === 3 && json.observations.some((o) => o.photo?.startsWith('data:image/')), 'JSON backup contains records + photo');
check(dlJson.suggestedFilename() === 'living-knowledge-commons-observations.json', 'JSON export filename');

/* 13. delete (one private record) */
const beforeDelete = await page.locator('.obs-card').count();
await page.locator('.obs-card.consent-private .obs-delete').click();
await wait(400);
check((await page.locator('.obs-card').count()) === beforeDelete - 1, 'delete removes observation from list');
stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('lkc-dmrv-observations-v1') || '[]'));
check(stored.length === 2 && !stored.some((o) => o.consent === 'private'), 'delete updates localStorage');

/* 13b. record a short video of evidence with the device camera */
await page.locator('.bc-module-card').first().locator('.bc-module-cta').click();
await wait(1000);
await page.locator('.bc-media-tab', { hasText: 'Video evidence' }).click();
await wait(300);
await page.locator('.obs-record-start').click();
await wait(1500);
check((await page.locator('.bc-video-live').count()) === 1, 'device camera preview opens for recording');
await page.locator('.obs-record-stop').click();
await wait(2000);
check((await page.locator('.bc-video-kept video').count()) === 1, 'recorded clip is kept for the pin');
await page.locator('#obs-note').fill('Twenty-second kiln burn clip: flames, smoke behaviour and quench, filmed at the trial plot edge.');
await page.locator('#obs-outcome').fill('Burn ran clean for 3 hours; char quenched and weighed the same evening.');
await page.locator('.obs-submit').click();
await wait(700);
check((await page.locator('.obs-card-video').count()) === 1, 'video evidence appears on the observation card');
stored = await page.evaluate(() => JSON.parse(window.localStorage.getItem('lkc-dmrv-observations-v1') || '[]'));
check(
  stored.some((o) => o.video?.startsWith('data:video/')),
  'recorded video saved in this browser as data URL',
  stored.find((o) => o.video)?.video?.slice(0, 30),
);
await page.locator('.obs-success .btn').click();
await wait(2600);
check((await page.locator('.obs-popup video').count()) === 1, 'atlas popup plays the recorded video evidence');

/* 14. atlas "Add yours" seeds village */
await page.locator('.site-nav a[href="#atlas"]').click();
await wait(1500);
const activeName = await text('.village-detail h3');
await page.locator('.village-contrib-btn').click();
await wait(1400);
const seededVillage = await page.locator('#obs-village').inputValue();
const seededName = await page.locator('#obs-village option:checked').innerText();
check(seededName.includes(activeName.split(' ')[0]), 'atlas “Add yours” preselects the active village', `${activeName} → ${seededName}`);
const composerTop = await page.evaluate(() => document.getElementById('add-observation').getBoundingClientRect().top);
check(composerTop > 0 && composerTop < 400, 'atlas “Add yours” scrolls to composer', `top=${Math.round(composerTop)}`);

/* 15. module CTA seed from atlas legend add */
await page.locator('.site-nav a[href="#atlas"]').click();
await wait(1200);
const legendActiveName = await text('.village-detail h3');
await page.locator('.legend-community button').click();
await wait(1300);
const legendComposerTop = await page.evaluate(() => document.getElementById('add-observation').getBoundingClientRect().top);
check((await page.locator('#obs-wp').count()) === 1 && legendComposerTop >= 0 && legendComposerTop < 400, 'legend Add opens composer', `top=${Math.round(legendComposerTop)}`);
check((await page.locator('#obs-village option:checked').innerText()).includes(legendActiveName.split(' ')[0]), 'legend Add preselects active village', `${legendActiveName} → ${await page.locator('#obs-village option:checked').innerText()}`);
await page.screenshot({ path: `${OUT}/i-03-after-reload-flows.png` });

/* 16. ledger still unchanged after all flows */
check((await text('.summary-total')).replace(/\s+/g, '') === '₹7,99,100', 'costing calculator default total still ₹7,99,100 at end');
await page.locator('.site-nav a[href="#ledger"]').click();
await wait(1400);
check((await text('.summary-total')).replace(/\s+/g, '') === '₹7,99,100', 'costing calculator default total intact on view');
const finalBody = await page.locator('body').innerText();
check(!/carcinogen/i.test(finalBody), 'still no carcinogenesis text at end');

console.log('\nWP summary:', JSON.stringify(wpSummary, null, 1));
console.log('console errors:', errors.length, errors.slice(0, 5));
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
await fs.writeFile(`${OUT}/interactions-results.json`, JSON.stringify({ results, wpSummary, errors }, null, 2));
await browser.close();
process.exit(failed.length || errors.length ? 1 : 0);
