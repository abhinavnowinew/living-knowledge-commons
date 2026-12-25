export type Envelope = 'design' | 'village' | 'commons';
export type Tier = 'core' | 'recommended' | 'stretch';

export type CostComponent =
  | 'Co-design'
  | 'Components & build'
  | 'Field testing & training'
  | 'Documentation & handover'
  | 'Coordination & local time'
  | 'Grants & awards';

export const COMPONENT_ORDER: CostComponent[] = [
  'Co-design',
  'Components & build',
  'Field testing & training',
  'Documentation & handover',
  'Coordination & local time',
  'Grants & awards',
];

export const COMPONENT_META: Record<CostComponent, { short: string; color: string; description: string }> = {
  'Co-design': {
    short: 'Co-design',
    color: '#c56a3d',
    description: 'Participatory design, facilitation, mapping circles, dialogues and consent assemblies.',
  },
  'Components & build': {
    short: 'Components & build',
    color: '#3f7059',
    description: 'Starter kits, equipment, field materials and the digital build.',
  },
  'Field testing & training': {
    short: 'Testing & training',
    color: '#cf972f',
    description: 'Field testing, training, pilot cycles, exchanges and rework.',
  },
  'Documentation & handover': {
    short: 'Documentation',
    color: '#4f6f92',
    description: 'Design, drafting, translation, records, guides and handover products.',
  },
  'Coordination & local time': {
    short: 'Coordination',
    color: '#7c5c9e',
    description: 'Local ambassadors, stewards, participant time, travel and refreshments.',
  },
  'Grants & awards': {
    short: 'Grants & awards',
    color: '#b45672',
    description: 'Community innovation grants, stewardship awards and adaptation micro-grants.',
  },
};

export interface CostLine {
  label: string;
  qty: number;
  rate: number;
  note: string;
  component?: CostComponent;
}

export interface DesignPiece {
  id: string;
  name: string;
  description: string;
  envelope: Envelope;
  tier: Tier;
  lines: CostLine[];
}

export interface Alternative {
  name: string;
  scores: number[];
  note: string;
  chosen?: boolean;
}

export interface Module {
  id: string;
  number: number;
  title: string;
  short: string;
  purpose: string;
  pathway: string[];
  direction: string;
  alternatives: Alternative[];
  pieces: DesignPiece[];
}

export interface Village {
  id: string;
  number: number;
  name: string;
  altName?: string;
  telugu?: string;
  region: string;
  pincode: string;
  plusCode: string;
  fullPlusCode?: string;
  lat: number;
  lng: number;
  precision: 'plus' | 'indicative';
  precisionLabel: string;
  coordinateSource: string;
  census: string;
  note: string;
  inatKey: 'thungamadugula' | 'kothapalem' | 'chinnayapalem' | 'zaderu';
  labelPosition: 'top' | 'bottom';
}

export interface Scene {
  id: string;
  time: string;
  icon: string;
  title: string;
  body: string;
  design: string;
  tags: string[];
  module: string;
  zoom: number;
  offset: [number, number]; // metres east, metres north from village pin
}

export interface VillageScenes {
  villageId: string;
  scenes: Scene[];
}

export const ENVELOPES: Record<Envelope, { label: string; short: string; description: string; color: string }> = {
  design: {
    label: 'Design & validation',
    short: 'Design',
    description: 'Research, co-design, prototyping, field testing and rework — the cost of finding out what works.',
    color: '#c95f3b',
  },
  village: {
    label: 'Village implementation',
    short: 'Village',
    description: 'Field teams, local stewards, demonstration materials, pilots, incentives and village-level activities.',
    color: '#3f6f55',
  },
  commons: {
    label: 'Commons-wide infrastructure',
    short: 'Commons',
    description: 'Shared technology, repository, coordination, training, handover and replication across all four villages.',
    color: '#d99a2b',
  },
};

export const TIER_LABEL: Record<Tier, string> = {
  core: 'Core',
  recommended: 'Extended',
  stretch: 'Stretch',
};

export const villages: Village[] = [
  {
    id: 'thungamadugula',
    number: 1,
    name: 'Thungamadugula',
    telugu: 'తుంగమాడుగుల',
    region: 'Addateegala mandal · Andhra Pradesh',
    pincode: '533483',
    plusCode: 'G2M5+VC',
    fullPlusCode: '7M94G2M5+VC',
    lat: 17.5346875,
    lng: 82.0085625,
    precision: 'plus',
    precisionLabel: 'Plus code · ~14 m',
    coordinateSource: 'Decoded from the supplied plus code G2M5+VC (Open Location Code).',
    census: '872 residents · 248 households · 82% Scheduled Tribe (Census 2011)',
    note: 'A hill village in the Addateegala tract. The pin is the northern anchor of the cluster, set among fallow and podu plots at the forest edge.',
    inatKey: 'thungamadugula',
    labelPosition: 'top',
  },
  {
    id: 'kothapalem',
    number: 2,
    name: 'Kothapalem',
    altName: 'Kottampalem',
    telugu: 'కొత్తంపాలెం',
    region: 'Bheemudupakalu Gram Panchayat · Addateegala mandal',
    pincode: '533428',
    plusCode: 'No plus code supplied',
    lat: 17.4453,
    lng: 82.0832,
    precision: 'indicative',
    precisionLabel: 'Revenue-village centroid · field-verify',
    coordinateSource: 'Census-coded village location (Kottampalem, Census code 586851) via Maps of India. This is an indicative centroid, not a surveyed settlement point.',
    census: 'Kottampalem (Bheemudupakalu GP) · 219 residents · 64 households (Census 2011)',
    note: 'The pin marks the Census-coded revenue village of Kottampalem, south-east of Addateegala. It is the only pin without a supplied plus code, so treat it as indicative until the village sets a surveyed point.',
    inatKey: 'kothapalem',
    labelPosition: 'bottom',
  },
  {
    id: 'chinnayapalem',
    number: 3,
    name: 'Chinnayapalem',
    altName: 'Jaddangi',
    telugu: 'చిన్నయ్యపాలెం',
    region: 'Jaddangi Gram Panchayat · Rajavommangi mandal',
    pincode: '533436',
    plusCode: 'F5V3+Q9',
    fullPlusCode: '7M94F5V3+Q9',
    lat: 17.4944375,
    lng: 82.1534375,
    precision: 'plus',
    precisionLabel: 'Plus code · ~14 m',
    coordinateSource: 'Decoded from the supplied plus code F5V3+Q9. The pin lands on MPPS Chinnayapalem, the government primary school recorded at this plus code (UDISE 28140404302).',
    census: 'Hamlet of Jaddangi Gram Panchayat; Jaddangi recorded 3,573 residents (Census 2011)',
    note: 'A small hamlet in the Jaddangi panchayat, east of the other three pins. The primary school is the built landmark at this code; the village itself spreads along the forest edge.',
    inatKey: 'chinnayapalem',
    labelPosition: 'top',
  },
  {
    id: 'zaderu',
    number: 4,
    name: 'Chaparatipalem · Zaderu',
    altName: 'Zaderu',
    telugu: 'జాడేరు',
    region: 'Zaderu Gram Panchayat · Gangavaram mandal',
    pincode: '533428',
    plusCode: 'FXJF+PC4',
    fullPlusCode: '7M93FXJF+PC4',
    lat: 17.4817625,
    lng: 81.9735781,
    precision: 'plus',
    precisionLabel: 'Plus code · ~14 m',
    coordinateSource: 'Decoded from the supplied plus code FXJF+PC4 on SH 11 at Chaparatipalem. Neighbouring Zaderu village lies roughly 0.9 km west.',
    census: 'Zaderu · 501 residents · 162 households (Census 2011); Chaparatipalem · 179 residents',
    note: 'The western anchor, on SH 11 at Chaparatipalem in Zaderu panchayat. It is the most observation-rich pin on iNaturalist, with 222 research-grade records within 8 km.',
    inatKey: 'zaderu',
    labelPosition: 'bottom',
  },
];

