/* Site-wide language toggle (English / Telugu / Odia).
   A dictionary-driven DOM translator: English source strings are stored
   per text node and swapped for Telugu or Odia equivalents, including
   content added later (popups, cards) via a MutationObserver in App. */

export type Lang = 'en' | 'te' | 'od';

interface Entry {
  te: string;
  od: string;
}

const e = (te: string, od: string): Entry => ({ te, od });

export const LANG_LABELS: Record<Lang, string> = {
  en: 'EN',
  te: 'తెలుగు',
  od: 'ଓଡ଼ିଆ',
};

export const DICT: Record<string, Entry> = {
  'Skip to the atlas': e('అట్లాస్‌కు వెళ్లు', 'ଆଟଲାସକୁ ଯାଅ'),
  'Raddis Regenerative Hub · Model village proposal': e(
    'రడ్డిస్ పునరుజ్జీవన హబ్ · మోడల్ గ్రామ ప్రతిపాదన',
    'ରାଡ୍ଡିସ୍ ପୁନରୁଦ୍ଧାର ହବ୍ · ମଡେଲ୍ ଗାଁ ପ୍ରସ୍ତାବ',
  ),
  Atlas: e('అట్లాస్', 'ଆଟଲାସ'),
  Budget: e('బడ్జెట్', 'ବଜେଟ୍'),
  Walkthrough: e('నడక', 'ଚାଲି'),
  Landscape: e('ప్రకృతి', 'ପ୍ରାକୃତିକ'),
  'cbMRV proof': e('cbMRV రుజువు', 'cbMRV ପ୍ରମାଣ'),
  'Biochar dMRV': e('బయోచార్ dMRV', 'ବାୟୋଚାର୍ dMRV'),
  'Costing calculator': e('ఖర్చుల లెక్క', 'ଖର୍ଚ୍ଚ ହିସାବ'),
  'LIVE ATLAS · WEST → EAST': e('ప్రత్యక్ష అట్లాస్ · పశ్చిమం → తూర్పు', 'ଲାଇଭ୍ ଆଟଲାସ୍ · ପଶ୍ଚିମ → ପୂର୍ବ'),
  Satellite: e('ఉపగ్రహం', 'ଉପଗ୍ରହ'),
  Terrain: e('భూభాగం', 'ଭୂଭାଗ'),
  Streets: e('వీధులు', 'ରାସ୍ତା'),
  'Fit all': e('అన్నీ చూపు', 'ସବୁ ଦେଖା'),
  'iNaturalist observations': e('iNaturalist పరిశీలనలు', 'iNaturalist ପର୍ଯ୍ୟବେକ୍ଷଣ'),
  'Butterflies & other insects': e('సీతాకోకచిలుకలు & ఇతర కీటకాలు', 'ପ୍ରଜାପତି ଓ ଅନ୍ୟ କୀଟ'),
  Plants: e('మొక్కలు', 'ଗଛ'),
  Birds: e('పక్షులు', 'ପକ୍ଷୀ'),
  Reptiles: e('సరీసృపాలు', 'ସରୀସୃପ'),
  'Other life': e('ఇతర జీవులు', 'ଅନ୍ୟ ଜୀବ'),
  'Community observations': e('సమాజ పరిశీలనలు', 'ସମୁଦାୟ ପର୍ଯ୍ୟବେକ୍ଷଣ'),
  Add: e('జోడించు', 'ଯୋଡ଼'),
  'Research studies': e('పరిశోధన అధ్యయనాలు', 'ଗବେଷଣା ଅଧ୍ୟୟନ'),
  Ecology: e('పర్యావరణం', 'ପରିବେଶ'),
  Culture: e('సంస్కృతి', 'ସଂସ୍କୃତି'),
  Farming: e('వ్యవసాయం', 'ଚାଷ'),
  Institutions: e('సంస్థలు', 'ଅନୁଷ୍ଠାନ'),
  Regeneration: e('పునరుజ్జీవనం', 'ପୁନରୁଦ୍ଧାର'),
  'Villager event examples': e('గ్రామస్తుల ఈవెంట్ ఉదాహరణలు', 'ଗ୍ରାମବାସୀ ଘଟଣା ଉଦାହରଣ'),
  'Transition walkthrough': e('మార్పు ప్రయాణం', 'ପରିବର୍ତ୍ତନ ଯାତ୍ରା'),
  'Threat to regeneration': e('పునరుజ్జీవనానికి ముప్పు', 'ପୁନରୁଦ୍ଧାର ପାଇଁ ବିପଦ'),
  'Opportunity in the region': e('ప్రాంతంలో అవకాశం', 'ଅଞ୍ଚଳରେ ସୁଯୋଗ'),
  'Threats across the research': e('పరిశోధనలోని ముప్పులు', 'ଗବେଷଣାରେ ବିପଦ'),
  'Opportunities across the research': e('పరిశోధనలోని అవకాశాలు', 'ଗବେଷଣାରେ ସୁଯୋଗ'),
  'Pin accuracy': e('పిన్ ఖచ్చితత్వం', 'ପିନ୍ ସଠିକତା'),
  'Observation layer': e('పరిశీలన పొర', 'ପର୍ଯ୍ୟବେକ୍ଷଣ ସ୍ତର'),
  'On the ground': e('నేలమీద', 'ଭୂମି ଉପରେ'),
  'Pin library': e('పిన్ గ్రంథాలయం', 'ପିନ୍ ଲାଇବ୍ରେରୀ'),
  'Every pin a villager can drop.': e('గ్రామస్తుడు వేయగల ప్రతి పిన్.', 'ଗ୍ରାମବାସୀ ଦେଇପାରୁଥିବା ପ୍ରତ୍ୟେକ ପିନ୍।'),
  'Fit studies and villages': e('అధ్యయనాలు & గ్రామాలు చూపు', 'ଅଧ୍ୟୟନ ଓ ଗାଁ ଦେଖା'),
  Trial: e('ప్రయోగం', 'ପରୀକ୍ଷା'),
  'Photo / video evidence': e('ఫోటో / వీడియో రుజువు', 'ଫଟୋ / ଭିଡିଓ ପ୍ରମାଣ'),
  'Activity log': e('కార్యకలాపాల నమోదు', 'କାର୍ଯ୍ୟ ଲଗ୍'),
  'Ecology & biodiversity': e('పర్యావరణం & జీవవైవిధ్యం', 'ପରିବେଶ ଓ ଜୈବବିବିଧତା'),
  'Culture & seed keeping': e('సంస్కృతి & విత్తన సంరక్షణ', 'ସଂସ୍କୃତି ଓ ବିହନ ସଂରକ୍ଷଣ'),
  'Governance & consent': e('పాలన & సమ్మతి', 'ଶାସନ ଓ ସମ୍ମତି'),
  'Incentive & payout': e('ప్రోత్సాహం & చెల్లింపు', 'ପ୍ରୋତ୍ସାହନ ଓ ଦେୟ'),
  Verification: e('ధృవీకరణ', 'ଯାଞ୍ଚ'),
  'From a pin to a payout': e('పిన్ నుండి చెల్లింపు వరకు', 'ପିନ୍ ରୁ ଦେୟ ପର୍ଯ୍ୟନ୍ତ'),
  'Record video evidence': e('వీడియో రుజువు రికార్డ్ చేయి', 'ଭିଡିଓ ପ୍ରମାଣ ରେକର୍ଡ କର'),
  'Record from the map': e('మ్యాప్ నుండి రికార్డ్ చేయి', 'ମାନଚିତ୍ରରୁ ରେକର୍ଡ କର'),
  'Record with this device': e('ఈ పరికరంతో రికార్డ్ చేయి', 'ଏହି ଡିଭାଇସରେ ରେକର୍ଡ କର'),
  'Stop recording': e('రికార్డింగ్ ఆపు', 'ରେକର୍ଡିଂ ବନ୍ଦ କର'),
  'Save pin with video': e('వీడియోతో పిన్ సేవ్ చేయి', 'ଭିଡିଓ ସହ ପିନ୍ ସେଭ୍ କର'),
  'Ways people meet & learn': e('ప్రజలు కలిసి నేర్చుకునే విధానాలు', 'ଲୋକେ ମିଶି ଶିଖୁଥିବା ଉପାୟ'),
  'Meet · exchange · experiment · verify · pay · share':
    e('కలవండి · పంచుకోండి · ప్రయోగించండి · ధృవీకరించండి · చెల్లించండి · పంచుకోండి', 'ମିଶ · ବାଣ୍ଟ · ପରୀକ୍ଷା · ଯାଞ୍ଚ · ଦେୟ · ବାଣ୍ଟ'),
  'Show the evidence pin on the map': e('రుజువు పిన్‌ను మ్యాప్‌లో చూపు', 'ପ୍ରମାଣ ପିନ୍ ମାନଚିତ୍ରରେ ଦେଖା'),
  'Ambassador domains': e('అంబాసిడర్ రంగాలు', 'ଆମ୍ବାସାଡର କ୍ଷେତ୍ର'),
  'Skills built locally': e('స్థానికంగా నేర్చుకునే నైపుణ్యాలు', 'ସ୍ଥାନୀୟ ଦକ୍ଷତା'),
  'Evidence gathered': e('సేకరించిన రుజువులు', 'ସଂଗ୍ରହୀତ ପ୍ରମାଣ'),
  'Body of work': e('అతని పని సేకరణ', 'ତାଙ୍କ କାର୍ଯ୍ୟ ସଂଗ୍ରହ'),
  'Programme approach': e('కార్యక్రమ విధానం', 'କାର୍ଯ୍ୟକ୍ରମ ଦୃଷ୍ଟିକୋଣ'),
  'Villages co-create the commons,': e('గ్రామాలు కలిసి కామన్స్‌ను నిర్మిస్తాయి,', 'ଗାଁଗୁଡ଼ିକ ମିଶି କମନ୍ସ ଗଢ଼ନ୍ତି,'),
  'from the first map to the budget.': e('మొదటి మ్యాప్ నుండి బడ్జెట్ వరకు.', 'ପ୍ରଥମ ମାନଚିତ୍ରରୁ ବଜେଟ୍ ପର୍ଯ୍ୟନ୍ତ।'),
  'Adaptable proposal calculator': e('మార్చదగిన ప్రతిపాదన లెక్క', 'ପରିବର୍ତ୍ତନୀୟ ପ୍ରସ୍ତାବ ହିସାବ'),
  'Programme cost so far': e('ఇప్పటి వరకు ఖర్చు', 'ଏଯାବତ୍ ଖର୍ଚ୍ଚ'),
  'Download this brief (.csv)': e('ఈ సారాంశం డౌన్‌లోడ్ చేయి (.csv)', 'ଏହି ସାରାଂଶ ଡାଉନଲୋଡ୍ କର (.csv)'),
  'By work package': e('వర్క్ ప్యాకేజీ ప్రకారం', 'ୱାର୍କ ପ୍ୟାକେଜ୍ ଅନୁସାରେ'),
  'Programme range': e('కార్యక్రమ పరిధి', 'କାର୍ଯ୍ୟକ୍ରମ ପରିସର'),
  'Reset to ₹8 L': e('₹8 లక్షకు రీసెట్ చేయి', '₹8 ଲକ୍ଷକୁ ରିସେଟ୍ କର'),
  'Monthly module costing breakdown': e('నెలవారీ మాడ్యూల్ ఖర్చుల విభజన', 'ମାସିକ ମଡ୍ୟୁଲ୍ ଖର୍ଚ୍ଚ ବିଭାଜନ'),
  'The model village': e('మోడల్ గ్రామం', 'ମଡେଲ୍ ଗାଁ'),
  'A learning node the village hosts and runs.': e(
    'గ్రామం నిర్వహించే అభ్యాస కేంద్రం.',
    'ଗାଁ ଚଳାଉଥିବା ଶିକ୍ଷା କେନ୍ଦ୍ର।',
  ),
  'Ecological heritage at risk': e('ప్రమాదంలో ఉన్న పర్యావరణ వారసత్వం', 'ବିପଦରେ ପରିବେଶ ଐତିହ୍ୟ'),
  'Cultural heritage at risk': e('ప్రమాదంలో ఉన్న సాంస్కృతిక వారసత్వం', 'ବିପଦରେ ସଂସ୍କୃତିକ ଐତିହ୍ୟ'),
  'What is regenerated': e('దేనిని పునరుజ్జీవిస్తారు', 'କଣ ପୁନରୁଦ୍ଧାର ହେବ'),
  'cbMRV · example walkthrough': e('cbMRV · ఉదాహరణ ప్రయాణం', 'cbMRV · ଉଦାହରଣ ଯାତ୍ରା'),
  'From everyday practice to': e('రోజువారీ అభ్యాసం నుండి', 'ଦୈନନ୍ଦିନ ଅଭ୍ୟାସରୁ'),
  'proof.': e('రుజువు వరకు.', 'ପ୍ରମାଣ ପର୍ଯ୍ୟନ୍ତ।'),
  'Who documents these journeys': e('ఈ ప్రయాణాలను ఎవరు నమోదు చేస్తారు', 'ଏହି ଯାତ୍ରା କିଏ ଲିଖନ୍ତି'),
  'One full-time Model Village Ambassador in each village documents the proof.': e(
    'ప్రతి గ్రామంలో ఒక పూర్తి-సమయ మోడల్ గ్రామ అంబాసిడర్ రుజువును నమోదు చేస్తారు.',
    'ପ୍ରତ୍ୟେକ ଗାଁରେ ଜଣେ ପୂର୍ଣ୍ଣ-ସମୟ ମଡେଲ୍ ଗାଁ ଆମ୍ବାସାଡର ପ୍ରମାଣ ଲିଖନ୍ତି।',
  ),
  Record: e('నమోదు చేయి', 'ଲିଖ'),
  Verify: e('ధృవీకరించు', 'ଯାଞ୍ଚ କର'),
  Consent: e('సమ్మతి', 'ସମ୍ମତି'),
  Use: e('ఉపయోగించు', 'ବ୍ୟବହାର'),
  'cbMRV journey': e('cbMRV ప్రయాణం', 'cbMRV ଯାତ୍ରା'),
  'Proof the ambassador records': e('అంబాసిడర్ నమోదు చేసే రుజువు', 'ଆମ୍ବାସାଡର ଲିଖୁଥିବା ପ୍ରମାଣ'),
  'Add observation to the atlas': e('అట్లాస్‌కు పరిశీలన జోడించు', 'ଆଟଲାସରେ ପର୍ଯ୍ୟବେକ୍ଷଣ ଯୋଡ଼'),
  'Clear note': e('గమనిక తుడిచివేయి', 'ନୋଟ୍ ମୁଛିଦିଅ'),
  'Village / hub': e('గ్రామం / కేంద్రం', 'ଗାଁ / ହବ୍'),
  'Work package / module': e('వర్క్ ప్యాకేజీ / మాడ్యూల్', 'ୱାର୍କ ପ୍ୟାକେଜ୍ / ମଡ୍ୟୁଲ୍'),
  'Record type': e('రికార్డ్ రకం', 'ରେକର୍ଡ ପ୍ରକାର'),
  'Knowledge form': e('జ్ఞాన రూపం', 'ଜ୍ଞାନ ରୂପ'),
  'Capital stocks': e('మూలధన నిల్వలు', 'ମୂଳଧନ ମଜୁଦ'),
  'Your name': e('మీ పేరు', 'ଆପଣଙ୍କ ନାମ'),
  'Your role': e('మీ పాత్ర', 'ଆପଣଙ୍କ ଭୂମିକା'),
  'Date observed': e('పరిశీలించిన తేదీ', 'ପର୍ଯ୍ୟବେକ୍ଷଣ ତାରିଖ'),
  Observation: e('పరిశీలన', 'ପର୍ଯ୍ୟବେକ୍ଷଣ'),
  'Public record': e('బహిరంగ రికార్డ్', 'ସାର୍ବଜନୀନ ରେକର୍ଡ'),
  'Community-only': e('సమాజానికి మాత్రమే', 'ସମୁଦାୟ-କେବଳ'),
  'Do not map': e('మ్యాప్ చేయవద్దు', 'ମାନଚିତ୍ର କର ନାହିଁ'),
  'Show on atlas': e('అట్లాస్‌లో చూపు', 'ଆଟଲାସରେ ଦେଖା'),
  'How did it go?': e('ఏమైంది? ఎలా సాగింది?', 'କିପରି ଗଲା?'),
  'Verified by': e('ధృవీకరించినది', 'ଯାଞ୍ଚ କଲେ'),
  'How it went': e('ఎలా సాగింది', 'କିପରି ଗଲା'),
  'Finance unlocked': e('లభించిన ఆర్థిక సహాయం', 'ମିଳିଥିବା ଅର୍ଥ'),
  'What happens next': e('తర్వాత ఏమిటి', 'ପରେ କଣ ହେବ'),
  'Return to the atlas': e('అట్లాస్‌కు తిరిగి వెళ్లు', 'ଆଟଲାସକୁ ଫେର'),
  'Reopen the proposal calculator': e('ప్రతిపాదన లెక్కను మళ్లీ తెరువు', 'ପ୍ରସ୍ତାବ ହିସାବ ପୁଣି ଖୋଲ'),
  'Model Village Ambassadors — 1 FTE per village': e(
    'మోడల్ గ్రామ అంబాసిడర్లు — గ్రామానికి 1 FTE',
    'ମଡେଲ୍ ଗାଁ ଆମ୍ବାସାଡର — ଗାଁ ପିଛା 1 FTE',
  ),
  'Technical engineering units': e('సాంకేతిక ఇంజనీరింగ్ యూనిట్లు', 'ଟେକ୍ନିକାଲ୍ ଇଞ୍ଜିନିୟରିଂ ୟୁନିଟ୍'),
  'Month in the loop': e('చక్రంలో నెల', 'ଚକ୍ରରେ ମାସ'),
  'Monthly work value': e('నెలవారీ పని విలువ', 'ମାସିକ କାର୍ଯ୍ୟ ମୂଲ୍ୟ'),
  'Modules active this month': e('ఈ నెల క్రియాశీల మాడ్యూళ్లు', 'ଏହି ମାସରେ ସକ୍ରିୟ ମଡ୍ୟୁଲ୍'),
  'Farmer, steward, facilitator, visitor…': e('రైతు, సంరక్షకుడు, సహాయకుడు, సందర్శకుడు…', 'ଚାଷୀ, ରକ୍ଷକ, ସହାୟକ, ଦର୍ଶକ…'),
  'Coordinates': e('అక్షాంశాలు', 'ସ୍ଥାନାଙ୍କ'),
  'Plus code': e('ప్లస్ కోడ్', 'ପ୍ଲସ୍ କୋଡ୍'),
  'PIN code': e('పిన్ కోడ్', 'ପିନ୍ କୋଡ୍'),
  'Nearest pin': e('దగ్గరిపిన్', 'ନିକଟ ପିନ୍'),
  'Census 2011': e('జనగణన 2011', 'ଜନଗଣନା 2011'),
  'iNaturalist nearby': e('సమీపంలో iNaturalist', 'ନିକଟରେ iNaturalist'),
  'Walk into': e('లోపలికి నడువు', 'ଭିତରକୁ ଚାଲ'),
  'Who gathers:': e('ఎవరు కలుస్తారు:', 'କିଏ ଏକାଠି ହୁଅନ୍ତି:'),
  'What they exchange:': e('వారు పంచుకునేది:', 'ସେମାନେ ବାଣ୍ଟନ୍ତି:'),
  'What they do together:': e('వారు కలిసి చేసేది:', 'ସେମାନେ ମିଶି କରନ୍ତି:'),
  'Evidence left on the map': e('మ్యాప్‌లో మిగిలిన రుజువు', 'ମାନଚିତ୍ରରେ ରହିଥିବା ପ୍ରମାଣ'),
  'Social interactions, with evidence on the map.': e(
    'సామాజిక పరస్పర చర్యలు, మ్యాప్‌పై రుజువులతో.',
    'ସାମାଜିକ ପାରସ୍ପରିକ କ୍ରିୟା, ମାନଚିତ୍ରରେ ପ୍ରମାଣ ସହ।',
  ),
  'Different ambassadors, different crafts.': e(
    'వేర్వేరు అంబాసిడర్లు, వేర్వేరు నైపుణ్యాలు.',
    'ଭିନ୍ନ ଆମ୍ବାସାଡର, ଭିନ୍ନ ଦକ୍ଷତା।',
  ),
  'A hill village in the Addateegala tract. The pin is the northern anchor of the cluster, set among fallow and podu plots at the forest edge.': e(
    'అడ్డతీగల ప్రాంతంలోని కొండ గ్రామం. ఈ పిన్ సమూహానికి ఉత్తర కేంద్రం, అటవీ సరిహద్దు వద్ద పడి ఉన్న పొడు పొలాల మధ్య ఉంది.',
    'ଅଡ୍ଡାତୀଗାଲା ଅଞ୍ଚଳର ପାହାଡ଼ ଗାଁ। ଏହି ପିନ୍ ଗୋଷ୍ଠୀର ଉତ୍ତର କେନ୍ଦ୍ର, ଜଙ୍ଗଲ କଡ଼ରେ ପଡ଼ିଥିବା ପୋଡୁ ଜମି ମଧ୍ୟରେ।',
  ),
  'The pin marks the Census-coded revenue village of Kottampalem, south-east of Addateegala. It is the only pin without a supplied plus code, so treat it as indicative until the village sets a surveyed point.': e(
    'ఈ పిన్ అడ్డతీగలకు ఆగ్నేయంగా ఉన్న కొట్టంపాలెం రెవెన్యూ గ్రామాన్ని గుర్తిస్తుంది. ప్లస్ కోడ్ లేని ఏకైక పిన్ ఇది, కాబట్టి గ్రామం సర్వే చేసిన పాయింట్ పెట్టే వరకు ఇది సూచనగా మాత్రమే తీసుకోవాలి.',
    'ଏହି ପିନ୍ ଅଡ୍ଡାତୀଗାଲାର ଦକ୍ଷିଣ-ପୂର୍ବରେ ଥିବା କୋଟ୍ଟମ୍ପାଲେମ ରାଜସ୍ୱ ଗାଁକୁ ଦର୍ଶାଏ। ପ୍ଲସ୍ କୋଡ୍ ନଥିବା ଏକମାତ୍ର ପିନ୍, ତେଣୁ ଗାଁ ଜରିପ୍ ପଏଣ୍ଟ ଦେବା ପର୍ଯ୍ୟନ୍ତ ଏହାକୁ ସୂଚନା ଭାବେ ନିଅନ୍ତୁ।',
  ),
  'A small hamlet in the Jaddangi panchayat, east of the other three pins. The primary school is the built landmark at this code; the village itself spreads along the forest edge.': e(
    'జడ్డంగి పంచాయతీలోని చిన్న హామ్లెట్, మిగిలిన మూడు పిన్లకు తూర్పున ఉంది. ప్రాథమిక పాఠశాల ఈ కోడ్ వద్ద ఉన్న గుర్తింపు; గ్రామం అటవీ సరిహద్దు వెంబడి విస్తరించి ఉంది.',
    'ଜଡ୍ଡଙ୍ଗି ପଞ୍ଚାୟତର ଛୋଟ ହାମଲେଟ୍, ଅନ୍ୟ ତିନି ପିନ୍‌ର ପୂର୍ବରେ। ପ୍ରାଥମିକ ବିଦ୍ୟାଳୟ ଏହି କୋଡ୍‌ରେ ଥିବା ଚିହ୍ନ; ଗାଁ ଜଙ୍ଗଲ କଡ଼ ମାଡ଼ି ବିସ୍ତୃତ।',
  ),
  'The western anchor, on SH 11 at Chaparatipalem in Zaderu panchayat. It is the most observation-rich pin on iNaturalist, with 222 research-grade records within 8 km.': e(
    'జడేరు పంచాయతీలోని చపరటిపాలెం, SH 11పై పశ్చిమ కేంద్రం. iNaturalistలో అత్యధిక పరిశీలనలు ఉన్న పిన్ ఇది, 8 km పరిధిలో 222 రికార్డులు ఉన్నాయి.',
    'ଜାଡେରୁ ପଞ୍ଚାୟତର ଚପରାଟିପାଲେମ, SH 11 ଉପରେ ପଶ୍ଚିମ କେନ୍ଦ୍ର। iNaturalistରେ ସର୍ବାଧିକ ପର୍ଯ୍ୟବେକ୍ଷଣ ଥିବା ପିନ୍, 8 km ମଧ୍ୟରେ 222 ରେକର୍ଡ।',
  ),
  'Before a plan, read the base: forest type, species, water and the gaps in the open record. The ecology step marks what regeneration has to protect.': e(
    'ప్రణాళికకు ముందు ఆధారాన్ని చదవండి: అటవీ రకం, జాతులు, నీరు మరియు బహిరంగ రికార్డులోని ఖాళీలు. పర్యావరణ దశ పునరుజ్జీవనం కాపాడాల్సినదాన్ని గుర్తిస్తుంది.',
    'ଯୋଜନା ପୂର୍ବରୁ ଭିତ୍ତି ପଢନ୍ତୁ: ଜଙ୍ଗଲ ପ୍ରକାର, ପ୍ରଜାତି, ଜଳ ଓ ଖୋଲା ରେକର୍ଡରେ ଶୂନ୍ୟତା। ପରିବେଶ ପଦକ୍ଷେପ ପୁନରୁଦ୍ଧାର ରକ୍ଷା କରିବାକୁ ଦର୍ଶାଏ।',
  ),
  'Farmers adapt NPM, biochar, jeevamrutham, compost and seed practice on marked plots, with an ambassador documenting inputs, dates and results.': e(
    'రైతులు గుర్తించిన ప్లాట్లలో NPM, బయోచార్, జీవామృతం, కంపోస్ట్ మరియు విత్తన పద్ధతులను అనుసరించి మార్చుకుంటారు; అంబాసిడర్ ఇన్‌పుట్‌లు, తేదీలు మరియు ఫలితాలను నమోదు చేస్తారు.',
    'ଚାଷୀମାନେ ଚିହ୍ନିତ ପ୍ଲଟରେ NPM, ବାୟୋଚାର୍, ଜୀବାମୃତ, କମ୍ପୋଷ୍ଟ ଓ ବିହନ ଅଭ୍ୟାସ ପରୀକ୍ଷା କରନ୍ତି; ଆମ୍ବାସାଡର ଇନପୁଟ୍, ତାରିଖ ଓ ଫଳାଫଳ ଲିଖନ୍ତି।',
  ),
  'Proof goes back to the village plan, the repository and the cross-village exchange. Ambassadors carry the record forward after the loop.': e(
    'రుజువు గ్రామ ప్రణాళిక, రిపోజిటరీ మరియు గ్రామాల మధ్య మార్పిడికి తిరిగి వెళుతుంది. చక్రం తర్వాత రికార్డును అంబాసిడర్లు ముందుకు తీసుకువెళతారు.',
    'ପ୍ରମାଣ ଗାଁ ଯୋଜନା, ରିପୋଜିଟୋରୀ ଓ ଗାଁ-ଗାଁ ବିନିମୟକୁ ଫେରେ। ଚକ୍ର ପରେ ଆମ୍ବାସାଡରମାନେ ରେକର୍ଡ ଆଗକୁ ନିଅନ୍ତି।',
  ),
};

