import { chromium } from 'playwright-core';
import fs from 'node:fs/promises';

const URL = process.env.QA_URL || 'http://localhost:3000';
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text());
});
page.on('pageerror', (e) => errors.push('PAGEERROR ' + e.message));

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
const text = async (sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, ' ').trim();
const money = async (sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, '');
const wait = (ms) => page.waitForTimeout(ms);
const waitImages = async (locator, timeout = 9000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const ok = await locator.evaluateAll((els) => els.length > 0 && els.every((e) => e.complete && e.naturalWidth > 0));
    if (ok) return true;
    await wait(250);
  }
  return false;
};

await page.goto(URL, { waitUntil: 'networkidle', timeout: 60000 });
await wait(1800);

/* 1. map-first order + initial zoomed-in map */
const order = await page.evaluate(() => [...document.querySelectorAll('main > *')].map((e) => `${e.tagName}#${e.id || ''}`));
check(order[0] === 'SECTION#atlas' && order[1] === 'SECTION#ledger', 'site opens with atlas, then costing calculator', order.join(' → '));
check(order.includes('SECTION#walkthrough') && order.includes('SECTION#landscape') && order.includes('SECTION#biochar'), 'remaining sections follow');
const heroCount = await page.locator('.hero').count();
check(heroCount === 0, 'no hero block ahead of the map');
const mapInfo = await page.evaluate(() => {
  const m = document.querySelector('#atlas .leaflet-host');
  const r = m?.getBoundingClientRect();
  const pins = [...document.querySelectorAll('#atlas .leaflet-marker-icon')].map((p) => {
    const b = p.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
  });
  return {
    scrollY: window.scrollY,
    top: r ? r.top : null,
    bottom: r ? r.bottom : null,
    vh: window.innerHeight,
    pins,
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    origin: location.origin,
  };
});
check(mapInfo.scrollY === 0 && mapInfo.top >= 60 && mapInfo.top < 320, 'map sits in the first viewport on load', `top=${Math.round(mapInfo.top)}`);
const pinsInView = mapInfo.pins.filter((p) => p.x > 0 && p.x < 1440 && p.y > 0 && p.y <= mapInfo.vh).length;
check(pinsInView >= 3, 'initial zoomed-in view keeps village pins on screen', `${pinsInView} pins in view`);
check(mapInfo.overflowX <= 1, 'no horizontal overflow on desktop');
const lefts = mapInfo.pins.map((p) => p.x);
check(Math.max(...lefts) - Math.min(...lefts) > 400, 'initial map is zoomed in on the village landscape', `pin span=${Math.round(Math.max(...lefts) - Math.min(...lefts))}px`);

/* 2. atlas interactions */
await page.locator('.village-tab', { hasText: 'Thungamadugula' }).click();
await wait(2100);
check((await text('.village-detail h3')).includes('Thungamadugula'), 'village tab updates the detail panel', await text('.village-detail h3'));
check((await text('.village-inat strong')).length > 0, 'iNaturalist summary loads for selected village', await text('.village-inat strong'));
await page.locator('.map-basemap-switch button', { hasText: 'Terrain' }).click();
await wait(1200);
const terrainTiles = await page.locator('img[src*="opentopomap"]').count();
check(terrainTiles > 0, 'terrain basemap loads tiles', `${terrainTiles} tiles`);
const beforeCanvas = await page.locator('.leaflet-overlay-pane canvas').count();
await page.locator('.obs-toggle', { hasText: 'iNaturalist observations' }).click();
await wait(500);
const pressedOff = await page.locator('.obs-toggle', { hasText: 'iNaturalist observations' }).getAttribute('aria-pressed');
await page.locator('.obs-toggle', { hasText: 'iNaturalist observations' }).click();
await wait(500);
const pressed = await page.locator('.obs-toggle', { hasText: 'iNaturalist observations' }).getAttribute('aria-pressed');
check(beforeCanvas > 0 && pressedOff === 'false' && pressed === 'true', 'iNaturalist layer toggles off and on', `${beforeCanvas} canvas · ${pressedOff} → ${pressed}`);
await page.locator('.map-basemap-switch button', { hasText: 'Satellite' }).click();
await wait(600);