export const modules: Module[] = [
  {
    id: 'wp1',
    number: 1,
    title: 'Gap Discovery & Mapping',
    short: 'Mapping',
    purpose: 'Find out what the village already knows, holds and lacks — before deciding what to design.',
    pathway: ['Walk the village', 'Layer what matters', 'Community verification', 'Keep the map alive'],
    direction:
      'A participatory atlas wins over an external GIS survey because it scores higher on usability, prototyping and ownership — and its cost is mostly field time, not software.',
    alternatives: [
      { name: 'Participatory village atlas', scores: [3, 5, 5, 4, 4, 5, 5], chosen: true, note: 'Local stewards walk, layer and verify; map stays editable.' },
      { name: 'External GIS survey', scores: [2, 3, 4, 5, 3, 2, 4], note: 'Precise, but expensive and hard to keep current.' },
      { name: 'Phone-only community mapping', scores: [5, 4, 5, 3, 3, 4, 5], note: 'Cheap and fast; weak on verification and offline use.' },
    ],
    pieces: [
      {
        id: 'm1-atlas',
        name: 'Participatory village atlas sprint',
        description: 'Two walking-and-mapping days in each village: field-edge transects, resource points, homestead interviews and a first hand-drawn layer.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Facilitation & walking audit', component: 'Co-design', qty: 8, rate: 7000, note: '4 villages × 2 days; two facilitators at ₹3,500/day' },
          { label: 'Local knowledge stewards', component: 'Coordination & local time', qty: 8, rate: 1500, note: '4 villages × 2 days' },
          { label: 'Community mapping circles', component: 'Co-design', qty: 120, rate: 300, note: '4 villages × 2 sessions × 15 people; refreshments and time' },
          { label: 'Field sheets & map printing', component: 'Components & build', qty: 4, rate: 2500, note: 'One field set per village' },
        ],
      },
      {
        id: 'm1-layers',
        name: 'Settlement, farm & forest resource layers',
        description: 'Turn the walks into usable layers: hamlet, plots, fallows, water, forest products and shared assets — checked against satellite and census data.',
        envelope: 'design',
        tier: 'recommended',
        lines: [
          { label: 'GIS & spatial design', component: 'Documentation & handover', qty: 8, rate: 4500, note: '8 days' },
          { label: 'Field verification & data cleanup', component: 'Field testing & training', qty: 6, rate: 2000, note: '6 days' },
          { label: 'Map data & large-format printing', component: 'Components & build', qty: 1, rate: 6000, note: 'Village map sheets' },
        ],
      },
      {
        id: 'm1-verify',
        name: 'Community verification & gap prioritisation',
        description: 'Each village corrects the draft map, marks places that must stay off public maps, and ranks the three gaps that matter most.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Verification & prioritisation circles', component: 'Co-design', qty: 4, rate: 11500, note: 'One day per village: two facilitators + 15 participants' },
          { label: 'Synthesis & gap briefs', component: 'Documentation & handover', qty: 4, rate: 2500, note: '4 days' },
          { label: 'Translation & printing', component: 'Documentation & handover', qty: 1, rate: 4000, note: 'Telugu summaries' },
        ],
      },
      {
        id: 'm1-baseline',
        name: 'Household & farm baseline (light sample)',
        description: 'A short, consent-first sample survey — around 20–25 households per village — to check who is missing from the map and what changes each season.',
        envelope: 'design',
        tier: 'stretch',
        lines: [
          { label: 'Enumerator time', component: 'Field testing & training', qty: 16, rate: 1000, note: '4 villages × 2 days × 2 enumerators' },
          { label: 'Survey design & analysis', component: 'Documentation & handover', qty: 4, rate: 2500, note: '4 days' },
          { label: 'Translation & data entry', component: 'Documentation & handover', qty: 4, rate: 1200, note: '4 days' },
          { label: 'Local travel & logistics', component: 'Coordination & local time', qty: 1, rate: 8000, note: 'Shared field travel' },
        ],
      },
    ],
  },
  {
    id: 'wp2',
    number: 2,
    title: 'Experimentation Framework',
    short: 'Field trials',
    purpose: 'Test regenerative practices as farmer-led experiments, not as packaged demonstrations.',
    pathway: ['Inventory local practice', 'Design the demonstration', 'Run the seasonal trial', 'Farmer review', 'Refine the practice'],
    direction:
      'Farmer-led biochar, Jeevamrutha and vermicompost trials score highest on ecological impact, ownership and replication. The budget follows the season, not a workshop calendar.',
    alternatives: [
      { name: 'Farmer-led biochar + Jeevamrutha trials', scores: [4, 4, 5, 3, 5, 5, 5], chosen: true, note: 'Low-cost inputs, visible results, strong local ownership.' },
      { name: 'Input-package demonstration', scores: [4, 4, 4, 4, 3, 2, 4], note: 'Easier to standardise; weaker on ownership and ecology.' },
      { name: 'Central research plot', scores: [2, 3, 3, 4, 4, 1, 3], note: 'More controlled, but distant from farmers’ fields.' },
    ],
    pieces: [
      {
        id: 'm2-inventory',
        name: 'Practice & input inventory with farmers',
        description: 'Document what is already being tried — Jeevamrutha, compost, mulching, seed selection, biochar — and which inputs are available locally.',
        envelope: 'design',
        tier: 'core',
        lines: [
          { label: 'Farmer dialogue facilitation', component: 'Co-design', qty: 4, rate: 3500, note: 'One day per village' },
          { label: 'Farmer time & refreshments', component: 'Coordination & local time', qty: 40, rate: 300, note: '10 farmers × 4 villages' },
          { label: 'Documentation & translation', component: 'Documentation & handover', qty: 4, rate: 1500, note: '4 days' },
          { label: 'Participatory materials', component: 'Components & build', qty: 1, rate: 4000, note: 'Cards, charts, input samples' },
        ],
      },
      {
        id: 'm2-demonstration',
        name: 'Biochar, Jeevamrutha & vermicompost demonstration set',
        description: 'Starter kits for a biochar kiln-drum, Drava and Ghana Jeevamrutham units, a vermicompost bed, a community seed bank and an NPM shop in each village, with co-design days and a small trial plot.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Biochar kiln-drum & quench kit', component: 'Components & build', qty: 4, rate: 1500, note: '1 starter kit per village' },
          { label: 'Drava Jeevamrutham tank set (2 × 500 L + solar aerator)', component: 'Components & build', qty: 4, rate: 3500, note: '1 unit per village' },
          { label: 'Ghana Jeevamrutham drum & inputs', component: 'Components & build', qty: 4, rate: 1500, note: '1 unit per village' },
          { label: 'Vermicompost bed starter (5 T capacity)', component: 'Components & build', qty: 4, rate: 2500, note: '1 bed per village, co-built' },
          { label: 'Community seed bank starter (indigenous varieties)', component: 'Components & build', qty: 4, rate: 1500, note: '1 seed bank shelf per village' },
          { label: 'NPM shop starter (botanical inputs)', component: 'Components & build', qty: 4, rate: 1500, note: '1 natural pest management shop per village' },
          { label: 'Co-design & training days', component: 'Co-design', qty: 8, rate: 3500, note: '4 villages × 2 days' },
          { label: 'Local stewards', component: 'Coordination & local time', qty: 24, rate: 1200, note: '4 villages × 6 days' },
          { label: 'Trial seed, millet, pulse & vegetable sets', component: 'Components & build', qty: 4, rate: 6000, note: '4 villages' },
        ],
      },
      {
        id: 'm2-observation',
        name: 'Seasonal observation & agroecology trial protocol',
        description: 'A one-page observation card per trial, farmer-recorded for 12 weeks, with an agronomic review at the end of the season.',
        envelope: 'design',
        tier: 'recommended',
        lines: [
          { label: 'Trial design & observation formats', component: 'Documentation & handover', qty: 5, rate: 3500, note: '5 days' },
          { label: 'Farmer observation stipends', component: 'Field testing & training', qty: 384, rate: 100, note: '4 villages × 8 farmers × 12 weeks' },
          { label: 'Agronomic review & synthesis', component: 'Documentation & handover', qty: 4, rate: 4000, note: '4 days' },
        ],
      },
      {
        id: 'm2-circularity',
        name: 'Seed & biomass circularity exchange',
        description: 'Seed and seedling exchanges, shared biomass-processing days, and one farmer-to-farmer field gathering.',
        envelope: 'village',
        tier: 'stretch',
        lines: [
          { label: 'Seed & seedling exchange', component: 'Components & build', qty: 4, rate: 5000, note: '4 villages' },
          { label: 'Shared biomass-processing days', component: 'Field testing & training', qty: 8, rate: 2500, note: '2 days per village' },
          { label: 'Farmer exchange gathering', component: 'Field testing & training', qty: 1, rate: 20000, note: 'Venue, travel, refreshments' },
        ],
      },
    ],
  },
  {
    id: 'wp3',
    number: 3,
    title: 'Motivation & Incentives',
    short: 'Incentives',
    purpose: 'Make stewardship visible and worthwhile — without turning knowledge into a transaction.',
    pathway: ['Listen on fairness', 'Co-design recognition', 'Pilot micro-grants', 'Review who is heard', 'Adapt the mechanism'],
    direction:
      'Recognition plus small innovation grants scores highest on ownership and ecological impact. Cash-for-participation was rejected: it is easy to administer but can crowd out intrinsic motivation.',
    alternatives: [
      { name: 'Recognition + community innovation grants', scores: [4, 4, 5, 3, 4, 5, 4], chosen: true, note: 'Combines visibility, small resources and local choice.' },
      { name: 'Cash-for-participation', scores: [4, 5, 5, 3, 2, 2, 3], note: 'Simple to run; weak on sustained ownership.' },
      { name: 'Volunteer-only stewardship', scores: [5, 3, 5, 4, 2, 2, 3], note: 'Low cost, high burn-out risk.' },
    ],
    pieces: [
      {
        id: 'm3-recognition',
        name: 'Stewardship recognition & farmer awards',
        description: 'Four village circles co-design what recognition looks like locally: public thanks, a named award, a seed gift, or a story recorded in the commons.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Co-design circles', component: 'Co-design', qty: 4, rate: 6500, note: 'One per village' },
          { label: 'Stewardship awards', component: 'Grants & awards', qty: 12, rate: 2500, note: '3 per village; amount set by the village' },
          { label: 'Documentation & language review', component: 'Documentation & handover', qty: 3, rate: 2000, note: '3 days' },
        ],
      },
      {
        id: 'm3-grants',
        name: 'Community innovation micro-grants',
        description: 'Twelve small grants of ₹7,500 for farmer- or steward-initiated ideas — a seed bank shelf, a shared tool, a trial plot, a learning walk.',
        envelope: 'village',
        tier: 'recommended',
        lines: [
          { label: 'Community innovation grants', component: 'Grants & awards', qty: 12, rate: 7500, note: '3 grants per village' },
          { label: 'Application & mentoring support', component: 'Field testing & training', qty: 8, rate: 2500, note: '8 days' },
          { label: 'Review & learning notes', component: 'Documentation & handover', qty: 4, rate: 2000, note: '4 days' },
        ],
      },
      {
        id: 'm3-fairness',
        name: 'Incentive tracking & fairness review',
        description: 'A light register of who receives what, and four review circles that ask who is still unheard — women, landless households, elders, youth.',
        envelope: 'commons',
        tier: 'recommended',
        lines: [
          { label: 'Fairness tracking design', component: 'Documentation & handover', qty: 4, rate: 2500, note: '4 days' },
          { label: 'Fairness review circles', component: 'Co-design', qty: 4, rate: 6500, note: 'One per village' },
          { label: 'Simple incentive ledger setup', component: 'Components & build', qty: 3, rate: 3000, note: '3 days' },
        ],
      },
      {
        id: 'm3-exchange',
        name: 'Cross-village stewardship exchange',
        description: 'One shared bus, twenty-five stewards and farmers, and a day of comparing what worked across the four villages.',
        envelope: 'village',
        tier: 'stretch',
        lines: [
          { label: 'Exchange travel & refreshments', component: 'Coordination & local time', qty: 1, rate: 20500, note: '25 people × ₹500 + shared bus ₹8,000' },
          { label: 'Facilitation & documentation', component: 'Co-design', qty: 2, rate: 2500, note: '2 days' },
        ],
      },
    ],
  },
  {
    id: 'wp4',
    number: 4,
    title: 'Knowledge System',
    short: 'Repository',
    purpose: 'Hold knowledge without extracting it: local names, permissions and ownership come before metadata.',
    pathway: ['Weave what matters', 'Agree ownership', 'Describe it locally', 'Test retrieval', 'Hand over stewardship'],
    direction:
      'A village-controlled repository with paid local stewards beats an open cloud drive or a partner-held archive on ownership and robustness. It costs more in design, permissions and stewardship — and that is the point.',
    alternatives: [
      { name: 'Village-controlled repository + stewards', scores: [3, 4, 4, 4, 4, 5, 4], chosen: true, note: 'Higher design cost; strongest ownership and governance.' },
      { name: 'Open cloud drive', scores: [5, 4, 5, 4, 2, 1, 4], note: 'Quick to start; consent and attribution are fragile.' },
      { name: 'Partner-held central archive', scores: [4, 4, 3, 5, 4, 2, 4], note: 'Robust, but the community must ask for access.' },
    ],
    pieces: [
      {
        id: 'm4-templates',
        name: 'Knowledge inventory & consent-ready templates',
        description: 'A simple metadata schema, Telugu-first field templates and eight knowledge dialogues to identify what is worth recording — and what is not.',
        envelope: 'design',
        tier: 'core',
        lines: [
          { label: 'Information architecture & metadata', component: 'Documentation & handover', qty: 6, rate: 4000, note: '6 days' },
          { label: 'Community knowledge dialogues', component: 'Co-design', qty: 8, rate: 6200, note: '4 villages × 2 days; facilitator + 8 elders/stewards' },
          { label: 'Translation & Telugu glossaries', component: 'Documentation & handover', qty: 5, rate: 1500, note: '5 days' },
          { label: 'Field notebooks & forms', component: 'Components & build', qty: 4, rate: 1500, note: 'One set per village' },
        ],
      },
      {
        id: 'm4-repository',
        name: 'Village-controlled repository (pilot)',
        description: 'A first repository of 120 records — audio, photo, text, oral knowledge — with consent flags, access groups, attribution and local administrator accounts.',
        envelope: 'commons',
        tier: 'recommended',
        lines: [
          { label: 'Repository configuration', component: 'Components & build', qty: 8, rate: 5000, note: '8 days' },
          { label: 'First 120 records: ingestion & metadata', component: 'Documentation & handover', qty: 6, rate: 2000, note: '6 days' },
          { label: 'Hosting, backups & domains', component: 'Components & build', qty: 4, rate: 3000, note: '4 months' },
          { label: 'Consent flags & access groups', component: 'Components & build', qty: 3, rate: 5000, note: '3 days' },
        ],
      },
      {
        id: 'm4-stewards',
        name: 'Knowledge steward kit & retrieval trials',
        description: 'Two stewards per village get a field kit, two days of onboarding and a retrieval test: can a villager find, understand and reuse what was recorded?',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Steward field kits', component: 'Components & build', qty: 8, rate: 2000, note: '2 stewards × 4 villages' },
          { label: 'Steward onboarding', component: 'Field testing & training', qty: 8, rate: 2300, note: '2 days; trainers + steward time' },
          { label: 'Retrieval trials', component: 'Field testing & training', qty: 4, rate: 9200, note: 'One day per village: two facilitators + 8 participants' },
          { label: 'Revision sprint', component: 'Field testing & training', qty: 4, rate: 3000, note: '4 days' },
        ],
      },
      {
        id: 'm4-oral',
        name: 'Oral knowledge & seasonal calendar recordings',
        description: 'Record eight sessions with elders and practitioners on seasonal indicators, seed stories and craft knowledge, with community review before anything is shared.',
        envelope: 'commons',
        tier: 'stretch',
        lines: [
          { label: 'Recording & transcription', component: 'Documentation & handover', qty: 8, rate: 2000, note: '8 days' },
          { label: 'Audio kit hire', component: 'Components & build', qty: 4, rate: 1500, note: '4 months' },
          { label: 'Community review circles', component: 'Co-design', qty: 4, rate: 3000, note: 'One per village' },
        ],
      },
    ],
  },
  {
    id: 'wp5',
    number: 5,
    title: 'Physical & Digital Interfaces',
    short: 'Interfaces',
    purpose: 'Make the commons visible and usable at the speed of a field walk — on walls, on phones and in the panchayat room.',
    pathway: ['Start with user journeys', 'Prototype light', 'Test where it will stand', 'Connect the pieces', 'Hand over the keys'],
    direction:
      'A modular atlas plus low-tech field kit beats a custom all-in-one app. Paper-only scored well on affordability, but failed on real-time mapping, partner evidence and replication.',
    alternatives: [
      { name: 'Modular atlas + low-tech field kit', scores: [4, 5, 4, 4, 4, 5, 5], chosen: true, note: 'Works offline; each piece can be replaced separately.' },
      { name: 'Custom all-in-one mobile app', scores: [1, 4, 2, 3, 3, 3, 2], note: 'High build cost and maintenance risk.' },
      { name: 'Paper-only knowledge kit', scores: [5, 4, 5, 4, 3, 5, 4], note: 'Durable and cheap; weak on live maps and shared evidence.' },
    ],
    pieces: [
      {
        id: 'm5-twin',
        name: 'Village digital twin (web atlas)',
        description: 'A public, consent-aware atlas of the four villages with resource layers, observation points, steward notes and offline-friendly viewing.',
        envelope: 'commons',
        tier: 'core',
        lines: [
          { label: 'Interface design', component: 'Components & build', qty: 6, rate: 5000, note: '6 days' },
          { label: 'Development', component: 'Components & build', qty: 10, rate: 5000, note: '10 days' },
          { label: 'GIS layer integration', component: 'Components & build', qty: 4, rate: 4500, note: '4 days' },
          { label: 'Usability testing', component: 'Field testing & training', qty: 2, rate: 3500, note: '2 days' },
        ],
      },
      {
        id: 'm5-dashboard',
        name: 'Partner & financing dashboard',
        description: 'A separate view for funders and partners: what was designed, what was tested, what changed, and where the money went — without exposing community data.',
        envelope: 'commons',
        tier: 'recommended',
        lines: [
          { label: 'Dashboard interface design', component: 'Components & build', qty: 3, rate: 5000, note: '3 days' },
          { label: 'Development', component: 'Components & build', qty: 6, rate: 5000, note: '6 days' },
          { label: 'Evidence mapping & testing', component: 'Field testing & training', qty: 3, rate: 3500, note: '3 days' },
        ],
      },
      {
        id: 'm5-qr',
        name: 'QR learning points & low-literacy learning boards',
        description: 'Four low-literacy learning boards per village, designed with residents: a few words in Telugu, strong icons, a QR to a page that explains who wrote it and how to cite it.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Content & graphic design', component: 'Components & build', qty: 5, rate: 3000, note: '5 days' },
          { label: 'Installation & field testing', component: 'Field testing & training', qty: 4, rate: 6000, note: 'One day per village' },
          { label: 'Language & icon review', component: 'Documentation & handover', qty: 2, rate: 1500, note: '2 days' },
        ],
      },
      {
        id: 'm5-fieldkit',
        name: 'Field-worker offline forms & data packs',
        description: 'Offline forms that work without a signal, storage on the stewards’ own phones, and data packs for the four programme months.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Offline form design', component: 'Components & build', qty: 4, rate: 3500, note: '4 days' },
          { label: 'Offline app setup', component: 'Components & build', qty: 4, rate: 5000, note: '4 days' },
          { label: 'Field testing', component: 'Field testing & training', qty: 4, rate: 2000, note: 'One day per village' },
          { label: 'Data packs', component: 'Components & build', qty: 16, rate: 750, note: '4 villages × 4 months' },
        ],
      },
      {
        id: 'm5-stations',
        name: 'Demonstration learning stations',
        description: 'One low-cost, hands-on learning station per village — seed jars, soil jars, a rainfall chart and a shelf of field guides — placed at a school or panchayat building.',
        envelope: 'village',
        tier: 'stretch',
        lines: [
          { label: 'Station design', component: 'Components & build', qty: 5, rate: 3000, note: '5 days' },
        ],
      },
    ],
  },
  {
    id: 'wp6',
    number: 6,
    title: 'Governance & Decisions',
    short: 'Governance',
    purpose: 'Decide who speaks, who owns, who may access and how a wrong gets repaired — before the first record is uploaded.',
    pathway: ['Map institutions', 'Co-draft rules', 'Test scenarios', 'Seek consent', 'Review in public'],
    direction:
      'Co-drafted rules plus a consent assembly score highest on ownership and ecological justice. A borrowed consent form is cheaper, but it cannot answer the questions these four villages will actually ask.',
    alternatives: [
      { name: 'Co-drafted protocol + consent assembly', scores: [4, 4, 4, 4, 4, 5, 5], chosen: true, note: 'Slower and costlier to design; legitimacy is built in.' },
      { name: 'Borrowed standard consent form', scores: [5, 4, 5, 4, 2, 1, 4], note: 'Cheap and fast; weak on ownership and benefit sharing.' },
      { name: 'Trust-based oral agreement only', scores: [5, 5, 5, 2, 3, 4, 2], note: 'Culturally familiar; fragile when partners or staff change.' },
    ],
    pieces: [
      {
        id: 'm6-institutions',
        name: 'Institutional & rights mapping',
        description: 'Map the gram sabha, gram panchayat, kula panchayat / village unions, self-help groups, forest rights committees and the NGOs already present.',
        envelope: 'design',
        tier: 'core',
        lines: [
          { label: 'Desk review & field verification', component: 'Field testing & training', qty: 5, rate: 3000, note: '5 days' },
          { label: 'Institution mapping', component: 'Documentation & handover', qty: 4, rate: 2500, note: '4 days' },
          { label: 'Rights & legal reviewer', component: 'Documentation & handover', qty: 2, rate: 6000, note: '2 days' },
        ],
      },
      {
        id: 'm6-protocol',
        name: 'Consent, ownership & benefit-sharing protocol',
        description: 'Four co-drafting workshops produce a plain-language protocol: who consents, who owns a record, how attribution works, and how benefits return to knowledge holders.',
        envelope: 'design',
        tier: 'recommended',
        lines: [
          { label: 'Co-drafting workshops', component: 'Co-design', qty: 4, rate: 10600, note: '2 facilitators + 12 participants per village' },
          { label: 'Legal review & drafting', component: 'Documentation & handover', qty: 3, rate: 6000, note: '3 days' },
          { label: 'Translation & printing', component: 'Documentation & handover', qty: 1, rate: 8000, note: 'Telugu protocol and posters' },
        ],
      },
      {
        id: 'm6-access',
        name: 'Access rules, attribution & grievance mechanism',
        description: 'Three access tiers (public, community-only, do-not-map), citation and attribution templates, and a simple grievance register with a named review route.',
        envelope: 'commons',
        tier: 'recommended',
        lines: [
          { label: 'Access tiers & attribution design', component: 'Documentation & handover', qty: 3, rate: 4000, note: '3 days' },
          { label: 'Scenario testing', component: 'Field testing & training', qty: 4, rate: 9400, note: 'One day per village: “what if a researcher or funder asks?”' },
          { label: 'Grievance register & workflow', component: 'Documentation & handover', qty: 2, rate: 3500, note: '2 days' },
        ],
      },
      {
        id: 'm6-consent',
        name: 'Consent assemblies & independent review',
        description: 'A consent assembly in each village, an independent reviewer, and a short public learning note that records what was approved, what was refused and why.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Consent assemblies', component: 'Co-design', qty: 4, rate: 12000, note: 'One per village; refreshments + two facilitators' },
          { label: 'Independent review', component: 'Documentation & handover', qty: 2, rate: 6000, note: '2 days' },
          { label: 'Review & learning note', component: 'Documentation & handover', qty: 2, rate: 2500, note: '2 days' },
        ],
      },
    ],
  },
  {
    id: 'wp7',
    number: 7,
    title: 'Mapping & Field Pilot',
    short: 'Pilot & handover',
    purpose: 'Put the pieces together, train the people who will hold them, and run one full cycle before calling it a model.',
    pathway: ['Stage the prototype', 'Train facilitators', 'Run a season cycle', 'Public review', 'Hand over & replicate'],
    direction:
      'One integrated pilot across all four villages, followed by rework and a public handover, beats a single-village pilot (weaker on replication) and a big-bang rollout (too fragile).',
    alternatives: [
      { name: 'Integrated four-village pilot + handover', scores: [3, 4, 4, 4, 4, 5, 5], chosen: true, note: 'Tests the commons across different village conditions.' },
      { name: 'Pilot in one village, then scale', scores: [5, 4, 4, 4, 3, 3, 4], note: 'Cheaper and safer; learns less about replication.' },
      { name: 'Launch full rollout at once', scores: [1, 3, 2, 2, 3, 3, 2], note: 'No room to learn; high risk of early failure.' },
    ],
    pieces: [
      {
        id: 'm7-ambassadors',
        name: 'Model Village Ambassadors — 1 FTE per village',
        description:
          'One full-time local ambassador in each model village for the four-month loop: convening institutions, coordinating co-design of the model-village units, and documenting practices and proof for cbMRV.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Model Village Ambassador stipend', component: 'Coordination & local time', qty: 16, rate: 18000, note: '4 villages × 1 FTE × 4 months' },
        ],
      },
      {
        id: 'm7-integration',
        name: 'Integrated prototype build & data migration',
        description: 'Connect the atlas, repository, forms and dashboard; move the first village records in; test offline, low-bandwidth and assisted use.',
        envelope: 'commons',
        tier: 'core',
        lines: [
          { label: 'Integration developer', component: 'Components & build', qty: 8, rate: 5000, note: '8 days' },
          { label: 'Content migration & QA', component: 'Components & build', qty: 5, rate: 2000, note: '5 days' },
          { label: 'Accessibility & offline checks', component: 'Field testing & training', qty: 3, rate: 3000, note: '3 days' },
        ],
      },
      {
        id: 'm7-training',
        name: 'Facilitator & knowledge steward training',
        description: 'Two days of hands-on training for sixteen people — four per village — covering consent, field recording, maps, QR points and grievance routes.',
        envelope: 'design',
        tier: 'core',
        lines: [
          { label: 'Curriculum design', component: 'Field testing & training', qty: 3, rate: 4000, note: '3 days' },
          { label: 'Training delivery', component: 'Field testing & training', qty: 4, rate: 3500, note: '2 trainers × 2 days' },
          { label: 'Participant time & refreshments', component: 'Coordination & local time', qty: 32, rate: 400, note: '16 participants × 2 days' },
          { label: 'Materials & translation', component: 'Components & build', qty: 1, rate: 6000, note: 'Workbooks and field cards' },
        ],
      },
      {
        id: 'm7-pilot',
        name: 'Field pilot cycle & rework',
        description: 'Two field-support days per village during the pilot, one feedback circle, and a paid rework sprint so that what people actually found wrong gets fixed.',
        envelope: 'village',
        tier: 'core',
        lines: [
          { label: 'Field pilot support', component: 'Field testing & training', qty: 8, rate: 6000, note: '4 villages × 2 days × two facilitators' },
          { label: 'Rework sprint', component: 'Field testing & training', qty: 8, rate: 4000, note: '8 days across modules' },
          { label: 'Feedback circles', component: 'Field testing & training', qty: 48, rate: 300, note: '4 villages × 12 participants' },
        ],
      },
      {
        id: 'm7-handover',
        name: 'Partner demonstration & handover pack',
        description: 'A partner field day in one village, plus a practical replication guide, handover checklist and consent templates that other villages can adapt.',
        envelope: 'commons',
        tier: 'recommended',
        lines: [
          { label: 'Partner field day', component: 'Field testing & training', qty: 1, rate: 30000, note: 'Venue, travel, documentation' },
          { label: 'Replication guide & handbook', component: 'Documentation & handover', qty: 6, rate: 3000, note: '6 days' },
          { label: 'Design & translation', component: 'Documentation & handover', qty: 1, rate: 7000, note: 'Layout and Telugu edition' },
        ],
      },
      {
        id: 'm7-replication',
        name: 'Cross-village exchange & replication micro-pilot',
        description: 'Two peer exchanges and two small adaptation grants for villages that want to try the model on their own terms.',
        envelope: 'commons',
        tier: 'stretch',
        lines: [
          { label: 'Cross-village exchanges', component: 'Field testing & training', qty: 2, rate: 20500, note: 'Travel, refreshments, facilitation' },
          { label: 'Adaptation micro-grants', component: 'Grants & awards', qty: 2, rate: 15000, note: 'One per participating village' },
          { label: 'Documentation', component: 'Documentation & handover', qty: 2, rate: 2500, note: '2 days' },
        ],
      },
    ],
  },
];