const origText = new WeakMap<Text, string>();
const origAttr = new WeakMap<Element, string>();
let applying = false;

export function isApplyingLanguage() {
  return applying;
}

function coreOf(s: string) {
  return s.trim().replace(/\s+/g, ' ');
}

function swapped(src: string, lang: Lang): string {
  if (lang === 'en') return src;
  const hit = DICT[coreOf(src)];
  if (!hit) return src;
  const lead = src.match(/^\s*/)?.[0] ?? '';
  const trail = src.match(/\s*$/)?.[0] ?? '';
  return `${lead}${hit[lang]}${trail}`;
}

function applyToTextNode(node: Text, lang: Lang) {
  const cur = node.textContent ?? '';
  const curCore = coreOf(cur);
  if (DICT[curCore]) origText.set(node, cur);
  const orig = origText.get(node);
  if (!orig) return;
  const origCore = coreOf(orig);
  const hit = DICT[origCore];
  if (!hit) return;
  const isSource = curCore === origCore;
  const isTranslated = curCore === coreOf(hit.te) || curCore === coreOf(hit.od);
  if (!isSource && !isTranslated) return;
  const next = swapped(orig, lang);
  if (next !== cur) node.textContent = next;
}

export function applyLanguage(lang: Lang) {
  if (applying || typeof document === 'undefined' || !document.body) return;
  applying = true;
  try {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.textContent?.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT),
    });
    const nodes: Text[] = [];
    let n: Node | null;
    while ((n = walker.nextNode())) nodes.push(n as Text);
    nodes.forEach((node) => applyToTextNode(node, lang));
    document.querySelectorAll<HTMLElement>('[placeholder]').forEach((el) => {
      const cur = el.getAttribute('placeholder') ?? '';
      const curCore = coreOf(cur);
      if (DICT[curCore]) origAttr.set(el, cur);
      const orig = origAttr.get(el);
      if (!orig) return;
      const hit = DICT[coreOf(orig)];
      if (!hit) return;
      const isTranslated = curCore === coreOf(hit.te) || curCore === coreOf(hit.od);
      if (curCore !== coreOf(orig) && !isTranslated) return;
      const next = swapped(orig, lang);
      if (next !== cur) el.setAttribute('placeholder', next);
    });
    document.documentElement.lang = lang === 'te' ? 'te-IN' : lang === 'od' ? 'or-IN' : 'en';
  } finally {
    applying = false;
  }
}