/* research studies + transition walkthrough on the map */
check((await page.locator('.study-pin').count()) === 4, 'four ecology and culture study pins on the map');
check((await page.locator('.stage-pin').count()) === 5, 'five transition stage pins on the map');
const stageChips = await page.locator('.ts-chip').allInnerTexts();
check(
  stageChips.length === 5 && /Ecology/.test(stageChips[0]) && /Regeneration/.test(stageChips[4]),
  'transition stepper runs ecology to regeneration',
  stageChips.join(' · '),
);
check(/Start with the forest/.test(await text('.transition-panel')), 'walkthrough opens on the ecology step');
check(
  (await page.locator('.transition-signals .signal.is-threat').count()) === 1 &&
    (await page.locator('.transition-signals .signal.is-opportunity').count()) === 1,
  'active step shows threat and opportunity',
);
check((await page.locator('.research-signals .signal-col li').count()) >= 8, 'threats and opportunities from the research are listed');
await page.locator('.ts-chip').nth(2).click();
await wait(1600);
check(/Test on marked plots/.test(await text('.transition-panel')), 'stepper changes to the farming step');
check((await text('.stage-pin.is-active')) === '03', 'farming stage pin is highlighted');
await page.locator('.legend-studies button').click();
await wait(1600);
await page.locator('.study-pin').first().click();
await wait(600);
const studyPopCount = await page.locator('.study-pop').count();
const studyPopText = studyPopCount ? await text('.study-pop') : '';
check(
  studyPopCount === 1 && /threat/i.test(studyPopText) && /opportunity/i.test(studyPopText),
  'study pin opens a research popup with threat and opportunity',
  `${studyPopCount} popup · ${studyPopText.slice(0, 80)}`,
);
await page.locator('.leaflet-popup-close-button').first().click().catch(() => {});
await wait(400);

/* villager example-event pins + pin library */
check((await page.locator('.example-pin').count()) === 8, 'eight villager example-event pins on the map');
check((await page.locator('.pin-type-card').count()) === 8, 'pin library lists eight pin types');
check(/from a pin to a payout/i.test(await text('.finance-flow')), 'finance flow from pin to payout is shown');
await page.locator('.pin-type-card').nth(0).click();
await wait(2400);
const evText = (await page.locator('.ev-pop').count()) ? await text('.ev-pop') : '';
check(
  (await page.locator('.ev-pop').count()) === 1 &&
    /how it went/i.test(evText) &&
    /finance unlocked/i.test(evText) &&
    /biochar/i.test(evText),
  'pin library card opens the biochar event gallery popup',
  evText.slice(0, 120),
);
check(
  (await page.locator('.ev-gallery .ev-photo img').count()) >= 2 &&
    (await page.locator('.ev-gallery figcaption a').count()) >= 2,
  'event popup shows a credited photo gallery',
);
await page.locator('.leaflet-popup-close-button').first().click().catch(() => {});
await wait(400);
await page.locator('.example-toggle').click();
await wait(400);
check((await page.locator('.example-pin-wrap').count()) === 0, 'example pins toggle off');
await page.locator('.example-toggle').click();
await wait(400);
check((await page.locator('.example-pin').count()) === 8, 'example pins toggle back on');

/* social interactions + ambassador domains */
check((await page.locator('.social-chip').count()) === 8, 'eight social interaction types listed');
check((await page.locator('.social-flow-step').count()) === 7, 'interaction flow shows seven steps');
check((await page.locator('.domain-card').count()) === 8, 'eight ambassador domain cards');
await page.locator('.social-chip').nth(4).click();
await wait(300);
check(/entomology/i.test(await text('.social-detail')), 'soil-and-pest interaction names the entomology ambassador');
await page.locator('.social-show-btn').click();
await wait(2600);
check((await page.locator('.ev-pop').count()) === 1, 'social interaction opens its evidence pin on the map');
await page.locator('.leaflet-popup-close-button').first().click().catch(() => {});
await wait(400);

/* map camera button: record video, location auto-shown, save as pin */
await page.locator('.map-record-btn').click();
await wait(600);
check((await page.locator('.map-recorder').count()) === 1, 'map camera button opens the recorder');
for (let i = 0; i < 12; i++) {
  const loc = await text('.map-recorder-loc');
  if (!/Finding your location/.test(loc) && loc.length > 8) break;
  await wait(500);
}
const locText = await text('.map-recorder-loc');
check(/°|pin/.test(locText), 'recorder shows the automatic location', locText.slice(0, 90));
await page.locator('.map-record-start').click();
for (let i = 0; i < 12 && (await page.locator('.map-live-video').count()) === 0; i++) await wait(500);
check((await page.locator('.map-live-video').count()) === 1, 'map recorder opens the device camera');
await page.locator('.map-recorder .obs-record-stop').click();
await wait(2000);
check((await page.locator('.map-kept-video').count()) === 1, 'map recording is kept for the pin');
await page.locator('#map-rec-note').fill('Map camera clip of the trial plot edge.');
await page.locator('.map-recorder-actions .btn-primary').click();
await wait(2800);
check((await page.locator('.obs-popup video').count()) === 1, 'saved map video pin opens with playable video');
check(/° N/.test(await text('.obs-popup')), 'video pin popup shows its location');
await page.locator('.leaflet-popup-close-button').first().click().catch(() => {});
await wait(400);