export const SCORE_CRITERIA = [
  { key: 'afford', label: 'Affordability', title: 'Affordability — can the village or a small partner sustain it?' },
  { key: 'use', label: 'Usability', title: 'Usability — can a resident use it without a manual?' },
  { key: 'proto', label: 'Prototype', title: 'Ease of prototyping — can we build and test a first version quickly?' },
  { key: 'robust', label: 'Robust', title: 'Robustness — will it survive monsoon, low signal and staff change?' },
  { key: 'eco', label: 'Ecology', title: 'Ecological & livelihood impact — does it improve soil, water, biodiversity or income?' },
  { key: 'own', label: 'Ownership', title: 'Community ownership & inclusion — who holds the keys and who is heard?' },
  { key: 'scale', label: 'Replicate', title: 'Replication & scalability — can another village adapt it without us?' },
];

export const villageScenes: VillageScenes[] = [
  {
    villageId: 'thungamadugula',
    scenes: [
      {
        id: 'th-1',
        time: '05:50 · field edge',
        icon: 'sprout',
        title: 'First light on the podu edge',
        body:
          'A steward walks the boundary of a mixed plot with an elder. Instead of a questionnaire, they trace the field edge on a phone, pause at a surviving sapling, and note which millet followed which rain. The map is being made by the people who will use it.',
        design:
          'The participatory atlas (WP1) turns the walk into layers — plots, fallows, water and forest products — that the village verifies before anyone else sees them.',
        tags: ['Podu mosaic', 'Participatory mapping', 'WP1'],
        module: 'WP1',
        zoom: 17,
        offset: [230, 170],
      },
      {
        id: 'th-2',
        time: '07:30 · homestead verandah',
        icon: 'seed',
        title: 'The seed verandah',
        body:
          'Small cloth piles appear on the verandah: millets, pulses, a gourd seed kept from last year. A young steward photographs each lot beside a slate with the local name, season and who saved it. The elder decides what stays private.',
        design:
          'Knowledge templates (WP4) separate household seed knowledge from what can be shared. Every record carries consent, attribution and a local name.',
        tags: ['Seed keeping', 'Consent', 'WP4'],
        module: 'WP4',
        zoom: 18,
        offset: [-150, 90],
      },
      {
        id: 'th-3',
        time: '10:15 · seasonal stream',
        icon: 'water',
        title: 'Reading the stream',
        body:
          'The nala is running clear after overnight rain. Children mark the waterline on a stone; a field steward notes how long the flow lasts and which bank is slipping. The reading is entered as a point, not a promise.',
        design:
          'The observation protocol (WP2) links water readings with field trials and the village map; trends are reviewed each season with the gram sabha.',
        tags: ['Water', 'Seasonal observation', 'WP2'],
        module: 'WP2',
        zoom: 17,
        offset: [-260, -150],
      },
      {
        id: 'th-4',
        time: '13:00 · village entry',
        icon: 'qr',
        title: 'A signboard that speaks',
        body:
          'At the path into the village, a painted board carries a few words in Telugu, a clear symbol and a QR code. Scan it and a steward explains what this place cares for — in their words, at the level of detail they chose to publish.',
        design:
          'Low-literacy learning boards and QR learning points (WP5) are tested with residents before production, and can point to private, village-only or public pages.',
        tags: ['QR learning point', 'Language', 'WP5'],
        module: 'WP5',
        zoom: 18,
        offset: [70, -110],
      },
      {
        id: 'th-5',
        time: '18:40 · common ground',
        icon: 'circle',
        title: 'The commons circle',
        body:
          'As the light goes, mats are spread under a tree. A projector shows the draft map on a bedsheet. People correct a boundary, question a funding line and decide which places must never appear on a public map.',
        design:
          'A consent assembly (WP6) approves access rules before launch; the digital twin stays editable by the village and its stewards.',
        tags: ['Gram sabha', 'Consent', 'WP6'],
        module: 'WP6',
        zoom: 18,
        offset: [20, 30],
      },
    ],
  },
  {
    villageId: 'kothapalem',
    scenes: [
      {
        id: 'ko-1',
        time: '06:20 · tank bund',
        icon: 'water',
        title: 'Tank, field, memory',
        body:
          'The tank is low. Farmers walk the bund pointing to silt lines and old inlet channels; a young farmer records the tank level while an elder names the fields that depend on it. The map begins with water.',
        design:
          'Village atlas and resource layers (WP1) combine the walk with satellite and census data; the village decides which water points are visible.',
        tags: ['Tank', 'Water memory', 'WP1'],
        module: 'WP1',
        zoom: 17,
        offset: [300, 200],
      },
      {
        id: 'ko-2',
        time: '08:00 · cattle shed',
        icon: 'leaf',
        title: 'Jeevamrutha at the cattle shed',
        body:
          'A drum is stirred with cow dung, jaggery, pulse flour and a handful of soil. The mixture is not a recipe from a manual; it is a local practice being documented so that its timing, quantity and results can be compared.',
        design:
          'The demonstration set and seasonal trial (WP2) pair each practice with a simple observation card. Farmers decide what “working” means.',
        tags: ['Jeevamrutha', 'Demonstration', 'WP2'],
        module: 'WP2',
        zoom: 18,
        offset: [80, 70],
      },
      {
        id: 'ko-3',
        time: '11:30 · homestead garden',
        icon: 'basket',
        title: 'The kitchen basket',
        body:
          'A woman walks the garden edge with a steel plate, collecting greens, tubers and a few leaves from the fallow. The steward notes what was eaten, sold or given away — the household economy behind the ecology.',
        design:
          'Practice inventory and household dialogues (WP1, WP4) record forest foods and garden diversity without publishing household-level details.',
        tags: ['NTFP', 'Food security', 'WP4'],
        module: 'WP4',
        zoom: 18,
        offset: [-180, 130],
      },
      {
        id: 'ko-4',
        time: '14:00 · school veranda',
        icon: 'school',
        title: 'A learning station at the school',
        body:
          'Children gather around a low table with seed jars, a soil jar and a hand-drawn rainfall chart. A QR code on the wall links to a story recorded by a grandparent. The school becomes a node in the commons, not a separate world.',
        design:
          'Learning stations and interface testing (WP5) are designed with teachers; children’s images and names are never published without consent.',
        tags: ['Learning station', 'School', 'WP5'],
        module: 'WP5',
        zoom: 18,
        offset: [30, -70],
      },
      {
        id: 'ko-5',
        time: '17:30 · panchayat room',
        icon: 'circle',
        title: 'The review circle',
        body:
          'The draft gap map and a one-page budget are pinned to the wall. The question is not “do you like it?” but “who is missing from this map, and what would make the next season easier?”',
        design:
          'Gap prioritisation (WP1) and the fairness review (WP3) feed directly into what gets funded and tested next.',
        tags: ['Priority setting', 'Fairness', 'WP3'],
        module: 'WP3',
        zoom: 18,
        offset: [-40, 20],
      },
    ],
  },
  {
    villageId: 'chinnayapalem',
    scenes: [
      {
        id: 'ch-1',
        time: '07:45 · MPPS Chinnayapalem',
        icon: 'school',
        title: 'The school as a knowledge node',
        body:
          'The pin lands on MPPS Chinnayapalem, a primary school in the Jaddangi panchayat. Children sort leaves collected on the way to school; a teacher photographs them on a tablet. The school is the first public learning point in the hamlet.',
        design:
          'Physical and digital interfaces (WP5) start here: one signboard, one offline form and one person who knows how to use both.',
        tags: ['MPPS Chinnayapalem', 'Learning node', 'WP5'],
        module: 'WP5',
        zoom: 18,
        offset: [0, 0],
      },
      {
        id: 'ch-2',
        time: '09:30 · homestead courtyard',
        icon: 'bamboo',
        title: 'Bamboo, broom-grass, hands',
        body:
          'Bamboo strips are split for fencing; broom-grass is bound with vine. A steward records the raw material, the season it was cut and the effort in hours. Craft knowledge is treated as ecological data, with the maker’s name kept in the record.',
        design:
          'The knowledge inventory (WP4) uses photo, audio and short video; reuse rights stay with the maker.',
        tags: ['Bamboo', 'Craft knowledge', 'WP4'],
        module: 'WP4',
        zoom: 18,
        offset: [160, 110],
      },
      {
        id: 'ch-3',
        time: '11:00 · forest edge',
        icon: 'trees',
        title: 'A forest-edge walk',
        body:
          'Elders point to a tuber vine, a gum tree and a patch where adda leaves are collected. The steward records the habitat and local name, but not the exact location of sensitive plants. Some knowledge is mapped only at coarse resolution.',
        design:
          'Access tiers and attribution rules (WP6) make “public”, “community-only” and “do not map” real settings, not afterthoughts.',
        tags: ['Tubers', 'Sensitive locations', 'WP6'],
        module: 'WP6',
        zoom: 17,
        offset: [-230, 240],
      },
      {
        id: 'ch-4',
        time: '15:00 · scrub near the fields',
        icon: 'eye',
        title: 'A python, recorded with care',
        body:
          'A research-grade iNaturalist record of an Indian Python sits near this landscape. A farmer describes where it was seen and what happened next. The conversation is about co-existence and safe reporting, not spectacle.',
        design:
          'Ecological observations (WP2) train stewards to record date, habitat and behaviour while obscuring sensitive locations.',
        tags: ['Indian Python', 'iNaturalist', 'WP2'],
        module: 'WP2',
        zoom: 17,
        offset: [-300, 180],
      },
      {
        id: 'ch-5',
        time: '17:00 · Jaddangi road',
        icon: 'exchange',
        title: 'Exchange day with Jaddangi',
        body:
          'A jeep brings stewards and farmers from the other three villages. They compare seed jars, phone setups and the one thing that did not work. The visit is documented as peer learning, not a site inspection.',
        design:
          'Cross-village exchange (WP7) is built into the design, so replication is a relationship rather than a rollout.',
        tags: ['Peer learning', 'Replication', 'WP7'],
        module: 'WP7',
        zoom: 18,
        offset: [70, -170],
      },
    ],
  },
  {
    villageId: 'zaderu',
    scenes: [
      {
        id: 'za-1',
        time: '07:00 · SH 11 bus stop',
        icon: 'bus',
        title: 'The bus-stop knowledge point',
        body:
          'On the highway between Narsipatnam and Devipatnam, a steel sign carries a map of the four villages and a QR code. A traveller scans it and sees who holds the knowledge and how to ask for it; a local steward sees how many people stopped by.',
        design:
          'QR learning points (WP5) are placed where people already pause, and every page shows who wrote it and how to cite it.',
        tags: ['SH 11', 'QR learning point', 'WP5'],
        module: 'WP5',
        zoom: 18,
        offset: [30, 20],
      },
      {
        id: 'za-2',
        time: '09:00 · canal edge',
        icon: 'sprout',
        title: 'Paddy, pulses and the canal edge',
        body:
          'At the edge of the canal command area, a farmer compares a paddy plot with a pulse plot on the same soil. The steward records input costs and soil feel. The trial is designed around the farmer’s risk, not the project’s indicator.',
        design:
          'The seasonal trial (WP2) keeps a comparison plot and a simple cost diary; results are reviewed at the end of the season.',
        tags: ['Paddy', 'Pulses', 'WP2'],
        module: 'WP2',
        zoom: 17,
        offset: [300, 210],
      },
      {
        id: 'za-3',
        time: '12:30 · field corner',
        icon: 'flame',
        title: 'Biochar and the biomass loop',
        body:
          'Crop residue and coconut shells are charred in a low-smoke drum kiln. The char is weighed, watered and mixed into a small bed. Farmers argue about whether it is worth the labour; the trial is designed to answer that.',
        design:
          'The demonstration set (WP2) includes a shared kiln and a simple record sheet; the village decides whether to keep, adapt or drop it.',
        tags: ['Biochar', 'Biomass', 'WP2'],
        module: 'WP2',
        zoom: 18,
        offset: [-180, 120],
      },
      {
        id: 'za-4',
        time: '15:30 · panchayat room',
        icon: 'screen',
        title: 'The digital twin in the panchayat room',
        body:
          'The village map is projected on the wall next to a paper revenue map. A steward toggles the observation layer and the room leans in: butterflies cluster along the canal, while the forest edge is almost blank. That gap becomes the next field question.',
        design:
          'The village digital twin (WP5) is a working instrument for the panchayat, not a showcase; data access follows the consent protocol.',
        tags: ['Digital twin', 'Panchayat', 'WP5'],
        module: 'WP5',
        zoom: 18,
        offset: [-30, 60],
      },
      {
        id: 'za-5',
        time: '17:45 · canal-side scrub',
        icon: 'butterfly',
        title: 'Twilight butterfly transect',
        body:
          'With the sun low, a small group walks a fixed path for thirty minutes, photographing butterflies. A Baronet settles on a damp patch; a Lemon Migrant passes. The records go to iNaturalist, where this landscape already has a thin but butterfly-rich footprint.',
        design:
          'The observation protocol (WP2) adds plants, birds and reptiles to a butterfly-heavy dataset, with local stewards as co-observers.',
        tags: ['iNaturalist', 'Butterflies', 'WP2'],
        module: 'WP2',
        zoom: 17,
        offset: [-350, -200],
      },
    ],
  },
];

