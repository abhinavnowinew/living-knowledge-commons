import type { RecordType } from './biochar';

export interface PracticePhoto {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  creditUrl: string;
}

export interface PracticeJourney {
  id: string;
  num: string;
  name: string;
  short: string;
  summary: string;
  photos: PracticePhoto[];
  steps: { label: string; detail: string }[];
  proof: string[];
  seed: { wpId: string; recordType: RecordType };
}

/** Example cbMRV pathways for ecological practices.
 *  Photographs are open-licensed examples of farmers practising these methods,
 *  not photographs of the four model villages. */
export const PRACTICE_JOURNEYS: PracticeJourney[] = [
  {
    id: 'npm',
    num: '01',
    name: 'Non-Pesticide Management (NPM)',
    short: 'NPM · botanical pest care',
    summary:
      'Farmers replace chemical pesticides with neem kernel extract, chilli–garlic–ginger decoctions and other botanical preparations, checking pest populations before and after each spray.',
    photos: [
      {
        src: '/cbmrv/npm.jpg',
        alt: 'A farmer walking through a leafy field with a knapsack sprayer',
        caption: 'A farmer applies a foliar spray with a knapsack sprayer.',
        credit: 'Amuzujoe · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:A_farmer_spraying_his_farm.jpg',
      },
    ],
    steps: [
      { label: 'Prepare & log', detail: 'Soak neem kernel or crush chilli, garlic and ginger; record ingredients, quantity, water and labour.' },
      { label: 'Mark the plot', detail: 'Note the field, crop, pest and treated strip; leave an untreated check row.' },
      { label: 'Spray & observe', detail: 'Apply at the recorded dose and time; count pests on 5 plants × 10 leaves before and after.' },
      { label: 'Photograph proof', detail: 'Photograph the preparation, sprayer and affected leaves; tag the plot and date.' },
      { label: 'Verify & share', detail: 'A peer steward checks the count sheet; the village decides who can see the record.' },
    ],
    proof: ['Input & dose log', 'Dated photo', 'Pest count before/after', 'Untreated check row', 'Steward verification'],
    seed: { wpId: 'wp2', recordType: 'Experiment' },
  },
  {
    id: 'biochar',
    num: '02',
    name: 'Biochar',
    short: 'Biochar · carbon & soil',
    summary:
      'Biomass that would be burnt or left to rot is pyrolysed in a low-smoke kiln, quenched, charged with compost or jeevamrutham and applied to a marked plot.',
    photos: [
      {
        src: '/cbmrv/biochar-kiln.jpg',
        alt: 'A Kontiki kiln with burning woody biomass during biochar production',
        caption: 'A Kontiki kiln during pyrolysis.',
        credit: 'Tim Brunauer, GIZ · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Kontiki_kiln.jpg',
      },
      {
        src: '/cbmrv/biochar-apply.jpg',
        alt: 'A farmer broadcasting biochar onto a vegetable bed',
        caption: 'Charged biochar is applied to a marked bed.',
        credit: 'GIZ / Tim Brunauer · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Biochar_Application.jpg',
      },
    ],
    steps: [
      { label: 'Collect & weigh', detail: 'Record biomass source (paddy husk, pruned branches, stover), weight and moisture.' },
      { label: 'Char & quench', detail: 'Log kiln type, burn time, flame and smoke behaviour, quenching water and char yield.' },
      { label: 'Charge & apply', detail: 'Mix char with compost or jeevamrutham; record dose and plot, leaving a comparison strip.' },
      { label: 'Photograph proof', detail: 'Photograph the batch, kiln, char and application; tag batch and date.' },
      { label: 'Verify & compare', detail: 'Steward checks weight, photos and crop response; the record links to soil and yield notes.' },
    ],
    proof: ['Biomass weight', 'Kiln & batch ID', 'Quench & yield photo', 'Dose per plot', 'Comparison strip'],
    seed: { wpId: 'wp2', recordType: 'Experiment' },
  },
  {
    id: 'seed',
    num: '03',
    name: 'Seed',
    short: 'Seed · local varieties',
    summary:
      'Farmers select, treat, store and exchange their own seed. Community seed banks keep local varieties alive and traceable from mother plant to sown field.',
    photos: [
      {
        src: '/cbmrv/seed-sowing.jpg',
        alt: 'Two women farmers hand-sowing seed in a prepared field',
        caption: 'Women farmers hand-sowing in Raichur, Karnataka.',
        credit: 'Vraj Acharya, WELL Labs · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Women_Farmers_Sowing_in_Karnataka,_India.jpg',
      },
      {
        src: '/cbmrv/seed-bank.jpg',
        alt: 'Community seed bank room with labelled pots of seed and hanging seed cobs',
        caption: 'A community seed bank in Palghar, Maharashtra.',
        credit: 'MGB CEE · CC BY-SA 4.0',
        creditUrl:
          'https://commons.wikimedia.org/wiki/File:%E0%A4%B8%E0%A4%BE%E0%A4%AE%E0%A5%81%E0%A4%A6%E0%A4%BE%E0%A4%AF%E0%A4%BF%E0%A4%95_%E0%A4%AC%E0%A5%80%E0%A4%9C_%E0%A4%AC%E0%A4%81%E0%A4%95_Community_seed_bank.jpg',
      },
    ],
    steps: [
      { label: 'Select & document', detail: 'Choose healthy mother plants; record variety, source, season and seed quantity.' },
      { label: 'Treat & store', detail: 'Log seed treatment, drying days, storage pot or bag and pest checks in store.' },
      { label: 'Sow & mark', detail: 'Record sowing date, plot, spacing and seed rate; mark the mother block.' },
      { label: 'Photograph proof', detail: 'Photograph the seed lot, label, nursery or field and mother plants with date.' },
      { label: 'Verify & bank', detail: 'A steward checks germination and identity; sample and record join the community seed bank.' },
    ],
    proof: ['Variety & source label', 'Seed-lot photo', 'Sowing & plot record', 'Germination count', 'Seed-bank deposit slip'],
    seed: { wpId: 'wp2', recordType: 'Activity' },
  },
  {
    id: 'jeevamrutham',
    num: '04',
    name: 'Jeevamrutham',
    short: 'Jeevamrutham · microbial boost',
    summary:
      'A fermented mix of cow dung, cow urine, jaggery, pulse flour, soil and water is stirred daily and applied to soil and crops to feed microbial life.',
    photos: [
      {
        src: '/cbmrv/jeevamrutham.jpg',
        alt: 'A farmer stirring a drum of jeevamrutham with a wooden stick beside blue drums',
        caption: 'Stirring jeevamrutham in a drum.',
        credit: 'Param6102 · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Making_of_organic_medicine.jpg',
      },
    ],
    steps: [
      { label: 'Gather & log', detail: 'Record cow dung, urine, jaggery, pulse flour, soil and water using local measures.' },
      { label: 'Mix & ferment', detail: 'Log drum size, mixing date, daily stirring and shade; photograph the drum and label.' },
      { label: 'Apply & mark', detail: 'Record dose, plot, irrigation or soil-drench method and a comparison strip.' },
      { label: 'Observe response', detail: 'Note crop colour, pest or disease, soil smell and earthworms at fixed days.' },
      { label: 'Verify & share', detail: 'A peer steward checks the log and photos; the village decides visibility.' },
    ],
    proof: ['Ingredient log', 'Fermentation dates', 'Drum & label photo', 'Dose per plot', 'Crop response note'],
    seed: { wpId: 'wp2', recordType: 'Activity' },
  },
  {
    id: 'compost',
    num: '05',
    name: 'Compost & vermicompost',
    short: 'Compost · soil organic matter',
    summary:
      'Crop residue, cattle dung and kitchen waste are layered into compost pits or vermicompost beds, turning farm waste into soil organic matter.',
    photos: [
      {
        src: '/cbmrv/compost-farmers.jpg',
        alt: 'Two women preparing compost in a farm compost pit, one carrying a basin on her head',
        caption: 'Preparing compost in a farm pit.',
        credit: 'V.M.BHOOMIKA · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:%E0%B2%97%E0%B3%8A%E0%B2%AC%E0%B3%8D%E0%B2%AC%E0%B2%B0_%E0%B2%A4%E0%B2%AF%E0%B2%BE%E0%B2%B0%E0%B2%BF.jpg',
      },
      {
        src: '/cbmrv/compost-training.jpg',
        alt: 'A farmer in gloves demonstrating co-composting to a group of trainees',
        caption: 'Farmer training on co-composting, Devanahalli.',
        credit: 'CDD India · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Training_to_farmers_on_Co-composting,_Devanahalli,_Bengaluru.jpg',
      },
    ],
    steps: [
      { label: 'Sort & layer', detail: 'Record biomass, dung and bedding; note layering dates and moisture.' },
      { label: 'Build & tend', detail: 'Log turning schedule, moisture, temperature and worm introduction.' },
      { label: 'Harvest & apply', detail: 'Record compost quantity, maturity signs, plot and dose.' },
      { label: 'Photograph proof', detail: 'Photograph layers, worm activity, mature compost and application.' },
      { label: 'Verify & sample', detail: 'A steward checks the pit or bed; a sample can go for soil or nutrient testing.' },
    ],
    proof: ['Biomass & dung log', 'Turning & moisture dates', 'Worm activity photo', 'Harvest weight', 'Application plot'],
    seed: { wpId: 'wp2', recordType: 'Activity' },
  },
  {
    id: 'biomass',
    num: '06',
    name: 'Biomass & circular return',
    short: 'Biomass · soil cover & circularity',
    summary:
      'Straw, husk, stover and cattle dung stay in the farm cycle — as mulch, cattle feed, bedding and manure — rather than being burnt.',
    photos: [
      {
        src: '/cbmrv/biomass-threshing.jpg',
        alt: 'A farmer threshing grain with cattle in the Eastern Ghats, with a straw stack behind',
        caption: 'Manual threshing in the Eastern Ghats.',
        credit: 'Drashokk · CC BY-SA 4.0',
        creditUrl: 'https://commons.wikimedia.org/wiki/File:Manual_threshing_01.jpg',
      },
    ],
    steps: [
      { label: 'Record harvest', detail: 'Log grain, straw, husk and stover quantities from a marked plot or threshing floor.' },
      { label: 'Track each use', detail: 'Note how much is mulched, fed to cattle, used as bedding or returned as manure.' },
      { label: 'Observe soil', detail: 'Record soil colour, moisture, crusting and earthworm counts in mulched versus bare strips.' },
      { label: 'Photograph proof', detail: 'Photograph threshing, mulch, cattle and soil; tag dates and plot.' },
      { label: 'Verify & learn', detail: 'A steward verifies the return cycle; lessons go to the village exchange.' },
    ],
    proof: ['Residue quantity', 'Use & return log', 'Mulch & soil photo', 'Moisture & earthworm count', 'Exchange note'],
    seed: { wpId: 'wp2', recordType: 'Activity' },
  },
];