/* language toggle: Telugu, Odia, back to English */
await page.locator('.lang-btn').nth(1).click();
await wait(800);
const teNav = (await page.locator('.site-nav a').first().innerText()).trim();
check(teNav === 'అట్లాస్', 'Telugu toggle translates the nav', teNav);
check((await text('.header-cta')).includes('ఖర్చుల'), 'Telugu toggle translates the header CTA', await text('.header-cta'));
await page.locator('.lang-btn').nth(2).click();
await wait(800);
const odNav = (await page.locator('.site-nav a').first().innerText()).trim();
check(odNav === 'ଆଟଲାସ', 'Odia toggle translates the nav', odNav);
await page.locator('.lang-btn').nth(0).click();
await wait(800);
check((await page.locator('.site-nav a').first().innerText()).trim() === 'Atlas', 'English toggle restores the nav');

/* 3. walkthrough */
await page.locator('.village-walk-btn').click();
await wait(1900);
check((await text('.walk-village-tab.is-active strong')).includes('Thungamadugula'), 'walk button opens the selected village walkthrough');
const scene1 = await text('.story-card h3');
await page.locator('.story-next').click();
await wait(2300);
const scene2 = await text('.story-card h3');
check(scene1 !== scene2, 'walkthrough advances to the next scene', `${scene1} → ${scene2}`);
await page.locator('.walk-play').click();
const playLabel = await text('.walk-play');
await wait(300);
await page.locator('.walk-play').click();
check(playLabel.toLowerCase().includes('pause'), 'walkthrough play control toggles', playLabel);

/* 4. landscape + iNaturalist field notes */
await page.locator('#landscape').scrollIntoViewIfNeeded();
await wait(700);
await page.locator('#field-notes').scrollIntoViewIfNeeded();
await page.locator('.inat-tab', { hasText: 'Kothapalem' }).click();
await wait(800);
await page.locator('.inat-block').scrollIntoViewIfNeeded();
const inatCards = await page.locator('.inat-block .species-card').count();
const inatImgsOk = await waitImages(page.locator('.inat-block img'));
const imgs = await page.locator('.inat-block img').evaluateAll((els) => els.map((e) => ({ src: e.getAttribute('src'), ok: e.complete && e.naturalWidth > 0 })));
check(inatCards > 0 && imgs.length > 0 && inatImgsOk && imgs.every((i) => i.ok), 'iNaturalist field notes show loaded species photos', `${inatCards} cards, ${imgs.length} images`);
await page.locator('.inat-tab', { hasText: 'Thungamadugula' }).click();
await wait(600);
check((await page.locator('.inat-block .species-card').count()) > 0, 'iNaturalist field notes switch village');

/* 5. costing calculator — ₹8 L default */
await page.locator('#ledger').scrollIntoViewIfNeeded();
await wait(900);
check(order.indexOf('SECTION#ledger') === 1, 'costing calculator is the second section');
check((await money('.summary-total')) === '₹7,99,100', 'default mix totals ₹7,99,100', await text('.summary-total'));
check((await text('.preset-badge')).toLowerCase() === '₹8 l default', 'default badge names the ₹8 L default', await text('.preset-badge'));
const defaultCount = await page.locator('.piece.is-on').count();
check(defaultCount === 8, 'default mix carries 8 deliverables', `count=${defaultCount}`);
const rangePills = await page.locator('.ledger-range-pills span').allTextContents();
check(
  rangePills.length === 3 && rangePills[0].includes('₹4 L') && /default/.test(rangePills[1]) && rangePills[2].includes('₹22.13 L'),
  'range pills show ₹4 L lean, ₹8 L default and ₹22.13 L full',
  rangePills.join(' · '),
);
check((await page.locator('.module-breakdown').count()) === 7, 'all seven modules show a costing breakdown');
check(
  (await page.locator('.module-breakdown .component-legend li').count()) > 0 && /TEU/.test(await text('.module-breakdown')),
  'module breakdown splits cost and TEU by component',
);
const allOn = await page.locator('.piece.is-on').evaluateAll((els) => els.map((e) => e.closest('.module-card')?.id));
check(new Set(allOn).size === 7, 'default mix spans all seven work packages', [...new Set(allOn)].join(', '));
const ledgerText = await page.locator('#ledger').innerText();
check(!/Fabrication|power bank/i.test(ledgerText), 'fabrication and power-bank cost lines removed');
check(!/carcinogen/i.test(await page.locator('body').innerText()), 'no carcinogenesis citation text');

