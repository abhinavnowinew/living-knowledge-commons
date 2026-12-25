/* Research studies and the transition walkthrough shown on the atlas.
   Study coordinates are indicative study areas, not surveyed sites. */

export type StudyKind = 'ecology' | 'culture';

export interface ResearchSite {
  id: string;
  kind: StudyKind;
  title: string;
  place: string;
  lat: number;
  lng: number;
  finding: string;
  threat: string;
  opportunity: string;
  source: string;
  href?: string;
}

export interface TransitionStep {
  id: string;
  label: string;
  icon: 'leaf' | 'book' | 'sprout' | 'landmark' | 'refresh';
  title: string;
  place: string;
  lat: number;
  lng: number;
  zoom: number;
  body: string;
  threat: string;
  opportunity: string;
}

export const RESEARCH_SITES: ResearchSite[] = [
  {
    id: 'mammals',
    kind: 'ecology',
    title: 'Mammals of Papikonda Hills',
    place: 'Papikonda National Park · indicative park area',
    lat: 17.425,
    lng: 81.405,
    finding:
      'A 2017 survey recorded 55 mammal species in Papikonda National Park, in tropical moist and dry deciduous forest of teak, Terminalia, Pterocarpus, Madhuca and bamboo.',
    threat:
      'Habitat fragmentation, plantation and dam pressure, fire and climate stress squeeze the forest that regeneration depends on.',
    opportunity:
      'The park is a species pool next door. Village commons can protect corridors and record what moves between forest and fields.',
    source: 'Journal of Threatened Taxa (2017)',
    href: 'https://doi.org/10.11609/jott.3021.9.10.10823-10830',
  },
  {
    id: 'geophytes',
    kind: 'ecology',
    title: 'Geophytic flora of Rampachodavaram',
    place: 'Rampachodavaram Forest Division · division HQ',
    lat: 17.42,
    lng: 81.74,
    finding:
      'At least 34 geophytic plants (24 genera, 13 families) are used by tribal communities: tubers, rhizomes, bulbs and corms.',
    threat:
      'Tuber digging without tenure or records, fallow loss and forest regulation can erode these plants and the knowledge of them.',
    opportunity:
      'These are food, medicine and planting stock. A commons can record names, uses and consent together with the plants.',
    source: 'African Journal of Biomedical Research (2024)',
    href: 'https://africanjournalofbiomedicalresearch.com/index.php/AJBR/article/view/9413',
  },
  {
    id: 'ethnography',
    kind: 'culture',
    title: 'Ethnography of the agency division',
    place: 'Rampachodavaram Agency Division · indicative',
    lat: 17.48,
    lng: 81.81,
    finding:
      'Kula panchayats and village unions settle disputes and negotiate with the state, alongside the gram sabha, the Forest Rights Act and the Biological Diversity Act.',
    threat:
      'Oral history and local names go unrecorded, and data can be extracted without consent or benefit sharing.',
    opportunity:
      'Village institutions already hold the rules. The commons can work with them instead of inventing a parallel system.',
    source: 'Ethnography of tribes, Rampachodavaram Agency Division (2025)',
  },
  {
    id: 'livelihoods',
    kind: 'culture',
    title: 'Livelihoods of tribal communities',
    place: 'Northern Eastern Ghats villages · indicative',
    lat: 17.52,
    lng: 82.06,
    finding:
      'Interviews describe a forest-larder economy: bamboo, honey, gum karaya, amla, adda leaves, tubers, toddy and broom-grass alongside podu millets and pulses.',
    threat:
      'Podu fallows are shortened and plantations, dams and forest regulation press on both forest and farm.',
    opportunity:
      'Forest products, seed keeping and long fallows are already a working economy. Documentation can support rights and fair prices.',
    source: 'Down To Earth (2021)',
    href: 'https://www.downtoearth.org.in/forests/displaced-from-the-hills-livelihoods-of-tribal-communities-in-eastern-ghats-under-threat-75657',
  },
];