export const landscapeCards = [
  {
    id: 'larder',
    kicker: 'Livelihood & forest',
    title: 'The forest is a larder, a pharmacy and a hardware store.',
    body:
      'Bamboo for fences and baskets. Honey, gum karaya and amla for cash. Adda leaves stitched into plates, tubers dug in the dry months, toddy tapped from palms, broom-grass bound for the weekly shandy. These are not side incomes; they are the household economy that sits underneath the farm.',
    footnote:
      'Sources: Down To Earth (2021) interviews with Konda Reddi, Koya and Nayakpod communities; AJBR (2024) on geophytic flora of Rampachodavaram.',
    tags: ['Bamboo', 'Honey', 'Gum karaya', 'Adda leaves', 'Amla', 'Tubers', 'Toddy', 'Broom-grass'],
    tone: 'moss',
    large: true,
  },
  {
    id: 'podu',
    kicker: 'Agriculture & fallow',
    title: 'Podu is a relationship, not a technique.',
    body:
      'On hill slopes, millets, pulses and vegetables are sown into the ash of a cleared patch, then the plot is left to rest. The system depends on long fallows and on reading the rain. Plantations, dams and forest regulation have squeezed both. A commons proposal must document the practice without freezing it in time.',
    footnote: 'Sources: Ethnography of tribes, Rampachodavaram Agency Division (2025); Down To Earth (2021).',
    tags: ['Millets', 'Pulses', 'Long fallows', 'Seed keeping'],
    tone: 'terra',
    large: false,
  },
  {
    id: 'seasons',
    kicker: 'Calendar & ritual',
    title: 'The year turns on rain, not on a quarter.',
    body:
      'Sowing festivals, first-fruit offerings, mango season, toddy season, the festival of new crops. These are not folklore added on to agriculture; they are the mnemonics of a rainfall economy. They differ by community and by village, so the commons records them locally rather than flattening them into one calendar.',
    footnote:
      'To confirm locally: festival names, dates and first-fruit customs vary by community and village. Regional context: Down To Earth (2021).',
    tags: ['Bhudevi / Bhumatha', 'Talupulamma', 'Muthyalamma', 'First fruits', 'Mango', 'Toddy'],
    tone: 'gold',
    large: false,
  },
  {
    id: 'governance',
    kicker: 'Governance & rights',
    title: 'Governance is older than the project.',
    body:
      'Kula panchayats and village unions settle disputes and negotiate with the state; the gram sabha and gram panchayat hold statutory space. The Forest Rights Act adds community forest rights, and the Biological Diversity Act adds access and benefit-sharing rules. A knowledge commons has to work with all of these — not invent a parallel system.',
    footnote:
      'Sources: Ethnography of tribes, Rampachodavaram Agency Division (2025); Forest Rights Act 2006; Biological Diversity Act 2002.',
    tags: ['Kula panchayat', 'Gram sabha', 'Community forest rights', 'Prior informed consent', 'Benefit sharing'],
    tone: 'ink',
    large: false,
  },
  {
    id: 'ecology',
    kicker: 'Ecology',
    title: 'A broken spine of hills, richer than its fame.',
    body:
      'The Northern Eastern Ghats rise in ridges and valleys between the Godavari and the coast. Papikonda National Park holds tropical moist and dry deciduous forest — teak, Terminalia, Pterocarpus, Madhuca, bamboo — and a mammal list that reaches 55 species. In the Rampachodavaram division, communities use at least 34 geophytic plants: tubers, rhizomes, bulbs and corms.',
    footnote:
      'Sources: Journal of Threatened Taxa (2017) on mammals of Papikonda Hills; AJBR (2024) on geophytic flora.',
    tags: ['Papikonda NP', 'Tropical dry deciduous', 'Moist deciduous', 'Teak', 'Terminalia', 'Pterocarpus', 'Madhuca', 'Bamboo'],
    tone: 'paper',
    large: true,
  },
  {
    id: 'gaps',
    kicker: 'Research limits',
    title: 'What this atlas does not know yet.',
    body:
      'This is a desk synthesis built from public records, plus open iNaturalist observations. No fieldwork was done for this page. We do not yet know which households hold which seed, where every water source is, which places must stay off the map, or what the local names are. Those are questions for the first mapping circle — asked with consent, not scraped from a database.',
    footnote: 'Method: public sources only; no primary fieldwork; all proposed scenes are illustrative and must be sited with the village.',
    tags: ['No primary fieldwork', 'FPIC first', 'Sensitive sites not mapped', 'Local names pending'],
    tone: 'sage',
    large: true,
  },
];