/* 6. go below the default → varied leaner bundle */
await page.locator('.ballpark-chip', { hasText: '₹6 L' }).click();
await wait(1100);
const sixTotal = Number((await money('.summary-total')).replace(/[^\d]/g, ''));
const sixCount = await page.locator('.piece.is-on').count();
check(sixTotal <= 600000 && sixTotal > 400000, '₹6 L chip builds a mix within the lower range', `₹${sixTotal.toLocaleString('en-IN')}`);
check(sixCount < defaultCount, 'lower range gives a leaner mix', `${sixCount} vs ${defaultCount} deliverables`);
check((await text('.preset-badge')).toLowerCase() === '₹6 l range', 'badge tracks the lower range', await text('.preset-badge'));

/* slider below the quick chips (the floor) */
await page.locator('.ballpark-slider').evaluate((el) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
  setter.call(el, '400000');
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
});
await wait(1100);
const floorTotal = Number((await money('.summary-total')).replace(/[^\d]/g, ''));
const floorCount = await page.locator('.piece.is-on').count();
check(floorTotal <= 400000 && floorTotal >= 300000 && floorCount < sixCount, 'slider goes down to the ₹4 L floor with a leaner mix', `₹${floorTotal.toLocaleString('en-IN')} · ${floorCount} deliverables`);
check((await text('.ballpark-readout strong')).includes('4'), 'ballpark readout reflects the slider', await text('.ballpark-readout strong'));

/* full set, then back to default */
await page.locator('.ballpark-chip', { hasText: 'Full mix' }).click();
await wait(1100);
const fullTotal = Number((await money('.summary-total')).replace(/[^\d]/g, ''));
const fullCount = await page.locator('.piece.is-on').count();
check(fullTotal === 2213000 && fullCount === 31, 'Full mix shows all 31 deliverables at ₹22,13,000', `₹${fullTotal.toLocaleString('en-IN')} · ${fullCount} pieces`);
await page.locator('.ballpark-chip', { hasText: '₹8 L default' }).click();
await wait(1100);
check((await money('.summary-total')) === '₹7,99,100' && (await page.locator('.piece.is-on').count()) === 8, '₹8 L default chip restores the default bundle');

/* 7. manual toggle → custom; reset returns to ₹8 L */
await page.locator('#wp1 .piece-toggle').first().click();
await wait(1000);
const afterToggle = await money('.summary-total');
check(afterToggle !== '₹7,99,100' && (await text('.preset-badge')).toLowerCase() === 'custom mix', 'toggling a deliverable makes the mix custom', `${afterToggle} · ${await text('.preset-badge')}`);
check(afterToggle === '₹6,85,100', 'removing the atlas sprint deducts its full ₹1,14,000', afterToggle);
await page.locator('.reset-link').click();
await wait(1000);
check((await money('.summary-total')) === '₹7,99,100' && (await page.locator('.piece.is-on').count()) === 8, 'reset returns to the ₹8 L default');

