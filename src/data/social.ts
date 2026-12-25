import type { PinTypeId } from './events';

/* Social interactions people use to exchange knowledge and experiment
   together, mapped to evidence pins, plus specialist ambassador domains.
   Each interaction points at an example event pin on the atlas. */

export interface SocialInteraction {
  id: string;
  label: string;
  exampleId: string;
  who: string;
  exchange: string;
  together: string;
  evidence: string;
  skills: string[];
}

export const SOCIAL_FLOW = [
  { title: 'Meet', body: 'Gather at the field, seed bank, kiln or assembly place.' },
  { title: 'Exchange knowledge', body: 'Share names, seasons, recipes, counts and stories.' },
  { title: 'Experiment together', body: 'Lay out a marked trial with a comparison strip.' },
  { title: 'Record evidence', body: 'Photo or short video, input log and date on the pin.' },
  { title: 'Verify together', body: 'Peers walk the plot and check the record against the field.' },
  { title: 'Decide & pay', body: 'The village consents; incentives and finance follow proof.' },
  { title: 'Share back', body: 'Lessons return to the exchange and the next season’s plan.' },
];

export const SOCIAL_INTERACTIONS: SocialInteraction[] = [
  {
    id: 'dialogue',
    label: 'Knowledge dialogue',
    exampleId: 'ex-seed-bank',
    who: 'Elders, seed keepers, youth and the culture ambassador, sitting in a circle.',
    exchange: 'Local plant and seed names, first-fruit customs, festival dates and the stories behind a variety.',
    together: 'They record a consented oral note and pin the seed lot it describes.',
    evidence: 'Seed-lot label, mother-plant photo and the story note, each under the village’s consent tier.',
    skills: ['Listening and consent', 'Local naming', 'Seed selection'],
  },
  {
    id: 'fieldday',
    label: 'Farmer field day',
    exampleId: 'ex-verification-day',
    who: 'Peer farmers from neighbouring hamlets, walking plot to plot.',
    exchange: 'What worked, what failed, and what the comparison strips actually show.',
    together: 'They compare treated and untreated strips side by side and sign the field-day sheet.',
    evidence: 'Verification pin with dated strip photos and the signed sheet.',
    skills: ['Plot comparison', 'Honest recording', 'Peer teaching'],
  },
  {
    id: 'seedswap',
    label: 'Seed selection & swap',
    exampleId: 'ex-seed-bank',
    who: 'Seed keepers and households exchanging lots at the bank.',
    exchange: 'Varieties, germination results, sowing dates and storage practice.',
    together: 'They test germination, label each lot and deposit a sample.',
    evidence: 'Seed register entry, lot photo and germination count on the culture pin.',
    skills: ['Germination testing', 'Seed storage', 'Variety tracking'],
  },
  {
    id: 'making',
    label: 'Making biochar & compost',
    exampleId: 'ex-biochar-trial',
    who: 'Work teams sharing labour at the kiln drum and compost beds.',
    exchange: 'Feedstock choices, burn behaviour, moisture turns and worm care.',
    together: 'They run the burn or turn the bed together and weigh the output.',
    evidence: 'Batch log, kiln and application photos, and the trial pin’s dose record.',
    skills: ['Kiln operation', 'Compost turning', 'Weighing and logging'],
  },
  {
    id: 'soilreading',
    label: 'Reading soil & pests',
    exampleId: 'ex-npm-spray',
    who: 'Farmers with the ethnobotany and entomology ambassadors.',
    exchange: 'Pest counts, pollinator visits, soil smell, colour, moisture and earthworms.',
    together: 'They count on marked plants, spray a test strip and re-count together.',
    evidence: 'Before/after counts with dated photos on the evidence pin.',
    skills: ['Pest counting', 'Insect identification', 'Soil signs'],
  },
  {
    id: 'assembly',
    label: 'Consent assembly',
    exampleId: 'ex-consent-assembly',
    who: 'Gram sabha and kula panchayat members, read back by the ambassador.',
    exchange: 'Access rules, attribution, which places stay off the map, and grievances.',
    together: 'They decide the tiers, write the register and file a copy in the repository.',
    evidence: 'Governance pin linked to the signed register photo.',
    skills: ['Facilitation', 'Record keeping', 'Rights literacy'],
  },
  {
    id: 'market',
    label: 'Shandy & market exchange',
    exampleId: 'ex-microgrant',
    who: 'Farmers, buyers and the institutions-and-finance ambassador at the weekly shandy.',
    exchange: 'Produce quality, residue value, seed demand and fair prices.',
    together: 'They weigh, grade and record the sale or incentive payment on the spot.',
    evidence: 'Finance pin with the weighed quantity and payment receipt note.',
    skills: ['Grading and weighing', 'Price negotiation', 'Receipts'],
  },
  {
    id: 'mediaclub',
    label: 'Youth media & map club',
    exampleId: 'ex-jeevamrutham',
    who: 'Young phone holders with the media-and-data ambassador.',
    exchange: 'Framing a photo, filming a 20-second clip, dropping a GPS pin and choosing consent.',
    together: 'They document a neighbour’s practice and upload it with the farmer present.',
    evidence: 'Video evidence pin at the device location, reviewed with the farmer.',
    skills: ['Phone photography', 'Short video', 'Map pins and consent'],
  },
];

