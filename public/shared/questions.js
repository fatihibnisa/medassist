import { SYMPTOM_QUESTIONS } from './symptoms.js';

// Follow-up Yes/No questions for a marked place. NOT reviewed by a doctor yet: check the wording and the
// urgent ones (marked with "!") before real patients rely on them.
// One line per question: id | text. An id that starts with "!" means: a "Yes" makes the case urgent.
const set = (lines) => lines.trim().split('\n').map((line) => {
  const [key, text] = line.split('|');
  return { id: key.replace('!', ''), text, danger: key[0] === '!' };
});

const SETS = {
  head: set(`
!head_sudden|Og‘riq to‘satdan, juda kuchli boshlandimi?
!head_neuro|Qo‘l yoki oyoqda holsizlik yoki nutq buzilishi bormi?
head_nausea|Ko‘ngil aynishi yoki qusish bormi?
head_light|Yorug‘lik va shovqin bezovta qiladimi?
fever|Isitma bormi?`),
  eyes: set(`
!eye_vision|Ko‘rish to‘satdan pasaydimi?
!eye_hit|Ko‘zga zarba tegdimi yoki biror narsa kirdimi?
eye_red|Ko‘z qizarganmi?
eye_pus|Ko‘zdan ajralma kelyaptimi?
eye_light|Yorug‘likdan bezovtalanasizmi?`),
  ear: set(`
ear_hearing|Eshitish pasayganmi?
ear_pus|Quloqdan suyuqlik yoki yiring kelyaptimi?
ear_noise|Quloqda shovqin bormi?
ear_cold|Yaqinda shamollaganmisiz?
fever|Isitma bormi?`),
  tooth: set(`
tooth_cold|Sovuq yoki issiqdan og‘riq kuchayadimi?
tooth_bite|Tishlaganda og‘riydimi?
tooth_gum|Milk shishgan yoki qonayaptimi?
!tooth_face|Yuz shishib, yutish qiyinlashdimi?
fever|Isitma bormi?`),
  throat: set(`
!throat_breath|Nafas olish yoki yutish qiyinlashdimi?
throat_swallow|Yutinganda og‘riq kuchayadimi?
throat_cough|Yo‘tal yoki tumov bormi?
throat_nodes|Bo‘yindagi bezlar shishganmi?
fever|Isitma bormi?`),
  chest: set(`
!chest_breath|Nafas qisishi bormi?
!chest_spread|Og‘riq chap qo‘lga, jag‘ga yoki kurakka tarqaladimi?
!chest_sweat|Sovuq ter yoki hushdan ketish holati bo‘ldimi?
chest_effort|Yurganda yoki zo‘riqqanda kuchayadimi?
chest_deep|Chuqur nafas olganda yoki yo‘talganda kuchayadimi?
fever|Isitma bormi?`),
  lung: set(`
!lung_breath|Tinch turganda ham nafas qisadimi?
!lung_blood|Yo‘talganda qon chiqdimi?
lung_cough|Yo‘tal bormi?
lung_sputum|Balg‘am ajralyaptimi?
chest_deep|Chuqur nafas olganda kuchayadimi?
fever|Isitma bormi?`),
  stomach: set(`
!gut_blood|Qusiq yoki najasda qon, qora najas bo‘ldimi?
food_worse|Ovqatdan keyin kuchayadimi?
hunger_worse|Och qoringa kuchayadimi?
heartburn|Jig‘ildon qaynashi bormi?
nausea|Ko‘ngil aynishi yoki qusish bormi?
fever|Isitma bormi?`),
  liver: set(`
!yellow|Ko‘z oqi yoki teri sarg‘ayganmi?
fat_worse|Yog‘li ovqatdan keyin kuchayadimi?
liver_shoulder|O‘ng kurak yoki yelkaga tarqaladimi?
bitter|Og‘izda achchiq ta’m bormi?
nausea|Ko‘ngil aynishi yoki qusish bormi?
fever|Isitma bormi?`),
  rightLow: set(`
!abd_hard|Qorin qattiqlashib, teginishga og‘riydimi?
abd_moved|Og‘riq avval kindik atrofida boshlanganmidi?
abd_walk|Yurganda yoki yo‘talganda kuchayadimi?
nausea|Ko‘ngil aynishi yoki qusish bormi?
urine_pain|Siyganda achishish bormi?
fever|Isitma bormi?`),
  gut: set(`
!gut_blood|Najasda qon yoki qora najas bo‘ldimi?
!abd_hard|Qorin qattiqlashib, teginishga og‘riydimi?
diarrhea|Ich ketishi bormi?
constipation|Qabziyat bormi?
food_worse|Ovqatdan keyin kuchayadimi?
fever|Isitma bormi?`),
  pelvis: set(`
!urine_none|Siya olmayapsizmi?
urine_pain|Siyganda achishish yoki og‘riq bormi?
urine_often|Tez-tez siyish istagi bormi?
urine_blood|Siydikda qon ko‘rdingizmi?
fever|Isitma bormi?`),
  kidney: set(`
!urine_none|Siya olmayapsizmi?
kidney_spread|Og‘riq pastga, chovga tarqaladimi?
urine_pain|Siyganda achishish bormi?
urine_blood|Siydikda qon ko‘rdingizmi?
move_worse|Egilganda yoki harakatda kuchayadimi?
fever|Isitma bormi?`),
  spine: set(`
!spine_numb|Oyoqlarda uvishish yoki holsizlik bormi?
!spine_control|Siydik yoki najasni tuta olmaslik bo‘ldimi?
spine_leg|Og‘riq oyoqqa tarqaladimi?
move_worse|Egilganda yoki og‘ir ko‘targanda kuchayadimi?
injury_before|Yiqilish yoki zarbadan keyin boshlandimi?`),
  arm: set(`
!limb_shape|Shakli o‘zgarganmi yoki umuman qimirlata olmaysizmi?
injury_before|Yiqilish yoki zarbadan keyin boshlandimi?
limb_swollen|Shish yoki qizarish bormi?
limb_numb|Uvishish bormi?
move_worse|Harakatlantirganda kuchayadimi?`),
  leg: set(`
!leg_clot|Bitta oyoq birdan shishib, qizib, og‘riyaptimi?
!limb_shape|Shakli o‘zgarganmi yoki oyoqqa bosa olmaysizmi?
injury_before|Yiqilish yoki zarbadan keyin boshlandimi?
limb_swollen|Shish yoki qizarish bormi?
limb_numb|Uvishish bormi?
walk_worse|Yurganda kuchayadimi?`),
  wound: set(`
!wound_bleed|Qon to‘xtamayaptimi?
!wound_deep|Yara chuqurmi yoki suyak ko‘rinyaptimi?
limb_shape_w|Shu joyni qimirlatish qiyinmi?
wound_pus|Yiring yoki qizarish kuchayyaptimi?
fever|Isitma bormi?`),
  skin: set(`
!skin_face|Yuz, til yoki tomoq shishdimi, nafas qisyaptimi?
skin_spread|Tez tarqalyaptimi?
skin_itch|Qichishadimi?
skin_new|Yangi dori yoki ovqatdan keyin chiqdimi?
fever|Isitma bormi?`),
  other: set(`
injury_before|Yiqilish yoki zarbadan keyin boshlandimi?
move_worse|Harakatda kuchayadimi?
limb_swollen|Shish yoki qizarish bormi?
night_worse|Kechasi kuchayadimi?
fever|Isitma bormi?`),
};

