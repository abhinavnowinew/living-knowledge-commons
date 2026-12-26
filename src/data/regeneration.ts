export type FarmOpStatus = 'planned' | 'ongoing' | 'done' | 'verified';

export interface FarmOp {
  id: string;
  date: string;
  plot: string;
  activity: string;
  method: string;
  evidence: string;
  status: FarmOpStatus;
  measuredBy: string;
}

export interface SoilIndicator {
  id: string;
  label: string;
  what: string;
  healthy: string;
  degraded: string;
  unit: string;
  method: string;
}

export interface AbcdPhase {
  key: 'A' | 'B' | 'C' | 'D';
  name: string;
  objective: string;
  interventions: string[];
}

export interface RegenMetric {
  id: string;
  label: string;
  what: string;
  track: string;
}

export interface Principle {
  id: string;
  label: string;
  body: string;
  source: string;
}

/* ---------------------------------------------------------------- */
/* MRV farm operations log — ixo.world style                        */
/* ---------------------------------------------------------------- */

export const FARM_OPS: FarmOp[] = [
  {
    id: 'op-01',
    date: '2026-12-08',
    plot: 'Zaderu — trial plot A',
    activity: 'Baseline soil sampling',
    method: '150 cm profile pit; samples at 30 cm and 60 cm',
    evidence: 'Photo + field sheet',
    status: 'done',
    measuredBy: 'Model Village Ambassador',
  },
  {
    id: 'op-02',
    date: '2026-12-10',
    plot: 'Zaderu — trial plot A',
    activity: 'Bulk density & porosity',
    method: 'Core sampler vs parent mineral density',
    evidence: 'Lab result',
    status: 'done',
    measuredBy: 'Field facilitator',
  },
  {
    id: 'op-03',
    date: '2026-12-12',
    plot: 'Zaderu — trial plot A',
    activity: 'Infiltration test',
    method: 'Single-ring infiltrometer; time to soak',
    evidence: 'Stopwatch log',
    status: 'done',
    measuredBy: 'Field facilitator',
  },
  {
    id: 'op-04',
    date: '2026-12-15',
    plot: 'Thungamadugula — demo plot',
    activity: 'Multi-species cover crop sowing',
    method: 'Millet + pulse + vegetable mix; no bare fallow',
    evidence: 'Seed lot record',
    status: 'ongoing',
    measuredBy: 'Farmer cooperator',
  },
  {
    id: 'op-05',
    date: '2026-12-18',
    plot: 'Kothapalem — demo plot',
    activity: 'Jeevamrutham application',
    method: 'Fermented cow dung, urine, jaggery, flour, soil',
    evidence: 'Batch log',
    status: 'ongoing',
    measuredBy: 'Model Village Ambassador',
  },
  {
    id: 'op-06',
    date: '2027-01-05',
    plot: 'Chinnayapalem — slope plot',
    activity: 'Contour swale & leaky weir',
    method: 'Slow, spread, sink earthwork on 0.5–2% slope',
    evidence: 'GPS trace + photo',
    status: 'planned',
    measuredBy: 'Village institution',
  },
  {
    id: 'op-07',
    date: '2027-01-12',
    plot: 'Zaderu — trial plot A',
    activity: 'Organic mulch armor',
    method: 'Crimped cover crop on soil surface',
    evidence: 'Photo',
    status: 'planned',
    measuredBy: 'Farmer cooperator',
  },
  {
    id: 'op-08',
    date: '2027-02-01',
    plot: 'All four villages',
    activity: 'Pilot review & handover',
    method: 'Gram sabha walkthrough; compare baseline vs now',
    evidence: 'Meeting minutes',
    status: 'planned',
    measuredBy: 'Programme team',
  },
];

/* ---------------------------------------------------------------- */
/* Soil health indicators — Walter Jehne soil carbon sponge         */
/* ---------------------------------------------------------------- */

export const SOIL_INDICATORS: SoilIndicator[] = [
  {
    id: 'bulk-density',
    label: 'Bulk density & porosity',
    what: 'Soil compaction against parent mineral density',
    healthy: 'Near 1.0 g/cc — open, spongy soil',
    degraded: '2.6–3.5 g/cc — compacted mineral soil',
    unit: 'g/cc',
    method: 'Core sampler; 150 cm profile pit',
  },
  {
    id: 'soc',
    label: 'Soil organic carbon (SOC)',
    what: 'Baseline carbon percentage',
    healthy: 'Toward 3% SOC',
    degraded: 'Around 0.3% SOC',
    unit: '%',
    method: 'Lab analysis of 30 cm and 60 cm samples',
  },
  {
    id: 'water-holding',
    label: 'Water-holding capacity',
    what: 'Every 1 g of soil carbon stores ~8 g of water',
    healthy: 'Holds rain; releases gradually',
    degraded: 'Sheets off as erosive runoff',
    unit: 'g water per g carbon',
    method: 'Infiltration test + moisture tension sensor',
  },
  {
    id: 'infiltration',
    label: 'Infiltration vs runoff',
    what: 'How fast rainfall enters the soil',
    healthy: 'Slow, spread, sink into subsoil',
    degraded: 'Rapid sheet runoff and erosion',
    unit: 'mm / hour',
    method: 'Single-ring infiltrometer',
  },
  {
    id: 'bare-soil',
    label: 'Bare soil exposure',
    what: 'Percent of ground bare versus green cover',
    healthy: 'Continuous green cover year-round',
    degraded: 'Bare, crusted surface',
    unit: '%',
    method: 'Field observation + photo point',
  },
  {
    id: 'surface-temp',
    label: 'Surface temperature',
    what: 'Soil surface heat under midday sun',
    healthy: 'Near 20 °C — hydrated, vegetated',
    degraded: 'Up to 70 °C — bare, dry soil',
    unit: '°C',
    method: 'Infrared thermometer',
  },
  {
    id: 'fungal-bacterial',
    label: 'Fungal-to-bacterial ratio',
    what: 'Structural mycorrhizal fungi vs oxidizing bacteria',
    healthy: 'Fungal-dominant; glomalin glues aggregates',
    degraded: 'Bacteria-dominant; tillage and biocides burn carbon',
    unit: 'ratio',
    method: 'Field assay; microscope where available',
  },
];

