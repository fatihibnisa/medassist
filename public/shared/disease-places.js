// Where each illness in diseases-data.js is felt or located, as <body-map> codes. Used to narrow the list by the
// place the person tapped and to show the place. Written from general knowledge, NOT reviewed by a doctor.

// A token is a group below or a single code. [codes, name shown]
const GROUPS = {
  brain: ['brain head occ', 'Bosh, miya'], nape: ['occ neckB', 'Ensa va bo‘yin orqasi'], eye: ['eyes', 'Ko‘zlar'], ear: ['earR earL', 'Quloqlar'],
  nose: ['head throat', 'Burun va yuz'], throat: ['throat', 'Tomoq'], thyroid: ['thyroid throat', 'Qalqonsimon bez'],
  mouth: ['mouth teeth', 'Og‘iz va tishlar'], lungs: ['lungR lungL chestR chestL scapR scapL', 'O‘pka'], heart: ['heart chestL', 'Yurak'],
  chest: ['chestR chestL', 'Ko‘krak'], stomach: ['stomach epi abdL', 'Oshqozon'], gullet: ['epi throat stomach chestL', 'Qizilo‘ngach'],
  liver: ['liver epi abdR', 'Jigar'], gall: ['gallbladder liver abdR epi', 'O‘t pufagi'], pancreas: ['pancreas epi', 'Oshqozon osti bezi'],
  spleen: ['spleen abdL', 'Taloq'], gut: ['smallInt colon abdR abdL pelvis epi', 'Ichaklar'], colon: ['colon abdL abdR pelvis', 'Yo‘g‘on ichak'],
  appendix: ['appendix abdR', 'Ko‘richak (qorin o‘ng pasti)'], rectum: ['pelvis sacrum colon', 'To‘g‘ri ichak'], groin: ['pelvis', 'Qorin pasti, chov'],
  kidney: ['kidneyR kidneyL lowL lowR midback abdR abdL', 'Buyraklar'], bladder: ['bladder pelvis', 'Qovuq'], repro: ['pelvis', 'Jinsiy a’zolar (qorin pasti)'],
  lowback: ['lowL lowR sacrum midback', 'Bel'], back: ['midback scapR scapL lowL lowR', 'Orqa, umurtqa'], neck: ['neckB occ', 'Bo‘yin'],
  shoulder: ['shR shL scapR scapL', 'Yelka'], arm: ['uarmR uarmL farmR farmL', 'Qo‘llar'], hand: ['handR handL farmR farmL', 'Panja va bilak'],
  hip: ['pelvis thighR thighL', 'Chanoq-son'], leg: ['thighR thighL hamR hamL shinR shinL calfR calfL', 'Oyoqlar'],
  knee: ['kneeR kneeL poplR poplL', 'Tizzalar'], foot: ['footR footL heelR heelL', 'Oyoq panjasi'], heel: ['heelR heelL', 'Tovon'],
  joints: ['shR shL handR handL kneeR kneeL poplR poplL footR footL', 'Bo‘g‘imlar'],
  skin: ['', 'Teri'], body: ['', 'Butun tana']
};