export interface AmbassadorDomain {
  id: string;
  label: string;
  pinType: PinTypeId;
  mandate: string;
  skills: string[];
  evidence: string;
  portfolio: string;
}

export const AMBASSADOR_DOMAINS: AmbassadorDomain[] = [
  {
    id: 'ethnobotany',
    label: 'Ethnobotany ambassador',
    pinType: 'ecology',
    mandate: 'Plants people use: tubers, leaves, medicines, fodder and forest foods.',
    skills: ['Plant identification', 'Local-name recording', 'Herbarium photos', 'Safe-use notes'],
    evidence: 'Ecology pins with plant photos, local names and uses the village approves.',
    portfolio: 'A consent-checked illustrated plant list for the village repository.',
  },
  {
    id: 'entomology',
    label: 'Entomology ambassador',
    pinType: 'evidence',
    mandate: 'Insects that help or harm: pollinators, pests and their natural enemies.',
    skills: ['Insect identification', 'Pest counting', 'Pollinator watches', 'Simple specimen photos'],
    evidence: 'Evidence pins pairing insect photos with before/after pest counts.',
    portfolio: 'A seasonal pollinator album and pest log that NPM decisions rely on.',
  },
  {
    id: 'soil',
    label: 'Soil & biochar ambassador',
    pinType: 'trial',
    mandate: 'Soil-improving trials: biochar, compost, jeevamrutham and mulch.',
    skills: ['Kiln operation', 'Soil-moisture checks', 'Comparison strips', 'Batch weighing'],
    evidence: 'Trial pins with batch logs, dose records and strip comparisons.',
    portfolio: 'A trial album and soil notebook per plot, ready for carbon evidence.',
  },
  {
    id: 'water',
    label: 'Water & weather ambassador',
    pinType: 'ecology',
    mandate: 'Rain, streams, soil moisture and the seasonal calendar.',
    skills: ['Rain-gauge reading', 'Stream-sign recording', 'Moisture checks', 'Season calendars'],
    evidence: 'Ecology pins tying rainfall and moisture notes to dated plot photos.',
    portfolio: 'A rainfall and moisture diary the whole village plans sowing by.',
  },
  {
    id: 'seedpodu',
    label: 'Seed & podu ambassador',
    pinType: 'culture',
    mandate: 'Seed keeping and podu farming on long fallows.',
    skills: ['Mother-plant selection', 'Germination testing', 'Fallow reading', 'Seed storage'],
    evidence: 'Culture pins with seed-lot labels, germination counts and sowing records.',
    portfolio: 'A seed register and fallow map held by the community seed bank.',
  },
  {
    id: 'oralhistory',
    label: 'Culture & oral-history ambassador',
    pinType: 'culture',
    mandate: 'Stories, songs, festivals and place histories, under community labels.',
    skills: ['Consented audio notes', 'Translation checks', 'Access labelling', 'Interview care'],
    evidence: 'Culture pins whose records carry the village’s own access and attribution labels.',
    portfolio: 'A village story archive that stays under village control.',
  },
  {
    id: 'media',
    label: 'Media & data ambassador',
    pinType: 'evidence',
    mandate: 'Photo and video evidence, GPS pins and consent tiers on every record.',
    skills: ['Phone photography', '20-second video evidence', 'GPS pinning', 'Consent checks'],
    evidence: 'Evidence pins recorded at the device location with the farmer present.',
    portfolio: 'A credited evidence library the repository and funders can audit.',
  },
  {
    id: 'institutions',
    label: 'Institutions & finance ambassador',
    pinType: 'finance',
    mandate: 'Assemblies, registers, microgrants and verification records.',
    skills: ['Minute writing', 'Receipt records', 'Verification scheduling', 'Grievance logging'],
    evidence: 'Governance and finance pins linking decisions to payments and proof.',
    portfolio: 'A decision-and-payout register each funder can trace pin by pin.',
  },
];