/* 8. cost build-ups, comparisons, absence of removed lines in piece detail */
await page.locator('#wp1 .piece-basis summary').first().click();
await wait(350);
const basisLines = await page.locator('#wp1 .piece-basis').first().locator('li').count();
const basisFirst = await page.locator('#wp1 .piece-basis').first().locator('li').first().innerText();
check(basisLines > 0 && basisFirst.length > 3, 'cost build-up details open', `${basisLines} lines · ${basisFirst.replace(/\n/g, ' ').slice(0, 60)}`);
await page.locator('#wp1 .compare summary').click();
await wait(350);
const compareRows = await page.locator('#wp1 .compare tbody tr').count();
const compareChosen = await text('#wp1 .compare tr.is-chosen .alt-name');
check(compareRows >= 3 && compareChosen.length > 0, 'comparative scoring table opens', `${compareRows} options · chosen: ${compareChosen}`);
const w5Text = await page.locator('#wp5').innerText();
check(!/Fabrication|power bank/i.test(w5Text), 'WP5 cost details contain no removed lines');
const fieldkit = page.locator('#wp5 .piece', { hasText: 'Field-worker offline forms' }).first();
await fieldkit.locator('.piece-basis summary').click();
await wait(300);
const fieldkitAmount = Number((await fieldkit.locator('.piece-amount').innerText()).replace(/[^\d]/g, ''));
const qrPiece = page.locator('#wp5 .piece', { hasText: 'QR learning points' }).first();
const qrAmount = Number((await qrPiece.locator('.piece-amount').innerText()).replace(/[^\d]/g, ''));
const stations = page.locator('#wp5 .piece', { hasText: 'Demonstration learning stations' }).first();
const stationAmount = Number((await stations.locator('.piece-amount').innerText()).replace(/[^\d]/g, ''));
const stationBasis = await stations.locator('.piece-basis li').evaluateAll((els) => els.map((e) => (e.textContent || '').trim()));
check(fieldkitAmount === 54000 && qrAmount === 42000 && stationAmount === 15000, 'WP5 deliverables re-costed after removals', `field kit ${fieldkitAmount}, QR ${qrAmount}, stations ${stationAmount}`);
check(stationBasis.length === 1 && /Station design/i.test(stationBasis[0]), 'knowledge station is design-only', stationBasis.join(' | ').slice(0, 60));

/* 9. CSV download matches selected */
const [download] = await Promise.all([
  page.waitForEvent('download', { timeout: 10000 }),
  page.locator('.summary-download').click(),
]);
const dlPath = await download.path();
const csv = await fs.readFile(dlPath, 'utf8');
const csvRows = csv.trim().split('\n');
check(csvRows.length > 20 && !/Fabrication|power bank/i.test(csv), 'CSV brief downloads with costed lines', `${download.suggestedFilename()} · ${csvRows.length} lines`);
check(csvRows[0].includes('Component') && csvRows[0].includes('Technical engineering units (TEU)'), 'CSV includes component and TEU columns', csvRows[0].slice(0, 120));
check(/TOTAL PROGRAMME COST/.test(csvRows[csvRows.length - 1]), 'CSV bottom row is the total programme cost', csvRows[csvRows.length - 1].slice(0, 120));

