import type { PracticePhoto } from './journeys';
import { PRACTICE_JOURNEYS } from './journeys';
import type { RecordType } from './biochar';

/* Pin types a villager can drop on the atlas, world cbMRV models for each,
   and the financing each verified pin can unlock. Example events reuse the
   open-licensed practice photos and are labelled illustrative. */

export type PinTypeId =
  | 'trial'
  | 'evidence'
  | 'activity'
  | 'ecology'
  | 'culture'
  | 'governance'
  | 'finance'
  | 'verification';

export interface PinType {
  id: PinTypeId;
  code: string;
  label: string;
  color: string;
  recordType: RecordType;
  blurb: string;
  worldExample: string;
  worldPlace: string;
  unlock: string;
}

export const PIN_TYPES: PinType[] = [
  {
    id: 'trial',
    code: 'TR',
    label: 'Trial',
    color: '#a8552a',
    recordType: 'Experiment',
    blurb: 'A marked plot test: inputs, method, comparison strip and result.',
    worldExample: 'Farmer biochar producer groups, Kenya',
    worldPlace: 'Verified batches earn carbon finance per tonne produced.',
    unlock: 'Trial microgrants now; biochar carbon evidence after steward verification.',
  },
  {
    id: 'evidence',
    code: 'EV',
    label: 'Photo / video evidence',
    color: '#2f6f8f',
    recordType: 'Evidence',
    blurb: 'Dated photo or short device video of the work, with the plot and proof in frame.',
    worldExample: 'Plan Vivo smallholder projects, Mexico and Malawi',
    worldPlace: 'Photo-verified tree and soil plans are sold as certificates to buyers.',
    unlock: 'An evidence pack a funder can check without flying in an auditor.',
  },
  {
    id: 'activity',
    code: 'AC',
    label: 'Activity log',
    color: '#3f7d4e',
    recordType: 'Activity',
    blurb: 'Who did what, when: sowing, stirring, turning, applying, harvesting.',
    worldExample: 'Open Team farmer networks, US and Europe',
    worldPlace: 'Practice logs plus soil measures support soil-carbon programmes.',
    unlock: 'Practice payments and input support tied to logged work, not promises.',
  },
  {
    id: 'ecology',
    code: 'EC',
    label: 'Ecology & biodiversity',
    color: '#2e7d5b',
    recordType: 'Gap',
    blurb: 'Species, trees, water or soil signs, with local names where the village allows.',
    worldExample: 'iNaturalist research-grade records reused in GBIF',
    worldPlace: 'Open species records feed protected-area and restoration planning.',
    unlock: 'Restoration grants and biodiversity monitoring contracts.',
  },
  {
    id: 'culture',
    code: 'CT',
    label: 'Culture & seed keeping',
    color: '#c0563b',
    recordType: 'Learning',
    blurb: 'Seed lots, festivals, food plants and oral histories, recorded under village consent rules.',
    worldExample: 'Mukurtu CMS with Local Contexts TK Labels',
    worldPlace: 'Indigenous communities set access and attribution labels on heritage records.',
    unlock: 'Heritage and seed-bank funding that respects community labels and consent.',
  },
  {
    id: 'governance',
    code: 'GV',
    label: 'Governance & consent',
    color: '#6b4fa1',
    recordType: 'Governance',
    blurb: 'Assembly decisions, access rules, attribution and grievance outcomes.',
    worldExample: 'Community forest-rights mapping, India',
    worldPlace: 'Mapped community forest rights secure tenure and benefit sharing.',
    unlock: 'Tenure-backed finance: funders can see who agreed what, and on what terms.',
  },
  {
    id: 'finance',
    code: 'FN',
    label: 'Incentive & payout',
    color: '#9a7414',
    recordType: 'Incentive',
    blurb: 'Microgrant, award, input credit or price premium linked to a verified record.',
    worldExample: 'Community microgrant and award schemes in climate programmes',
    worldPlace: 'Small verified payments reward the practice while credits mature.',
    unlock: 'Money reaches the ground early, then larger results-based finance follows.',
  },
  {
    id: 'verification',
    code: 'VF',
    label: 'Verification',
    color: '#37507a',
    recordType: 'Verification',
    blurb: 'A steward or peer farmer checks the log, photos and plot against what was agreed.',
    worldExample: 'Participatory Guarantee Systems (IFOAM)',
    worldPlace: 'Peer farmers verify each other for organic certification.',
    unlock: 'Verified records can enter credit, premium and procurement markets.',
  },
];

export const pinTypeById = (id: string | undefined): PinType | undefined =>
  PIN_TYPES.find((p) => p.id === id);