export const sources = [
  {
    label: 'iNaturalist API v1 — observations and species counts near the four pins',
    detail: 'Research-grade records, radii 8 km (10 km for Chinnayapalem); retrieved 23 December 2026. Individual records link to their iNaturalist pages.',
    href: 'https://api.inaturalist.org/v1/docs/',
  },
  {
    label: 'Open Location Code — plus codes decoded to coordinates',
    detail: 'G2M5+VC, F5V3+Q9 and FXJF+PC4 decoded with the Open Location Code reference algorithm. Kothapalem uses a Census-coded village centroid (Maps of India) as an indicative point.',
    href: 'https://github.com/google/open-location-code',
  },
  {
    label: 'Census 2011 village records — population, households and ST share',
    detail: 'Thungamadugula (586822), Kottampalem (586851), Jaddangi (586923), Zaderu (587081), Chaparatipalem (586820); accessed through Villagemaps.in, Vill.co.in and Census2011.co.in.',
    href: 'https://www.villagemaps.in/andhra-pradesh/thungamadugula-addateegala-east-godavari-586822/',
  },
  {
    label: 'Traditional Utilization of Geophytic Flora by Indigenous Tribal Communities of Rampachodavaram Forest Division',
    detail: 'African Journal of Biomedical Research (2024). 34 geophytic species, 24 genera, 13 families; forest types and rainfall context.',
    href: 'https://africanjournalofbiomedicalresearch.com/index.php/AJBR/article/view/9413',
  },
  {
    label: 'Displaced from the hills: Livelihoods of tribal communities in Eastern Ghats under threat',
    detail: 'Down To Earth (24 February 2021). Forest products, podu cultivation and landscape change in the Northern Eastern Ghats.',
    href: 'https://www.downtoearth.org.in/forests/displaced-from-the-hills-livelihoods-of-tribal-communities-in-eastern-ghats-under-threat-75657',
  },
  {
    label: 'Mammals of Papikonda Hills, northern Eastern Ghats, India',
    detail: 'Journal of Threatened Taxa (2017). 55 mammal species recorded in Papikonda National Park; forest and community context.',
    href: 'https://doi.org/10.11609/jott.3021.9.10.10823-10830',
  },
  {
    label: 'ICAR–NIRCA extension activities and UDISE school record for MPPS Chinnayapalem',
    detail: 'NIRCA (2025) records a training at Chinnayapalem, Jaddangi panchayat, Rajavommangi mandal; UDISE 28140404302 places MPPS Chinnayapalem at the F5V3+Q9 pin.',
    href: 'https://nirca.icar.gov.in/services.php',
  },
  {
    label: 'Polavaram district created on 31 December 2025',
    detail: 'Deccan Chronicle (30 December 2025); G.O. Ms. No. 517. Rampachodavaram is the headquarters; Addateegala, Gangavaram and Rajavommangi are among its mandals.',
    href: 'https://www.deccanchronicle.com/southern-states/andhra-pradesh/ap-issues-go-creating-polavaram-district-with-rampachodavaram-as-headquarters-1927331',
  },
];

