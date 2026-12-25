/* =========================================================
   Democratising Biochar — modular dMRV knowledge platform
   Content follows the partner brief; costing is untouched.
   ========================================================= */

export type ConsentLevel = 'public' | 'community' | 'private';

export const RECORD_TYPES = [
  'Gap',
  'Map',
  'Proposal',
  'Experiment',
  'Activity',
  'Evidence',
  'Verification',
  'Learning',
  'Incentive',
  'Governance',
] as const;
export type RecordType = (typeof RECORD_TYPES)[number];

export const KNOWLEDGE_FORMS = [
  'Experiential',
  'Traditional',
  'Scientific',
  'Practical',
  'Experimental',
  'Institutional',
  'Market',
] as const;
export type KnowledgeForm = (typeof KNOWLEDGE_FORMS)[number];

/* The brief names eight capital stocks but lists seven words; human capital is
   included as the eighth tag so every value flow has a home. */
export const CAPITAL_STOCKS = [
  { name: 'Natural', hint: 'Soil, water, biomass, biodiversity' },
  { name: 'Social', hint: 'Trust, networks, collective action' },
  { name: 'Cultural', hint: 'Language, ritual, local knowledge' },
  { name: 'Physical', hint: 'Tools, kilns, plots, infrastructure' },
  { name: 'Financial', hint: 'Income, savings, grants, credit' },
  { name: 'Institutional', hint: 'Panchayat, SHGs, rules, partners' },
  { name: 'Human', hint: 'Skills, health, labour, confidence' },
  { name: 'Inspiration', hint: 'Motivation, hope, appetite to try' },
] as const;

export const CONSENT_LEVELS: {
  id: ConsentLevel;
  label: string;
  short: string;
  description: string;
}[] = [
  {
    id: 'public',
    label: 'Public record',
    short: 'Public',
    description: 'May appear on public maps and be shared with attribution.',
  },
  {
    id: 'community',
    label: 'Community-only',
    short: 'Community',
    description: 'For the village and its stewards; not for public release.',
  },
  {
    id: 'private',
    label: 'Do not map',
    short: 'Do not map',
    description: 'Kept for review only. Never pinned on a public map.',
  },
];

export const consentMeta = (id: ConsentLevel) => CONSENT_LEVELS.find((c) => c.id === id) ?? CONSENT_LEVELS[0];

/* ---------- strategic shift ---------- */

export const STRATEGIC_SHIFT = [
  {
    oldLabel: 'Top-down tech',
    oldText: 'Programme selects fixed interventions.',
    newLabel: 'Gap-driven',
    newText: 'Farmers identify soil or biomass gaps.',
  },
  {
    oldLabel: 'Isolated sites',
    oldText: 'Activity stays inside Model Villages.',
    newLabel: 'Networked nodes',
    newText: 'Surrounding hamlets join every trial.',
  },
  {
    oldLabel: 'One-way data',
    oldText: 'Communities supply raw numbers only.',
    newLabel: 'Shared ownership',
    newText: 'Communities govern data and results.',
  },
];

/* ---------- five connected dMRV modules ---------- */

export interface DmrvModule {
  id: string;
  num: number;
  name: string;
  blurb: string;
  icon: 'flask' | 'award' | 'notebook' | 'signpost' | 'scale';
  wps: string[];
  primaryWp: string;
  suggestedRecord: RecordType;
  cta: string;
}

export const DMRV_MODULES: DmrvModule[] = [
  {
    id: 'experimentation',
    num: 1,
    name: 'Experimentation',
    blurb: 'Farmer-led local trials.',
    icon: 'flask',
    wps: ['wp2', 'wp7'],
    primaryWp: 'wp2',
    suggestedRecord: 'Experiment',
    cta: 'Log a trial note',
  },
  {
    id: 'incentives',
    num: 2,
    name: 'Incentives',
    blurb: 'Microgrants and peer awards.',
    icon: 'award',
    wps: ['wp3'],
    primaryWp: 'wp3',
    suggestedRecord: 'Incentive',
    cta: 'Recognise a contribution',
  },
  {
    id: 'documentation',
    num: 3,
    name: 'Documentation',
    blurb: 'Multi-format evidence capture.',
    icon: 'notebook',
    wps: ['wp1', 'wp4'],
    primaryWp: 'wp4',
    suggestedRecord: 'Evidence',
    cta: 'Record evidence',
  },
  {
    id: 'access',
    num: 4,
    name: 'Physical & digital access',
    blurb: 'Market stalls, signs, mobile maps.',
    icon: 'signpost',
    wps: ['wp5'],
    primaryWp: 'wp5',
    suggestedRecord: 'Activity',
    cta: 'Note what you met',
  },
  {
    id: 'governance',
    num: 5,
    name: 'Governance',
    blurb: 'User agency, revocable community consent.',
    icon: 'scale',
    wps: ['wp6'],
    primaryWp: 'wp6',
    suggestedRecord: 'Governance',
    cta: 'Raise a consent note',
  },
];