export const FINANCE_STEPS = [
  {
    title: '1 · Record on the ground',
    body: 'The farmer marks a pin and records a dated photo or short video, the input log and what happened. The ambassador helps on the phone you already have.',
  },
  {
    title: '2 · Verify with consent',
    body: 'A steward checks the evidence in the field. The village sets who can see it: public, community-only, or do not map.',
  },
  {
    title: '3 · Bundle the evidence',
    body: 'Pins stack into an evidence pack: practice logs, soil notes, species records and payouts, each linked to its plot and date.',
  },
  {
    title: '4 · Finance follows proof',
    body: 'Funders pay for verified steps: microgrants and awards first, then results-based grants, premiums or carbon and biodiversity credits.',
  },
];

export interface ExampleEvent {
  id: string;
  pinType: PinTypeId;
  villageId: string;
  offsetEast: number;
  offsetNorth: number;
  title: string;
  whenLabel: string;
  markedBy: string;
  summary: string;
  howItWent: string[];
  inputs: string[];
  result: string;
  verifiedBy: string;
  financeUnlocked: string;
  photos: PracticePhoto[];
}

const journeyPhotos = (id: string): PracticePhoto[] =>
  PRACTICE_JOURNEYS.find((j) => j.id === id)?.photos ?? [];

export const EXAMPLE_EVENTS: ExampleEvent[] = [
  {
    id: 'ex-biochar-trial',
    pinType: 'trial',
    villageId: 'thungamadugula',
    offsetEast: 620,
    offsetNorth: 480,
    title: 'Biochar burn and plot application',
    whenLabel: 'Example event · loop week 5',
    markedBy: 'Farmer steward, with the Model Village Ambassador',
    summary:
      'Paddy husk and pruned branches that would have been burnt in the open are charred in a kiln drum, quenched, charged and applied to a marked plot.',
    howItWent: [
      'Collected and weighed 40 kg of husk and branchwood; logged the source.',
      'Ran a 3-hour kiln burn, quenched with water, and sieved the char.',
      'Mixed the char with compost and applied it to half a marked plot, leaving a comparison strip.',
    ],
    inputs: ['40 kg biomass', 'Kiln drum', 'Quench water', 'Compost charge'],
    result: 'Char yield recorded by weight. Soil moisture and crop colour to be compared with the untreated strip at the next field day.',
    verifiedBy: 'Peer steward checked the batch log and photos',
    financeUnlocked: 'Batch log and photos form the first carbon evidence pack for this plot.',
    photos: journeyPhotos('biochar'),
  },
  {
    id: 'ex-npm-spray',
    pinType: 'evidence',
    villageId: 'thungamadugula',
    offsetEast: -520,
    offsetNorth: 760,
    title: 'NPM spray check, before and after',
    whenLabel: 'Example event · loop week 6',
    markedBy: 'Farmer steward',
    summary:
      'Neem kernel extract is sprayed on a leafy vegetable plot. Pest counts on marked plants are taken before spraying and again three days later.',
    howItWent: [
      'Prepared neem extract and logged ingredients, water and labour.',
      'Counted pests on 5 plants before spraying; left an untreated check row.',
      'Photographed the sprayer, the leaves and the count sheet the same evening.',
    ],
    inputs: ['Neem kernel', 'Knapsack sprayer', 'Count sheet'],
    result: 'The after-count is compared with the check row before any claim is shared.',
    verifiedBy: 'Ambassador checked dates and photos with the farmer',
    financeUnlocked: 'Dated before/after evidence supports a botanical-input microgrant.',
    photos: journeyPhotos('npm'),
  },
  {
    id: 'ex-jeevamrutham',
    pinType: 'activity',
    villageId: 'zaderu',
    offsetEast: 700,
    offsetNorth: -420,
    title: 'Jeevamrutham drum, stirred daily',
    whenLabel: 'Example event · loop weeks 3 to 5',
    markedBy: 'Women’s self-help group member',
    summary:
      'A drum of jeevamrutham is mixed from dung, urine, jaggery, pulse flour, soil and water, stirred daily and applied to a marked bed.',
    howItWent: [
      'Logged each ingredient in local measures and photographed the labelled drum.',
      'Stirring was ticked off daily for ten days.',
      'Applied the mix to the marked bed and noted the crop response.',
    ],
    inputs: ['Dung and urine', 'Jaggery', 'Pulse flour', '200 L drum'],
    result: 'Fermentation dates and application dose are on record for the next comparison.',
    verifiedBy: 'Self-help group peer check',
    financeUnlocked: 'Logged preparation work counts toward the practice incentive.',
    photos: journeyPhotos('jeevamrutham'),
  },
  {
    id: 'ex-compost-bed',
    pinType: 'ecology',
    villageId: 'kothapalem',
    offsetEast: -640,
    offsetNorth: -380,
    title: 'Vermicompost bed and soil signs',
    whenLabel: 'Example event · loop week 7',
    markedBy: 'Farmer steward',
    summary:
      'A vermicompost bed is layered with crop residue and dung, turned on schedule, and checked for worms and moisture before harvest.',
    howItWent: [
      'Layered residue and dung and logged the dates.',
      'Turned the bed and recorded moisture at each visit.',
      'Photographed worms and mature compost, then weighed the harvest.',
    ],
    inputs: ['Crop residue', 'Cattle dung', 'Earthworms', 'Shade net'],
    result: 'Harvest weight is recorded; a soil sample can be taken from the treated plot.',
    verifiedBy: 'Steward visited the bed and signed the log',
    financeUnlocked: 'Soil-organic-matter evidence for a compost input credit.',
    photos: journeyPhotos('compost'),
  },
  {
    id: 'ex-seed-bank',
    pinType: 'culture',
    villageId: 'chinnayapalem',
    offsetEast: -720,
    offsetNorth: 420,
    title: 'Seed lot deposited at the community seed bank',
    whenLabel: 'Example event · harvest week',
    markedBy: 'Seed keeper',
    summary:
      'A millet seed lot is selected from healthy mother plants, dried, labelled with its local name and deposited at the community seed bank.',
    howItWent: [
      'Recorded the variety, source field and mother plants.',
      'Dried and cleaned the lot; germination was tested on a 100-seed sample.',
      'Photographed the lot, its label and the bank shelf entry.',
    ],
    inputs: ['Millet seed lot', 'Drying yard', 'Storage pots'],
    result: 'Germination count and deposit slip are filed with the lot record.',
    verifiedBy: 'Seed-bank keeper verified identity and germination',
    financeUnlocked: 'A traceable seed record supports seed-bank and agrobiodiversity grants.',
    photos: journeyPhotos('seed'),
  },
  {
    id: 'ex-consent-assembly',
    pinType: 'governance',
    villageId: 'chinnayapalem',
    offsetEast: 820,
    offsetNorth: -300,
    title: 'Consent decision recorded at the assembly',
    whenLabel: 'Example event · loop week 2',
    markedBy: 'Gram sabha facilitator, read back by the Ambassador',
    summary:
      'The assembly agrees which records can be public, which stay community-only, and which places stay off the map entirely.',
    howItWent: [
      'The three consent tiers were read out in Telugu and debated.',
      'The decision was written into the register with names and date.',
      'A copy went to the village repository; sensitive sites were left unmarked by design.',
    ],
    inputs: ['Consent register', 'Village meeting', 'Repository copy'],
    result: 'Every later pin inherits these rules. Nothing is published before the village agrees.',
    verifiedBy: 'Gram sabha minutes signed and filed',
    financeUnlocked: 'Clear consent terms let funders finance records without extraction risk.',
    photos: journeyPhotos('compost').slice(1),
  },
  {
    id: 'ex-verification-day',
    pinType: 'verification',
    villageId: 'zaderu',
    offsetEast: -780,
    offsetNorth: 340,
    title: 'Field-day verification of trial strips',
    whenLabel: 'Example event · loop week 9',
    markedBy: 'Peer farmers from two neighbouring hamlets',
    summary:
      'Farmers walk the marked trials together, compare treated and untreated strips, and sign off what the logs and photos actually show.',
    howItWent: [
      'Walked each strip with its farmer and log sheet.',
      'Compared crop stand, soil colour and pest signs side by side.',
      'Recorded disagreements as notes instead of smoothing them over.',
    ],
    inputs: ['Log sheets', 'Marked strips', 'Field-day lunch'],
    result: 'Verified strips move to the evidence pack; open questions get a re-visit date.',
    verifiedBy: 'Peer farmers signed the field-day sheet',
    financeUnlocked: 'Peer verification is the step that lets credits and premiums be paid.',
    photos: journeyPhotos('biomass'),
  },
  {
    id: 'ex-microgrant',
    pinType: 'finance',
    villageId: 'kothapalem',
    offsetEast: 760,
    offsetNorth: 520,
    title: 'Microgrant paid for residue return',
    whenLabel: 'Example event · loop week 8',
    markedBy: 'Village institution treasurer',
    summary:
      'Straw and husk that once were burnt are weighed, mulched and fed to cattle. The verified return log triggers a small practice payment.',
    howItWent: [
      'Weighed residue at the threshing floor and logged each use.',
      'Photographed mulched and bare strips for the soil comparison.',
      'The treasurer paid the incentive against the verified log and filed the receipt.',
    ],
    inputs: ['Threshing-floor scale', 'Mulch', 'Payment register'],
    result: 'Payment is linked to the pin, so the next funder can see what the money bought.',
    verifiedBy: 'Treasurer and steward countersigned the register',
    financeUnlocked: 'Early micro-payments keep farmers practising while larger credit income matures.',
    photos: journeyPhotos('biomass'),
  },
];