export const modelVillage = {
  eyebrow: 'The model village',
  title: 'A learning node the village hosts and runs.',
  intro:
    'A Model Village is one of four partner villages: Thungamadugula, Kothapalem, Chinnayapalem and Zaderu. Each hosts shared demonstration, experimentation and learning infrastructure for its surrounding settlements. Each also has one full-time local Model Village Ambassador (1 FTE) for the four-month loop. The ambassador coordinates with the programme team, convenes village institutions and documents the work.',
  cards: [
    {
      id: 'ecology',
      kicker: 'Ecological heritage at risk',
      title: 'Ridge, fallow and forest-edge ecology',
      body:
        'The villages sit in the Northern Eastern Ghats ridge-and-valley country around Papikonda. Public records describe tropical dry and moist deciduous forests of teak, Terminalia, Pterocarpus, Madhuca and bamboo, with 55 mammal species recorded in Papikonda National Park and at least 34 geophytic plants — tubers, rhizomes, bulbs and corms — used by communities in the Rampachodavaram division. At risk: shortened fallows, plantation and dam pressure, habitat fragmentation, fire and climate stress, and an open iNaturalist record that is thin and skewed towards butterflies.',
      tags: ['Papikonda landscape', 'Dry & moist deciduous forest', 'Bamboo', 'Tubers & rhizomes', 'Fallows & streams'],
    },
    {
      id: 'culture',
      kicker: 'Cultural heritage at risk',
      title: 'Podu, seed keeping and oral knowledge',
      body:
        'Konda Reddi, Koya and Nayakpod households carry a forest-larder economy — bamboo, honey, gum karaya, amla, adda leaves, tubers, toddy and broom-grass — alongside podu millets and pulses, seed keeping, first-fruit customs and festival calendars that remember the rains. Kula panchayats, gram sabhas, community forest rights and biodiversity access rules are part of the same heritage. At risk: unrecorded local names and oral histories, loss of seed varieties and fallow cycles, out-migration, and data extraction without consent.',
      tags: ['Podu & long fallows', 'Seed keeping', 'Forest larder', 'First fruits & festivals', 'Kula panchayat & gram sabha'],
    },
    {
      id: 'regeneration',
      kicker: 'What is regenerated',
      title: 'A living commons, documented with consent',
      body:
        'The four Model Villages work as shared learning nodes. Farmers test and adapt NPM, biochar, jeevamrutham, compost and seed practices on marked plots; the local ambassador documents each journey with dated photos, logs and proof; village institutions control consent, attribution and access; and the commons keeps ecological records, local names and cultural memory together. Regeneration is tracked by measuring soil, crop, seed and practice recovery.',
      tags: ['Four learning nodes', 'Farmer-led trials', 'Ambassador-documented proof', 'Consent & attribution', 'One four-month loop'],
    },
  ],
  note:
    'Desk synthesis from the public sources listed in the Landscape section; no primary fieldwork. Local names, sacred sites, species and customs must be confirmed, renamed or kept private with each village before publication.',
};