/* ---------- how this powers biochar ---------- */

export const BIOCHAR_POWERS = [
  {
    icon: 'biomass',
    title: 'Biomass mapping',
    body: 'Identifies local feedstock gaps and seasonal supply. Activating eyes on the ground.',
  },
  {
    icon: 'shield',
    title: 'Safe trials',
    body: 'Supervised biochar plots and soil improvement tests. Adding rigour to the process.',
  },
  {
    icon: 'evidence',
    title: 'Audit-ready evidence',
    body: 'Links field photos, measurements and verification. Plugs into eco-credits.',
  },
  {
    icon: 'adoption',
    title: 'Farmer adoption',
    body: 'Rewards learning, experimentation and open replication. Incentivising innovation.',
  },
];

/* ---------- pedagogy ---------- */

export const PEDAGOGY = [
  {
    title: 'Hands-on',
    body: 'Learning by doing. Hands first, head follows.',
  },
  {
    title: 'Social learning',
    body: 'Peers are the reference and the inspiration.',
  },
  {
    title: 'Identity',
    body: 'Habits become part of who we are.',
  },
  {
    title: 'Evolution',
    body: 'Collective intelligence allows novelty and continuous improvement. Biochar is the entry point to many more domains of learning and innovation.',
  },
];

/* ---------- continuous workflow ---------- */

export const LEARNING_LOOP = [
  { step: 'Map', body: 'Locate gaps.', wps: ['WP1', 'WP6'] },
  { step: 'Experiment', body: 'Co-design tests.', wps: ['WP2', 'WP7'] },
  { step: 'Document', body: 'Capture evidence.', wps: ['WP1', 'WP4'] },
  { step: 'Verify', body: 'Assess results.', wps: ['WP2', 'WP4', 'WP6'] },
  { step: 'Motivate', body: 'Share and reward.', wps: ['WP3'] },
  { step: 'Govern', body: 'Consent and scale.', wps: ['WP6', 'WP7'] },
];

/* ---------- physical & digital access ---------- */

export const ACCESS_CHANNELS = [
  { icon: 'store', title: 'Market pop-ups', body: 'Weekly biochar demos.' },
  { icon: 'qr', title: 'Site signboards', body: 'Scannable trial records.' },
  { icon: 'headphones', title: 'Travelling kits', body: 'Short audio guides.' },
  { icon: 'smartphone', title: 'Mobile maps', body: 'Local experiment directory.' },
];

/* ---------- user journeys for each work package ---------- */

export interface JourneyStep {
  actor: string;
  title: string;
  detail: string;
  record: string;
}

export interface WpJourney {
  wpId: string;
  dmrvRole: string;
  actors: string[];
  prompt: string;
  suggestedRecord: RecordType;
  steps: JourneyStep[];
}

