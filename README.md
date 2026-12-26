# Living Knowledge Commons — Model Village Design Atlas

An interactive, design-led model village proposal for four villages in the Eastern Ghats (**Thungamadugula**, **Kothapalem**, **Chinnayapalem**, and **Chaparatipalem · Zaderu**), built under **The Green Silk Road × Ancient Earth Futures**.

It brings together a satellite-backed bioregional atlas, participatory village walkthrough, local ecology (iNaturalist), cbMRV practice journeys, a biochar dMRV system, a regeneration dashboard, and a costed brief ledger that adapts to selected modules.

---

## Features

- **Atlas (`#atlas`):** Interactive Leaflet map of the four Eastern Ghats villages with local ecology layers and field imagery (`public/inat/`).
- **Interactive Budget Ledger (`#ledger`):** Costed work-package breakdown backed by `living-knowledge-commons-costed-brief.csv` (WP1–WP7, 57 line items).
- **Regeneration Dashboard (`#regen-dashboard`):** Landscape regeneration indicators with healthy vs. degraded comparison views.
- **Village Walkthrough (`#walkthrough`):** Step-by-step walkthrough of how the commons works on the ground.
- **Landscape (`#landscape`):** Ecological and social landscape context for the bioregion.
- **cbMRV Proof (`#journeys`):** Field practice journeys and evidence documentation (`public/cbmrv/`).
- **Biochar dMRV (`#biochar`):** Biochar record types, consent levels, and community-owned monitoring flows.
- **Multilingual UI:** Built-in language switching across **English (`EN`)**, **Telugu (`తెలుగు`)**, and **Odia (`ଓଡ଼ିଆ`)** (`src/lib/i18n.ts`).

---

## Tech Stack

- **Frontend:** React 19, TypeScript 7, Vite 8
- **Maps:** Leaflet 1.9
- **Icons:** Lucide React
- **QA & Data Scripts:** Node.js + Playwright Core (`scripts/`)

---

## Project Structure

```text
living-knowledge-commons/
├── index.html
├── living-knowledge-commons-costed-brief.csv   # WP1–WP7 costed brief (57 line items)
├── public/
│   ├── cbmrv/                                  # Field practice photography
│   └── inat/                                   # Village iNaturalist species imagery
├── scripts/                                    # Data fetch & Playwright QA scripts
└── src/
    ├── App.tsx
    ├── components/
    │   ├── Atlas.tsx
    │   ├── Biochar.tsx
    │   ├── Decor.tsx
    │   ├── Landscape.tsx
    │   ├── Ledger.tsx
    │   ├── MonthPlanner.tsx
    │   ├── PracticeJourneys.tsx
    │   ├── RegenerationDashboard.tsx
    │   └── Walkthrough.tsx
    ├── data/                                   # Site, biochar, events, iNat, regeneration data
    └── lib/                                    # i18n, map, hooks, observations helpers
```

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Data & QA Scripts

Scripts under `scripts/` handle iNaturalist data/photo fetching and Playwright interaction checks:

```bash
node scripts/fetch-inat.mjs
node scripts/fetch-inat-photos.mjs
node scripts/qa.mjs
node scripts/qa-biochar.mjs
```

---

## Contributing

1. Create a feature branch or coordinate changes against `main`.
2. Keep data schemas (`src/data/`) and `living-knowledge-commons-costed-brief.csv` in sync when updating budget figures or village records.
3. Run `npm run build` before pushing.

### Contributors

- **Abhinav Dey** (`@abhinavnowinew`)
- **Anirudh Venkatesan** (`@Pixel-Explorer`)