/* ---------------------------------------------------------------- */
/* ABCD intervention framework                                      */
/* ---------------------------------------------------------------- */

export const ABCD_PHASES: AbcdPhase[] = [
  {
    key: 'A',
    name: 'Assimilate — Photosynthesis',
    objective: 'Maximize the volume and longevity of green across the plot year-round',
    interventions: [
      'Multi-species perennial cover crops',
      'Agroforestry and shelterwoods',
      'Eliminate bare fallow periods',
    ],
  },
  {
    key: 'B',
    name: 'Bio-sequester — Fungal conversion',
    objective: 'Convert transient plant sugars into stable humates and glomalin via soil fungi',
    interventions: [
      'Fungal-dominant compost or extract inoculants',
      'Foster mycorrhizal networks',
      'Glue mineral particles into aggregates',
    ],
  },
  {
    key: 'C',
    name: 'Curtail oxidation',
    objective: 'Stop microbial burning and volatilization of fixed carbon back to CO₂',
    interventions: [
      'Eliminate tillage',
      'Stop burning crop residues and rangelands',
      'Phase out synthetic fertilizers and biocides',
    ],
  },
  {
    key: 'D',
    name: 'Disturb strategically — Grazing / pruning',
    objective: 'Pulse biomass to stimulate root exudates and nutrient cycling without over-extracting',
    interventions: [
      'High-density, short-duration rotational grazing',
      'Strategic mowing or mulching',
      'Trample biomass onto surface as armor',
    ],
  },
];

/* ---------------------------------------------------------------- */
/* Hydrological & microclimate interventions                        */
/* ---------------------------------------------------------------- */

export const HYDRO_INTERVENTIONS = [
  { label: 'Slow, spread, sink water', detail: 'Contour swales, leaky weirs, keyline ripping on compacted slopes' },
  { label: 'Surface armoring', detail: 'Heavy organic mulch or crimped cover crops; cuts evaporation and surface heat' },
  { label: 'Perennial canopy & biotic pumps', detail: 'Trees and shelterbelts; transpiration, cloud condensation, moist air inland' },
];

/* ---------------------------------------------------------------- */
/* Monitoring & resilience metrics                                  */
/* ---------------------------------------------------------------- */

export const REGEN_METRICS: RegenMetric[] = [
  {
    id: 'longevity-green',
    label: 'Longevity of green',
    what: 'Extra weeks or months plants stay green and transpiring after rainfall stops',
    track: 'Photo points + farmer observation log',
  },
  {
    id: 'thermal-buffer',
    label: 'Thermal & microclimate buffering',
    what: 'Drop in ambient air and soil surface temperature during peak heatwaves',
    track: 'Infrared thermometer readings',
  },
  {
    id: 'input-independence',
    label: 'Input independence & nutrient density',
    what: 'Reduction in synthetic fertilizer, irrigation, and pest interventions; rise in crop brix',
    track: 'Input purchase records + brix refractometer',
  },
];

/* ---------------------------------------------------------------- */
/* Regen10 framework principles                                     */
/* ---------------------------------------------------------------- */

export const REGEN10_PRINCIPLES: Principle[] = [
  {
    id: 'outcomes',
    label: 'Focus on outcomes',
    body: 'Regenerative outcomes for people, nature and climate — measured over time, not just practices adopted.',
    source: 'Regen10 Framework',
  },
  {
    id: 'holistic',
    label: 'Whole-landscape view',
    body: 'Farms, forests, water and communities are one system; plans must work across boundaries and scales.',
    source: 'Regen10 Framework',
  },
  {
    id: 'inclusive',
    label: 'Inclusive by design',
    body: 'Farmers, Indigenous peoples and local institutions shape what is measured and how it is verified.',
    source: 'Regen10 Framework',
  },
  {
    id: 'evidence',
    label: 'Evidence-based',
    body: 'Claims are backed by data that stays in the hands of the people who produced it.',
    source: 'Regen10 Framework',
  },
];

/* ---------------------------------------------------------------- */
/* CBA principles for regenerative landscapes                       */
/* ---------------------------------------------------------------- */

export const CBA_PRINCIPLES: Principle[] = [
  {
    id: 'nature-positive',
    label: 'Nature-positive production',
    body: 'Produce food and fibre while rebuilding biodiversity, soil and water.',
    source: 'Circular Bioeconomy Alliance',
  },
  {
    id: 'circular',
    label: 'Circular flows',
    body: 'Keep nutrients and organic matter cycling locally instead of leaking off the farm.',
    source: 'Circular Bioeconomy Alliance',
  },
  {
    id: 'local-knowledge',
    label: 'Local knowledge first',
    body: 'Build on traditional practices and the knowledge people already hold about their land.',
    source: 'Circular Bioeconomy Alliance',
  },
  {
    id: 'resilience',
    label: 'Climate resilience',
    body: 'Design landscapes that withstand drought, heat and erratic rain.',
    source: 'Circular Bioeconomy Alliance',
  },
];