export const timeline = [
  {
    month: 'December 2026',
    short: 'Dec 2026',
    title: 'Listen, map & co-design',
    body: 'Local ambassadors convene the first circles. Consent assemblies and walking audits open the work; institutions, existing practices and data gaps are mapped, and farmers shape trial protocols, knowledge templates, incentives and draft access rules.',
    wps: ['WP1', 'WP2', 'WP3', 'WP4', 'WP6', 'WP7'],
  },
  {
    month: 'January 2027',
    short: 'Jan 2027',
    title: 'Prototype & train',
    body: 'Repository, digital twin, field forms and signboards take a first usable shape. Ambassadors, stewards and facilitators are trained, and the first seasonal trial cycle begins.',
    wps: ['WP2', 'WP4', 'WP5', 'WP7'],
  },
  {
    month: 'February 2027',
    short: 'Feb 2027',
    title: 'Pilot & exchange',
    body: 'Four villages run the integrated cycle: trials, observations, QR learning points, cross-village exchanges and fairness reviews, with ambassadors documenting proof and paid rework as feedback comes in.',
    wps: ['WP2', 'WP3', 'WP5', 'WP7'],
  },
  {
    month: 'March 2027',
    short: 'Mar 2027',
    title: 'Review & hand over',
    body: 'Feedback circles and consent review close the loop. The public learning note, partner demonstration and replication pack hand over one loop and set up the next, with ambassadors carrying the record forward.',
    wps: ['WP6', 'WP7'],
  },
];