const RAW = `
headache|brain nape
migraine|brain eye
stroke|brain
transientischemicattack|brain
epilepsy|brain
meningitis|brain nape
concussion|brain
dizzinessandvertigo|brain ear
alzheimersdisease|brain
parkinsonsdisease|brain hand
multiplesclerosis|brain back eye
braintumors|brain
bellspalsy|brain ear
sleepdisorders|brain
anxiety|brain chest
panicdisorder|brain chest heart
depression|brain
posttraumaticstressdisorder|brain
pinkeye|eye
cataract|eye
glaucoma|eye
eyediseases|eye
refractiveerrors|eye
maculardegeneration|eye
retinaldisorders|eye
eyeinfections|eye
earinfections|ear
hearingdisordersanddeafness|ear
tinnitus|ear
commoncold|nose throat lungs
flu|nose throat lungs brain
covid19coronavirusdisease2019|throat lungs brain
sinusitis|nose brain
hayfever|nose eye
noseinjuriesanddisorders|nose
sorethroat|throat
tonsillitis|throat
throatdisorders|throat
whoopingcough|lungs throat
measles|skin throat eye
chickenpox|skin chest back brain
rubella|skin throat
mumps|mouth throat ear
tuberculosis|lungs
pneumonia|lungs
acutebronchitis|lungs
chronicbronchitis|lungs
asthma|lungs
copd|lungs
pleuraldisorders|lungs
pulmonaryembolism|lungs
lungcancer|lungs
sleepapnea|nose throat lungs
highbloodpressure|heart brain nape
lowbloodpressure|heart brain
coronaryarterydisease|heart
angina|heart shL uarmL farmL epi scapL
heartattack|heart chest shL uarmL farmL epi scapL
heartfailure|heart lungs leg foot
arrhythmia|heart
atrialfibrillation|heart
heartvalvediseases|heart
pericardialdisorders|heart chest
atherosclerosis|heart leg
cholesterol|heart body
varicoseveins|leg foot
deepveinthrombosis|leg knee
peripheralarterialdisease|leg foot
anemia|brain body
leukemia|spleen body
lymphoma|spleen throat body
bleedingdisorders|body mouth
spleendiseases|spleen
stomachdisorders|stomach
pepticulcer|stomach
gerd|gullet stomach
indigestion|stomach
foodborneillness|stomach gut
gastroenteritis|gut stomach
diarrhea|gut
constipation|colon
irritablebowelsyndrome|gut
crohnsdisease|gut
ulcerativecolitis|colon rectum
celiacdisease|gut
lactoseintolerance|gut
appendicitis|appendix epi
hemorrhoids|rectum
colorectalcancer|colon rectum
diverticulosisanddiverticulitis|colon
hernia|groin epi
pinworms|gut rectum
hepatitisa|liver
hepatitisb|liver
hepatitisc|liver
steatoticliverdisease|liver
cirrhosis|liver
gallstones|gall scapR
gallbladderdiseases|gall
pancreatitis|pancreas lowback
pancreaticcancer|pancreas
diabetestype1|pancreas body
diabetestype2|pancreas body foot
hypoglycemia|brain body
prediabetes|pancreas body
obesity|body
metabolicsyndrome|body
hypothyroidism|thyroid
hyperthyroidism|thyroid heart
thyroiddiseases|thyroid
thyroidcancer|thyroid
cushingsyndrome|body
gout|foot knee joints
kidneystones|kidney groin bladder
urinarytractinfections|bladder kidney
kidneydiseases|kidney
chronickidneydisease|kidney leg
kidneyfailure|kidney
kidneycysts|kidney
bladderdiseases|bladder
urinaryincontinence|bladder
overactivebladder|bladder
bladdercancer|bladder
enlargedprostatebph|bladder repro
prostatediseases|repro bladder
prostatecancer|repro
testiculardisorders|repro
erectiledysfunction|repro
menstruation|repro lowback
premenstrualsyndrome|repro brain chest
polycysticovarysyndrome|repro
endometriosis|repro lowback
uterinefibroids|repro
ovariancysts|repro
vaginitis|repro
pelvicinflammatorydisease|repro lowback
menopause|repro body brain
breastdiseases|chest
breastcancer|chest
cervicalcancer|repro
highbloodpressureinpregnancy|brain repro leg
backpain|lowback back
herniateddisk|lowback neck leg
sciatica|lowback leg
neckinjuriesanddisorders|neck
scoliosis|back
spinalstenosis|lowback neck leg
spineinjuriesanddisorders|back neck lowback
ankylosingspondylitis|lowback back hip
osteoarthritis|joints knee hip
rheumatoidarthritis|joints hand
infectiousarthritis|joints knee
osteoporosis|back hip leg
bursitis|shoulder knee hip arm
tendinitis|shoulder arm hand heel
shoulderinjuriesanddisorders|shoulder arm
carpaltunnelsyndrome|hand
kneeinjuriesanddisorders|knee
sprainsandstrains|foot knee hand arm leg shoulder lowback
fractures|arm hand leg foot back shoulder
dislocations|shoulder joints arm
heelinjuriesanddisorders|heel
footinjuriesanddisorders|foot
diabeticfoot|foot
musclecramps|leg foot
fibromyalgia|body neck back shoulder joints
lupus|skin joints body
chronicfatiguesyndrome|body brain
guillainbarresyndrome|leg arm brain
peripheralnervedisorders|hand foot arm leg
shingles|skin chest back scapR scapL
eczema|skin
psoriasis|skin
acne|skin head
hives|skin
anaphylaxis|skin throat lungs
scabies|skin hand
tineainfections|skin foot
impetigo|skin
cellulitis|skin leg
rosacea|skin head
vitiligo|skin
skincancer|skin
burns|skin
hairloss|skin head
headlice|skin head
coldsores|mouth skin
toothdecay|mouth
gumdisease|mouth
cankersores|mouth
oralcancer|mouth
hiv|body
sexuallytransmittedinfections|repro
malaria|body brain
bacterialinfections|gut body
salmonellainfections|gut
tetanus|neck mouth body
rabies|brain
sepsis|body
dehydration|body brain
heatillness|body brain
hypothermia|body
fever|body brain
jaundice|liver eye
swallowingdisorders|throat gullet
`;

const PLACES = new Map(RAW.trim().split('\n').map((line) => {
  const [page, tokens] = line.split('|');
  const list = tokens.split(' ').map((t) => GROUPS[t] || [t, '']);
  return [page, { codes: new Set(list.flatMap(([codes]) => codes.split(' ').filter(Boolean))), names: list.map(([, name]) => name).filter(Boolean), skin: tokens.split(' ').includes('skin') }];
}));

export const placeOf = (page) => PLACES.get(page);
/** The codes to paint on a body map (teeth as a whole are shown as the mouth). */
export const placeCodes = (page) => [...PLACES.get(page).codes].filter((c) => c !== 'teeth');
/** True when an illness belongs to the tapped code. A rash or a bite may be a skin illness anywhere. */
export function fitsPlace(page, code, kind) {
  const p = PLACES.get(page);
  if (!p) return false;
  return p.codes.has(code) || (p.codes.has('teeth') && /^t[1-4][1-8]$/.test(code)) || (p.skin && (kind === 'rash' || kind === 'bite'));
}