/* 10. monthly module costing breakdown */
await page.locator('#month-plan').scrollIntoViewIfNeeded();
await wait(600);
check((await page.locator('#month-key').inputValue()) === '2026-12', 'monthly plan defaults to December 2026');
check((await page.locator('#month-tranche').inputValue()) === '200000', 'monthly work value defaults to ₹2,00,000');
const monthHeading = await text('.month-head-copy h3');
check(/December 2026/.test(monthHeading) && /2\.00 L/.test(monthHeading), 'monthly heading states December 2026 · ₹2 L', monthHeading);
const stats = async () => (await page.locator('.month-stats strong').allInnerTexts()).map((s) => s.replace(/\s+/g, ' ').trim());
const statValues = await stats();
check(statValues[0] === '₹2,00,000', 'monthly work value stat is ₹2,00,000', statValues.join(' | '));
check(statValues[1] === '06' && statValues[3] === '01 / 04', 'December shows 6 active modules and month 01/04', statValues.join(' | '));
check(/TEU/.test(statValues[2]), 'month shows technical engineering units', statValues[2]);
const calcText = (await page.locator('.month-calc li').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ')).join(' || ');
check(/sub-component/i.test(calcText) && /WP1/.test(calcText), 'calculation lists month, WPs and sub-component basis', calcText.slice(0, 200));
check((await page.locator('.month-day').count()) === 0, 'no calendar day grid remains');
check((await page.locator('.month-module-card').count()) === 6, 'December renders a card for each active module');
check((await page.locator('.month-module-card .component-legend li').first().count()) > 0, 'monthly module cards split by component');
check(/TEU/.test(await text('.month-module-card')), 'monthly module cards show TEU');

/* change month → January 2027 */
await page.locator('#month-key').fill('2027-01');
await wait(500);
check((await text('.month-head-copy h3')).includes('January 2027'), 'month picker changes to January 2027');
const janStatValues = await stats();
check(janStatValues[1] === '04' && janStatValues[3] === '02 / 04', 'January shows 4 active modules and month 02/04', janStatValues.join(' | '));

/* change work value for the month */
await page.locator('#month-tranche').fill('300000');
await wait(500);
const trancheStatValues = await stats();
check(trancheStatValues[0] === '₹3,00,000', 'changing monthly work value updates the month total', trancheStatValues.join(' | '));

/* step month controls + reset */
await page.locator('.month-step').last().click();
await wait(500);
check((await page.locator('#month-key').inputValue()) === '2027-02', 'next-month arrow steps to February 2027');
await page.locator('.month-reset').click();
await wait(500);
check((await page.locator('#month-key').inputValue()) === '2026-12' && (await page.locator('#month-tranche').inputValue()) === '200000', 'reset restores December 2026 and ₹2 L');

/* 11. timeline, nav, model village, ambassador documentation */
check((await page.locator('.timeline-item').count()) === 4, 'four-month timeline renders four months');
const timelineText = await text('.timeline');
check(/december 2026/i.test(timelineText) && /march 2027/i.test(timelineText) && !/six months/i.test(timelineText), 'timeline covers December 2026 to March 2027', timelineText.slice(0, 160));
const navLabels = await page.locator('.site-nav a').allInnerTexts();
check(
  navLabels.length === 7 && navLabels[0] === 'Atlas' && navLabels[1] === 'Budget' && navLabels[2] === 'Regen dashboard' && navLabels[3] === 'Walkthrough' && navLabels[4] === 'Landscape' && navLabels[5] === 'cbMRV proof' && navLabels[6] === 'Biochar dMRV',
  'nav has the seven section links',
  navLabels.join(' · '),
);
check((await page.locator('.model-village-card').count()) === 3, 'model village panel describes ecology, culture and regeneration');
check(/1 FTE|full-time/i.test(await text('.model-village')), 'model village names the 1 FTE ambassador');
const bodyText = await page.locator('body').innerText();
const forbidden = bodyText.match(/technical days?|six months|(^|\D)6 months|ceiling|recommended|budget builder|Journal of Carcinogenesis/gi) || [];
check(forbidden.length === 0, 'no stale wording or removed citations', forbidden.join(', ') || 'clean');
check(await page.evaluate(() => !!document.querySelector('#biochar #journeys')), 'cbMRV proof sits inside the biochar dMRV section');
check((await page.locator('.pj-card').count()) === 6, 'six cbMRV practice journeys render');
check((await page.locator('.pj-ambassador').count()) === 1, 'ambassador documentation band renders');

/* 12. regeneration dashboard — MRV farm ops + soil tests + principles */
check(await page.evaluate(() => !!document.getElementById('regen-dashboard')), 'regeneration dashboard section renders');
check((await page.locator('#regen-dashboard table tbody tr').count()) === 8, 'farm operations MRV log shows eight operations');
check((await page.locator('.indicator-card').count()) === 7, 'soil baseline shows seven diagnostic indicators');
check((await page.locator('.abcd-card').count()) === 4, 'ABCD intervention framework shows four phases');
check((await page.locator('.principle-card').count()) === 8, 'Regen10 and CBA principles show eight cards');
for (const card of await page.locator('.pj-card').all()) {
  await card.scrollIntoViewIfNeeded();
  await wait(150);
}
const journeyImgsOk = await waitImages(page.locator('.pj-photo img'));
const photos = await page.locator('.pj-photo img').evaluateAll((els) => els.map((e) => ({ ok: e.complete && e.naturalWidth > 0, src: e.getAttribute('src') })));
check(photos.length >= 6 && journeyImgsOk && photos.every((p) => p.ok), 'practice journey photos load', `${photos.length} photos`);
const credits = await page.locator('.pj-photo figcaption a').evaluateAll((els) => els.map((e) => ({ text: e.textContent || '', href: e.getAttribute('href') || '' })));
check(credits.length === photos.length && credits.every((c) => /CC BY-SA 4\.0/.test(c.text) && /^https?:/.test(c.href)), 'every photo is credited CC BY-SA 4.0 with a source link', `${credits.length} credits`);
check((await page.locator('.bc-invest').count()) === 0, 'budget-by-package section is removed');
await page.locator('.site-nav a[href="#atlas"]').click();
let scrolled = false;
for (let i = 0; i < 12; i++) {
  await wait(500);
  if ((await page.evaluate(() => window.scrollY)) < 200) { scrolled = true; break; }
}
check(scrolled, 'nav Atlas returns to top map');

console.log('\nconsole errors:', errors.length, errors.slice(0, 5));
const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
await fs.writeFile(
  '/private/var/folders/xw/r27qdv993x1g33pg5vf6x02m0000gn/T/opencode/lkc-interactions-results.json',
  JSON.stringify({ results, errors }, null, 2),
);
await browser.close();
process.exit(failed.length || errors.length ? 1 : 0);