/* ---------- cost helpers ---------- */

export const pieceCost = (piece: DesignPiece): number =>
  piece.lines.reduce((sum, line) => sum + line.qty * line.rate, 0);

export const moduleCost = (module: Module): number =>
  module.pieces.reduce((sum, piece) => sum + pieceCost(piece), 0);

export const ALL_PIECES = modules.flatMap((m) => m.pieces);

export const pieceTier = (tier: Tier): string[] =>
  ALL_PIECES.filter((p) => p.tier === tier).map((p) => p.id);

export const leanSelection = (): string[] => pieceTier('core');
export const fullSelection = (): string[] => ALL_PIECES.map((p) => p.id);

/* ---------- ballpark budget ---------- */

/** Default shown in the adaptable cost range: ₹8,00,000. Not a recommendation or ceiling. */
export const DEFAULT_BALLPARK = 800000;
export const BALLPARK_MIN = 400000;

/**
 * Order in which deliverables are picked to fit a cost setting.
 * The first eight — including one Model Village Ambassador FTE per village —
 * sum to ₹7,99,100 under the ₹8 L default and cover all seven work packages.
 * Below ₹8 L the tail drops away; above it, further deliverables come in.
 */
export const BALLPARK_PRIORITY: string[] = [
  'm7-ambassadors',
  'm1-atlas',
  'm2-demonstration',
  'm6-consent',
  'm4-repository',
  'm5-fieldkit',
  'm7-training',
  'm3-exchange',
  'm7-pilot',
  'm5-qr',
  'm6-institutions',
  'm2-inventory',
  'm3-fairness',
  'm1-verify',
  'm4-stewards',
  'm4-templates',
  'm5-twin',
  'm1-layers',
  'm2-observation',
  'm3-recognition',
  'm6-protocol',
  'm7-integration',
  'm6-access',
  'm5-dashboard',
  'm7-handover',
  'm3-grants',
  'm2-circularity',
  'm1-baseline',
  'm4-oral',
  'm5-stations',
  'm7-replication',
];

export const ballparkSelection = (target: number): string[] => {
  const byId = new Map(ALL_PIECES.map((p) => [p.id, p]));
  const chosen: string[] = [];
  let total = 0;
  for (const id of BALLPARK_PRIORITY) {
    const piece = byId.get(id);
    if (!piece) continue;
    const cost = pieceCost(piece);
    if (total + cost <= target) {
      chosen.push(id);
      total += cost;
    }
  }
  return chosen;
};

/** Default mix: the highest-priority deliverables that fit the ₹8 L setting. */
export const defaultSelection = (): string[] => ballparkSelection(DEFAULT_BALLPARK);

export const formatINR = (n: number): string => `₹${new Intl.NumberFormat('en-IN').format(Math.round(n))}`;

export const formatLakh = (n: number, digits = 2): string => `₹${(n / 100000).toFixed(digits)} L`;

export const lineComponent = (line: CostLine): CostComponent => line.component ?? 'Documentation & handover';

/** Costed lines that carry no technical engineering effort: materials, kits,
 *  local stipends, travel, refreshments, participant time and grants. */
const NON_TECH_LABELS = new Set<string>([
  'Local knowledge stewards',
  'Community mapping circles',
  'Field sheets & map printing',
  'Map data & large-format printing',
  'Local travel & logistics',
  'Farmer time & refreshments',
  'Participatory materials',
  'Biochar kiln-drum & quench kit',
  'Drava Jeevamrutham tank set (2 × 500 L + solar aerator)',
  'Ghana Jeevamrutham drum & inputs',
  'Vermicompost bed starter (5 T capacity)',
  'Community seed bank starter (indigenous varieties)',
  'NPM shop starter (botanical inputs)',
  'Local stewards',
  'Trial seed, millet, pulse & vegetable sets',
  'Farmer observation stipends',
  'Seed & seedling exchange',
  'Stewardship awards',
  'Community innovation grants',
  'Exchange travel & refreshments',
  'Field notebooks & forms',
  'Hosting, backups & domains',
  'Steward field kits',
  'Audio kit hire',
  'Data packs',
  'Participant time & refreshments',
  'Feedback circles',
  'Model Village Ambassador stipend',
  'Adaptation micro-grants',
]);

/** One technical engineering unit (TEU) = one person-day of technical design,
 *  facilitation, engineering, field support or documentation. Materials, local
 *  stipends, participant time and grants carry cost but no technical units. */
export const lineTechUnits = (line: CostLine): number => (NON_TECH_LABELS.has(line.label) ? 0 : line.qty);

export function pieceTechUnits(piece: DesignPiece): number {
  return piece.lines.reduce((sum, line) => sum + lineTechUnits(line), 0);
}

export const formatTEU = (units: number): string =>
  `${Number.isInteger(units) ? units : units.toFixed(1)} TEU`;

export const emptyComponentTotals = (): Record<CostComponent, number> =>
  Object.fromEntries(COMPONENT_ORDER.map((c) => [c, 0])) as Record<CostComponent, number>;

export function componentTotals(pieces: DesignPiece[]): Record<CostComponent, number> {
  const totals = emptyComponentTotals();
  for (const piece of pieces) {
    for (const line of piece.lines) {
      totals[lineComponent(line)] += line.qty * line.rate;
    }
  }
  return totals;
}

export const pieceComponentTotals = (piece: DesignPiece) => componentTotals([piece]);

export function componentTechUnits(pieces: DesignPiece[]): Record<CostComponent, number> {
  const units = emptyComponentTotals();
  for (const piece of pieces) {
    for (const line of piece.lines) {
      units[lineComponent(line)] += lineTechUnits(line);
    }
  }
  return units;
}

export const pieceComponentTechUnits = (piece: DesignPiece) => componentTechUnits([piece]);

export function computeBudget(selected: string[]) {
  const set = new Set(selected);
  const byModule: Record<string, number> = {};
  const byEnvelope: Record<Envelope, number> = { design: 0, village: 0, commons: 0 };
  const byComponent = emptyComponentTotals();
  let total = 0;
  const itemised: { module: string; piece: string; envelope: Envelope; amount: number }[] = [];
  for (const module of modules) {
    byModule[module.id] = 0;
    for (const piece of module.pieces) {
      if (!set.has(piece.id)) continue;
      const amount = pieceCost(piece);
      byModule[module.id] += amount;
      byEnvelope[piece.envelope] += amount;
      total += amount;
      for (const line of piece.lines) byComponent[lineComponent(line)] += line.qty * line.rate;
      itemised.push({ module: `WP${module.number} ${module.title}`, piece: piece.name, envelope: piece.envelope, amount });
    }
  }
  return { total, byModule, byEnvelope, byComponent, itemised, count: set.size };
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371.0088;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function offsetLatLng(lat: number, lng: number, east: number, north: number): [number, number] {
  const dLat = north / 111320;
  const dLng = east / (111320 * Math.cos((lat * Math.PI) / 180));
  return [lat + dLat, lng + dLng];
}

export function sceneLatLng(village: Village, scene: Scene): [number, number] {
  return offsetLatLng(village.lat, village.lng, scene.offset[0], scene.offset[1]);
}