const PLACE = [
  [/^(head|occ|brain)$/, 'head'], [/^eyes$/, 'eyes'], [/^ear/, 'ear'], [/^(mouth|t[1-4][1-8])$/, 'tooth'], [/^(throat|neckB|thyroid)$/, 'throat'],
  [/^(chest|scap)|^heart$/, 'chest'], [/^lung/, 'lung'], [/^(epi|stomach|pancreas)$/, 'stomach'], [/^(liver|gallbladder)$/, 'liver'],
  [/^(abdR|appendix)$/, 'rightLow'], [/^(abdL|spleen|smallInt|colon)$/, 'gut'], [/^(pelvis|bladder)$/, 'pelvis'], [/^(kidney|low[LR])/, 'kidney'],
  [/^(midback|sacrum)$/, 'spine'], [/^(sh[LR]|uarm|farm|hand)/, 'arm'], [/^(thigh|ham|knee|popl|shin|calf|foot|heel)/, 'leg'],
];

/** The questions for a place. A wound or a rash is asked about as such, wherever it is. */
export function questionsFor(code, kind) {
  if (kind === 'rash' || kind === 'bite') return SETS.skin;
  if (['cut', 'abrasion', 'thermal', 'bruise', 'swelling', 'fracture'].includes(kind)) return SETS.wound;
  return SETS[(PLACE.find(([re]) => re.test(code)) || [])[1] || 'other'];
}

/** Every question that was answered for this place: the safety ones first, then the symptom ones. */
function asked(code, kind, a) {
  const list = questionsFor(code, kind), own = new Set(list.map((q) => q.id));
  return [...list, ...Object.values(SYMPTOM_QUESTIONS).filter((q) => !own.has(q.id))].filter((q) => a && typeof a[q.id] === 'boolean');
}

/** Keeps only true/false answers to questions the app can actually ask. */
export const cleanAnswers = (code, kind, a) => Object.fromEntries(asked(code, kind, a && typeof a === 'object' ? a : null).map((q) => [q.id, a[q.id]]));

/** Answered questions in order: [{text, yes, urgent}] */
export const answered = (s) => asked(s.code, s.kind, s.a).map((q) => ({ text: q.text, yes: s.a[q.id], urgent: q.danger && s.a[q.id] }));