export const WP_JOURNEYS: Record<string, WpJourney> = {
  wp1: {
    wpId: 'wp1',
    dmrvRole:
      'Map — locate feedstock, soil and biomass gaps. This is where eyes on the ground become a record.',
    actors: ['Farmers', 'Knowledge stewards', 'Mapping circle', 'Gram sabha'],
    prompt:
      'What gap did you notice? e.g. unused paddy husk near the threshing floor, a low-carbon patch by the culvert, or a seasonal biomass shortage.',
    suggestedRecord: 'Gap',
    steps: [
      {
        actor: 'Farmer',
        title: 'Spots a gap',
        detail:
          'Notices a soil or biomass gap while walking the field and marks it on the field sheet or tells a steward.',
        record: 'Gap',
      },
      {
        actor: 'Knowledge steward',
        title: 'Captures the point',
        detail:
          'Adds the approximate location, photo, local name and season, and flags any sensitive place as do-not-map.',
        record: 'Gap · Map',
      },
      {
        actor: 'Mapping circle',
        title: 'Verifies together',
        detail:
          'Walks the draft map, corrects boundaries, names what is missing and ranks the three gaps that matter most.',
        record: 'Verification',
      },
      {
        actor: 'Gram sabha',
        title: 'Approves the layer',
        detail:
          'Reviews what may be shown publicly, which consent tier applies and who holds the map.',
        record: 'Governance',
      },
      {
        actor: 'Commons',
        title: 'Releases the gap layer',
        detail:
          'Publishes the verified layer with local names and seasonal notes so trials and partners can act on it.',
        record: 'Map · Learning',
      },
    ],
  },
  wp2: {
    wpId: 'wp2',
    dmrvRole:
      'Experiment — co-design farmer-led biochar and soil trials, and record what actually happens in the field.',
    actors: ['Farmers', 'Trial stewards', 'Facilitators', 'Peer reviewers'],
    prompt:
      'What did you try or see in a trial? e.g. biochar dose, feedstock, plot size, application date, soil colour, yield, or a problem you hit.',
    suggestedRecord: 'Experiment',
    steps: [
      {
        actor: 'Farmer',
        title: 'Brings a local practice',
        detail:
          'Shares what is already being tried — biochar, Jeevamrutha, vermicompost — and which biomass is available locally.',
        record: 'Learning',
      },
      {
        actor: 'Farmer + facilitator',
        title: 'Co-designs the trial',
        detail:
          'Agree the question, plot, feedstock, dose and what “working” means. One page, in the local language.',
        record: 'Proposal · Experiment',
      },
      {
        actor: 'Trial steward',
        title: 'Runs and records the trial',
        detail:
          'Applies the practice and notes dates, quantities, photos and rainfall each week on a simple observation card.',
        record: 'Experiment · Activity · Evidence',
      },
      {
        actor: 'Peer farmers',
        title: 'Reviews in the field',
        detail:
          'Compares plots, soil, yields and costs at a field day; records what worked and what did not.',
        record: 'Evidence · Verification',
      },
      {
        actor: 'Agronomic reviewer',
        title: 'Verifies and refines',
        detail:
          'Checks the evidence trail, signs off the result and turns it into a protocol for the next season.',
        record: 'Verification · Learning',
      },
    ],
  },
  wp3: {
    wpId: 'wp3',
    dmrvRole:
      'Motivate — reward learning, evidence and sharing, and keep the incentives fair across the village.',
    actors: ['Village circle', 'Peer groups', 'Micro-grant panel', 'Fairness circle'],
    prompt:
      'Who contributed, what did they do, or what incentive would help? e.g. a farmer hosted a biochar demo, or a steward verified five observations.',
    suggestedRecord: 'Incentive',
    steps: [
      {
        actor: 'Village circle',
        title: 'Defines recognition',
        detail:
          'Decides what recognition means locally: public thanks, a seed gift, a named award, or a story recorded in the commons.',
        record: 'Governance',
      },
      {
        actor: 'Farmer / steward',
        title: 'Logs a contribution',
        detail:
          'Adds an observation, hosts a demo or verifies a trial. The contribution stays linked to its record.',
        record: 'Activity · Learning',
      },
      {
        actor: 'Peer group',
        title: 'Nominates peers',
        detail:
          'Farmers and stewards nominate each other for recognition and small innovation grants.',
        record: 'Incentive',
      },
      {
        actor: 'Micro-grant panel',
        title: 'Awards and mentors',
        detail:
          'Releases small grants with a mentor, and records progress against the trial or idea.',
        record: 'Incentive · Activity',
      },
      {
        actor: 'Fairness circle',
        title: 'Checks who is missing',
        detail:
          'Reviews who received what and asks whether women, landless households, elders and youth are being heard.',
        record: 'Governance',
      },
    ],
  },
  wp4: {
    wpId: 'wp4',
    dmrvRole:
      'Document — capture multi-format evidence (text, photos, audio, oral knowledge, local names) with consent and ownership attached.',
    actors: ['Elders & practitioners', 'Knowledge stewards', 'Community reviewers', 'Repository admins'],
    prompt:
      'What should be recorded? e.g. a local name for a practice, an elder’s explanation of biochar, a photo of a trial plot, or a seasonal indicator.',
    suggestedRecord: 'Evidence',
    steps: [
      {
        actor: 'Farmer / elder',
        title: 'Shares what they know',
        detail:
          'Shows a practice, seed, place or story, and decides how it may be used and how they want to be credited.',
        record: 'Learning',
      },
      {
        actor: 'Knowledge steward',
        title: 'Records and tags',
        detail:
          'Captures text, photo or audio; tags local name, season, knowledge form and capital stocks.',
        record: 'Evidence · Learning',
      },
      {
        actor: 'Community reviewer',
        title: 'Checks before sharing',
        detail:
          'Reviews wording, translation, attribution and consent tier, and corrects anything that is wrong.',
        record: 'Verification · Governance',
      },
      {
        actor: 'Repository admin',
        title: 'Stores with consent flags',
        detail:
          'Files the record under public, community-only or do-not-map access. The village holds the administrator keys.',
        record: 'Map · Learning',
      },
      {
        actor: 'Steward',
        title: 'Tests retrieval',
        detail:
          'A villager must be able to find, understand and reuse the knowledge. If not, the record is reworked.',
        record: 'Learning · Verification',
      },
    ],
  },
  wp5: {
    wpId: 'wp5',
    dmrvRole:
      'Access — put the evidence where people already meet it: signboards, phones, market stalls and travelling audio kits.',
    actors: ['Residents & passers-by', 'Stall stewards', 'Travelling facilitators', 'Map users'],
    prompt:
      'What did you encounter? e.g. a signboard you scanned, a question at the market pop-up, a hamlet that needs a travelling kit, or a map layer you could not find.',
    suggestedRecord: 'Activity',
    steps: [
      {
        actor: 'Farmer / resident',
        title: 'Meets the commons',
        detail:
          'Scans a QR sign, opens the mobile map or stops at a market pop-up. Audio and icons work for low literacy.',
        record: 'Learning',
      },
      {
        actor: 'Stall steward',
        title: 'Demonstrates and explains',
        detail:
          'Runs the weekly biochar demo. The stall and the signboard carry the same record ID, so a scan matches what was seen.',
        record: 'Activity · Evidence',
      },
      {
        actor: 'Travelling facilitator',
        title: 'Reaches the hamlet',
        detail:
          'Carries audio guides, field cards and offline forms to spoke hamlets, then syncs the notes at the hub.',
        record: 'Activity · Evidence',
      },
      {
        actor: 'Mobile map user',
        title: 'Finds local experiments',
        detail:
          'Searches the directory of local trials. Only consented records appear; community-only records stay behind a login.',
        record: 'Map',
      },
      {
        actor: 'Facilitator',
        title: 'Feeds questions back',
        detail:
          'What people ask at the stall shapes the next trial, signboard and record template.',
        record: 'Learning · Proposal',
      },
    ],
  },
  wp6: {
    wpId: 'wp6',
    dmrvRole:
      'Govern — consent, ownership, attribution, access and grievance rules hold the whole platform together.',
    actors: ['Gram sabha', 'Knowledge holders', 'Stewards & verifiers', 'Independent reviewer'],
    prompt:
      'What needs a governance decision? e.g. a consent question, a request to withdraw a record, an attribution dispute, or a new access rule.',
    suggestedRecord: 'Governance',
    steps: [
      {
        actor: 'Village assembly',
        title: 'Sets the rules',
        detail:
          'Co-drafts what may be recorded, who owns it, how it is shared and how consent can be withdrawn.',
        record: 'Governance',
      },
      {
        actor: 'Knowledge holder',
        title: 'Chooses consent',
        detail:
          'Selects public, community-only or do-not-map, and can change or revoke that choice at any time.',
        record: 'Governance',
      },
      {
        actor: 'Steward / verifier',
        title: 'Applies access rules',
        detail:
          'Assigns attribution, shares only at the allowed tier and logs who accessed or used a record.',
        record: 'Verification',
      },
      {
        actor: 'Review circle',
        title: 'Hears grievances',
        detail:
          'Any dispute about use, attribution or removal goes to a named reviewer and is resolved transparently.',
        record: 'Governance',
      },
      {
        actor: 'Independent reviewer',
        title: 'Publishes a learning note',
        detail:
          'Records what was approved, what was refused and why, feeding the next review cycle.',
        record: 'Verification · Learning',
      },
    ],
  },
  wp7: {
    wpId: 'wp7',
    dmrvRole:
      'Scale — run one full cycle across the four hubs, train the people who hold it, test the evidence chain and hand it over.',
    actors: ['Village hub teams', 'Trained stewards', 'Community reviewers', 'Partners & new nodes'],
    prompt:
      'What did the pilot teach? e.g. a step that was confusing, an offline form that failed, a training gap, or something worth replicating in another hamlet.',
    suggestedRecord: 'Activity',
    steps: [
      {
        actor: 'Village hub',
        title: 'Runs a full trial cycle',
        detail:
          'Farmers, stewards and village institutions use the modules together for one season.',
        record: 'Experiment · Activity',
      },
      {
        actor: 'Trained facilitator',
        title: 'Coaches in the field',
        detail:
          'Onboards two stewards per village and tests offline forms, signs and market pop-ups in real conditions.',
        record: 'Activity · Learning',
      },
      {
        actor: 'Community reviewers',
        title: 'Reviews and reworks',
        detail:
          'A feedback circle names what was confusing, unfair or missing; a paid rework sprint fixes it.',
        record: 'Verification · Governance',
      },
      {
        actor: 'Hub & partners',
        title: 'Traces the evidence chain',
        detail:
          'Follows one observation from gap to verification to incentive and checks that it is audit-ready.',
        record: 'Evidence · Verification',
      },
      {
        actor: 'Replication hub',
        title: 'Hands over the kit',
        detail:
          'Publishes the replication guide, supports neighbouring hamlets and invites new nodes into the learning network.',
        record: 'Proposal · Learning',
      },
    ],
  },
};