export const RESEARCH_THREATS = [
  { text: 'Forest fragmentation, plantation and dam pressure, fire and climate stress.', source: 'Papikonda mammals' },
  { text: 'Tuber harvest without tenure, fallow loss and forest regulation.', source: 'Geophytic flora' },
  { text: 'Unrecorded oral history, local names and seed varieties.', source: 'Agency ethnography' },
  { text: 'Shortened podu fallows and extraction without consent.', source: 'Livelihood interviews' },
];

export const RESEARCH_OPPORTUNITIES = [
  { text: '55 mammal species and bamboo-rich deciduous forest as a species pool.', source: 'Papikonda mammals' },
  { text: '34 geophytic food and medicine plants to record with their uses.', source: 'Geophytic flora' },
  { text: 'Kula panchayats, gram sabhas, FRA and biodiversity access rules.', source: 'Agency ethnography' },
  { text: 'A working forest-larder economy, seed keeping and long-fallow knowledge.', source: 'Livelihood interviews' },
];

export const TRANSITION_STEPS: TransitionStep[] = [
  {
    id: 'ecology',
    label: 'Ecology',
    icon: 'leaf',
    title: 'Start with the forest',
    place: 'Papikonda forest edge',
    lat: 17.44,
    lng: 81.45,
    zoom: 11,
    body:
      'Before a plan, read the base: forest type, species, water and the gaps in the open record. The ecology step marks what regeneration has to protect.',
    threat: 'Fragmentation, dam and plantation pressure, fire and a thin public record.',
    opportunity: '55 mammal species, geophytic plants and bamboo forest give a species pool and a baseline to build on.',
  },
  {
    id: 'culture',
    label: 'Culture',
    icon: 'book',
    title: 'Record memory with consent',
    place: 'Chaparatipalem · Zaderu',
    lat: 17.49,
    lng: 81.982,
    zoom: 13.4,
    body:
      'Local names, seed keepers, festivals and kula panchayat rules come from the people who hold them. Nothing is published before the village agrees.',
    threat: 'Unrecorded oral history, lost seed varieties and extraction without consent.',
    opportunity: 'Seed keepers, first-fruit calendars and village institutions already hold the knowledge.',
  },
  {
    id: 'farming',
    label: 'Farming',
    icon: 'sprout',
    title: 'Test on marked plots',
    place: 'Thungamadugula',
    lat: 17.545,
    lng: 82.016,
    zoom: 13.4,
    body:
      'Farmers adapt NPM, biochar, jeevamrutham, compost and seed practice on marked plots, with an ambassador documenting inputs, dates and results.',
    threat: 'Shortened fallows, seed loss and a shrinking farm labour pool.',
    opportunity: 'Podu millets and pulses, paddy-husk feedstock and long-fallow knowledge give real trial material.',
  },
  {
    id: 'institutions',
    label: 'Institutions',
    icon: 'landmark',
    title: 'Let the village decide',
    place: 'Chinnayapalem · Jaddangi',
    lat: 17.501,
    lng: 82.162,
    zoom: 13.4,
    body:
      'The gram sabha, panchayat, kula panchayat and self-help groups set consent, attribution and access rules. The school plus-code pin anchors the built record.',
    threat: 'A parallel system that bypasses village authority.',
    opportunity: 'FRA, community forest rights and the Biological Diversity Act give statutory ground for consent.',
  },
  {
    id: 'regeneration',
    label: 'Regeneration',
    icon: 'refresh',
    title: 'Return the evidence',
    place: 'Kothapalem · Bheemudupakalu',
    lat: 17.437,
    lng: 82.076,
    zoom: 13.4,
    body:
      'Proof goes back to the village plan, the repository and the cross-village exchange. Ambassadors carry the record forward after the loop.',
    threat: 'Records leaving the village and never returning.',
    opportunity: 'A village-controlled repository, four learning nodes and a repeatable four-month loop.',
  },
];
