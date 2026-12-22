// What to tell the person after the follow-up questions: where to go, what it may be, and for a few mild
// troubles which medicines sold without a prescription can help. NOT a diagnosis and NOT reviewed by a doctor:
// the rules, the doses and the warnings below must be checked by one before real patients rely on them.
import { DISEASE_ROWS } from './diseases-data.js';
import { questionsFor, answered } from '../shared/questions.js';
import { SYMPTOM_QUESTIONS } from '../shared/symptoms.js';
import { KNOWLEDGE } from './knowledge.js';

// Adult doses as printed on over-the-counter leaflets. `avoid` matches the person's chronic illnesses,
// `allergy` their allergies. No antibiotics and no prescription medicines here.
const MEDS = {
  paracetamol: { name: 'Paratsetamol 500 mg', form: 'tablet', use: 'Isitma va og‘riq', dose: '1 tabletka, kuniga ko‘pi bilan 4 marta, orasi kamida 4 soat. 3 kundan ortiq ichmang. Tarkibida paratsetamol bor boshqa dori bilan birga ichmang.', avoid: /jigar|gepatit|sirroz/, allergy: /paratsetamol|paracetamol|panadol/ },
  ibuprofen: { name: 'Ibuprofen 200 mg', form: 'tablet', use: 'Og‘riq va isitma', dose: '1–2 tabletka ovqatdan keyin, kuniga ko‘pi bilan 3 marta.', avoid: /yara|gastrit|buyrak|astma|yurak|qon suyult|varfarin|gipertoniya/, allergy: /ibuprofen|aspirin|nimesulid|diklofenak|nyqp|ynqv/ },
  saline: { name: 'Dengiz suvi spreyi (0,9%)', form: 'spray', use: 'Burun bitishi va tumov', dose: 'Har bir burun katagiga 1–2 marta, kuniga 4–6 marta.' },
  xylo: { name: 'Ksilometazolin 0,1% sprey', form: 'spray', use: 'Burun qattiq bitsa', dose: 'Har bir katakka 1 marta, kuniga ko‘pi bilan 3 marta. 5 kundan ortiq ishlatmang.', avoid: /gipertoniya|bosim|glaukoma|yurak|qalqonsimon/, allergy: /ksilometazolin/ },
  lozenge: { name: 'Tomoq uchun antiseptik so‘riladigan tabletka', form: 'lozenge', use: 'Tomoq og‘rig‘i', dose: 'Qadoqdagi yo‘riqnoma bo‘yicha, odatda har 2–3 soatda 1 ta.' },
  ambroxol: { name: 'Ambroksol 30 mg', form: 'tablet', use: 'Balg‘amli yo‘tal', dose: '1 tabletka kuniga 2–3 marta ovqatdan keyin.', avoid: /yara|buyrak|jigar/, allergy: /ambroksol|bromgeksin/ },
  ors: { name: 'Regidratatsiya eritmasi (Regidron)', form: 'sachet', use: 'Suyuqlik yo‘qotilganda', dose: 'Paketchani yo‘riqnomadagi miqdordagi qaynatilgan suvga eritib, oz-ozdan iching.', avoid: /buyrak|diabet|qandli/ },
  smecta: { name: 'Diosmektit (Smekta)', form: 'sachet', use: 'Ich ketishi', dose: '1 paketcha yarim stakan suvda, kuniga 3 marta. Boshqa doridan 2 soat oldin yoki keyin.', avoid: /ichak tutilishi|qabziyat/ },
  antacid: { name: 'Antatsid (Almagel, Maaloks)', form: 'bottle', use: 'Jig‘ildon qaynashi', dose: 'Ovqatdan 1 soat keyin va uxlashdan oldin, qadoqdagi miqdorda. Boshqa doridan 2 soat ajratib.', avoid: /buyrak/ },
  gel: { name: 'Diklofenak 1% gel', form: 'tube', use: 'Mushak og‘rig‘i', dose: 'Og‘riyotgan joyga yupqa qilib kuniga 3–4 marta. Yaraga surtmang.', avoid: /yara|buyrak|astma/, allergy: /diklofenak|aspirin|ibuprofen/ },
};

const ICONS = {
  tablet: '<rect x="7" y="4" width="34" height="40" rx="6" fill="#DDE4F0"/>' + [13, 23, 33].map((y) => '<circle cx="17" cy="' + y + '" r="4.5" fill="#fff" stroke="#9AA8C4"/><circle cx="31" cy="' + y + '" r="4.5" fill="#fff" stroke="#9AA8C4"/>').join(''),
  spray: '<path d="M21 4h6l2 12h-10z" fill="#9AA8C4"/><rect x="14" y="16" width="20" height="28" rx="6" fill="#2F8AE8"/><rect x="14" y="25" width="20" height="11" fill="#fff"/><path d="M19 30.500h10" stroke="#2F8AE8" stroke-width="2.500"/>',
  lozenge: '<circle cx="24" cy="24" r="17" fill="#F4B45A"/><circle cx="24" cy="24" r="10" fill="none" stroke="#fff" stroke-width="3"/>',
  sachet: '<path d="M10 7l4-3 4 3 4-3 4 3 4-3 4 3 4-3v40H10z" fill="#E9EEF7" stroke="#9AA8C4"/><rect x="14" y="17" width="20" height="14" rx="3" fill="#22A06B"/><path d="M24 20v8M20 24h8" stroke="#fff" stroke-width="2.500"/>',
  bottle: '<rect x="18" y="4" width="12" height="8" rx="2" fill="#5B6B8C"/><rect x="11" y="12" width="26" height="32" rx="7" fill="#C7773A"/><rect x="11" y="22" width="26" height="14" fill="#fff"/><path d="M17 29h14" stroke="#C7773A" stroke-width="2.500"/>',
  tube: '<path d="M12 8h24l-3 30H15z" fill="#E9EEF7" stroke="#9AA8C4"/><rect x="10" y="4" width="28" height="6" rx="1.500" fill="#9AA8C4"/><rect x="19" y="38" width="10" height="7" rx="2" fill="#D64550"/><rect x="15" y="18" width="18" height="10" fill="#D64550"/>',
};
const TINT = { tablet: ['#2F6FD6', '#1B4E9E'], spray: ['#1F9BD1', '#116E97'], lozenge: ['#E8912B', '#B3660F'], sachet: ['#22A06B', '#14704A'], bottle: ['#B4652C', '#844517'], tube: ['#D64550', '#A12A34'] };
/** A drawing of the form the medicine comes in (a plain unbranded carton, not a photograph of any real package). */
export function medIcon(form, name = '') {
  const [c1, c2] = TINT[form], label = name.replace(/\s*\(.*$/, ''), strength = (/\d[\d,]*\s?(mg|%)/.exec(name) || [''])[0];
  const [first, ...rest] = label.replace(strength, '').trim().split(' ');
  const text = (y, size, weight, fill, value) => '<text x="8" y="' + y + '" font-family="system-ui,sans-serif" font-size="' + size + '" font-weight="' + weight + '" fill="' + fill + '"' + (value.length * size * 0.56 > 45 ? ' textLength="45" lengthAdjust="spacingAndGlyphs"' : '') + '>' + value + '</text>';
  return '<svg viewBox="0 0 96 80" width="92" height="77" aria-hidden="true">' +
    '<ellipse cx="50" cy="75" rx="42" ry="4" fill="#0b1530" opacity=".10"/>' +
    '<path d="M4 16l8-9h58l-8 9z" fill="#F4F6FA" stroke="#C3CCDD"/><path d="M62 16l8-9v55l-8 10z" fill="' + c2 + '"/>' +
    '<rect x="4" y="16" width="58" height="56" fill="#fff" stroke="#C3CCDD"/><rect x="4" y="52" width="58" height="20" fill="' + c1 + '"/><rect x="4" y="52" width="58" height="4" fill="' + c2 + '"/>' +
    text(29, 8, 800, '#0b1530', first) + text(38, 6.5, 600, '#4a5878', rest.slice(0, 2).join(' ')) + text(48, 7.5, 800, c1, strength) +
    '<g transform="translate(54 34) scale(.86)">' + ICONS[form] + '</g></svg>';
}

const SPEC = { T: 'Terapevt', N: 'Nevrolog', Tr: 'Travmatolog', K: 'Kardiolog', G: 'Gastroenterolog', L: 'LOR', D: 'Dermatolog', P: 'Pediatr', E: 'Endokrinolog', U: 'Urolog', Gn: 'Ginekolog', O: 'Oftalmolog', Ps: 'Psixiatr',
  I: 'Infeksionist', X: 'Jarroh', St: 'Stomatolog', Pu: 'Pulmonolog', R: 'Revmatolog', H: 'Gematolog', On: 'Onkolog', A: 'Allergolog' };
const KB = new Map(KNOWLEDGE.trim().split('\n').map((line) => [line.split('|')[0], line.split('|')]));
const LIST = DISEASE_ROWS.trim().split('\n').map((line) => {
  const [page, name, areas, spec, signs, , care] = line.split('|');
  const [, common, weights = '', course = '', kinds = '', more = ''] = KB.get(page) || [page, '1'];
  return { page, name, areas: [...areas.split(' '), ...more.split(' ')], spec, signs, care, common: Number(common), course, kinds: kinds.split(','),
    has: new Map(weights.split(' ').filter(Boolean).map((w) => [w.slice(0, -1), Number(w.slice(-1))])) };
});
const AREAS = [
  [/^(head|occ|brain)$/, 'brain head'], [/^eyes$/, 'eye'], [/^ear/, 'ear'], [/^(mouth|t[1-4][1-8])$/, 'mouth'], [/^(throat|thyroid)$/, 'throat thyroid nose'], [/^neckB$/, 'spine'],
  [/^chest/, 'heart lung'], [/^lung/, 'lung'], [/^heart$/, 'heart'], [/^scap/, 'spine lung'], [/^(epi|stomach|pancreas)$/, 'stomach liver pancreas'], [/^(liver|gallbladder)$/, 'liver gallbladder'],
  [/^abdR$/, 'liver gallbladder intestine kidney'], [/^abdL$/, 'stomach intestine kidney blood'], [/^pelvis$/, 'intestine bladder repro'], [/^(smallInt|colon|appendix)$/, 'intestine'], [/^bladder$/, 'bladder'],
  [/^spleen$/, 'blood'], [/^kidney/, 'kidney'], [/^(midback|low|sacrum)/, 'spine kidney'], [/^(sh|uarm|farm|hand)/, 'arm joint'], [/^(knee|popl)/, 'joint leg'], [/^(thigh|ham|shin|calf|foot|heel)/, 'leg vessel']
];
// How each illness is usually treated. Operations are a surgeon's decision; this only says what tends to happen.
const words = (t) => new Set(t.split(' '));
const URGENT = words('stroke transientischemicattack meningitis heartattack anaphylaxis sepsis pulmonaryembolism appendicitis rabies tetanus retinaldisorders guillainbarresyndrome');
const OPERATION = words('appendicitis cataract hernia gallstones retinaldisorders skincancer colorectalcancer');
const MAYBE_OPERATION = words('tonsillitis gallbladderdiseases kidneystones uterinefibroids hemorrhoids varicoseveins fractures dislocations herniateddisk spinalstenosis kneeinjuriesanddisorders shoulderinjuriesanddisorders carpaltunnelsyndrome osteoarthritis enlargedprostatebph endometriosis ovariancysts diverticulosisanddiverticulitis braintumors thyroidcancer breastcancer lungcancer cervicalcancer bladdercancer prostatecancer pancreaticcancer oralcancer coronaryarterydisease heartvalvediseases glaucoma crohnsdisease ulcerativecolitis testiculardisorders burns');
const AT_HOME = words('commoncold flu headache gerd indigestion diarrhea sprainsandstrains musclecramps cankersores coldsores');
export function treatmentOf(page) {
  const surgery = OPERATION.has(page) ? 'Odatda operatsiya qilinadi, qarorni jarroh qabul qiladi.' : MAYBE_OPERATION.has(page) ? 'Ba’zan operatsiya kerak bo‘ladi, jarroh ko‘rigidan keyin aniqlanadi.' : '';
  if (URGENT.has(page)) return { kind: 'urgent', label: 'Shoshilinch', text: 'Zudlik bilan shifoxonaga.' + (surgery ? ' ' + surgery : '') };
  if (surgery) return { kind: 'surgery', label: OPERATION.has(page) ? 'Operatsiya' : 'Operatsiya bo‘lishi mumkin', text: surgery };
  if (AT_HOME.has(page)) return { kind: 'home', label: 'Uyda', text: 'Yengil kechsa uyda davolanadi, operatsiya kerak emas.' };
  return { kind: 'doctor', label: 'Shifokor dorisi', text: 'Davoni shifokor belgilaydi, odatda operatsiyasiz.' };
}

const WOUND = ['cut', 'abrasion', 'thermal', 'bruise', 'swelling', 'fracture'];
const MAX_QUESTIONS = 10;

/** What the profile already tells, so that it is not asked again. */
function known(person) {
  const out = {};
  if (person && person.age != null) out.old_age = person.age >= 50;
  if (person && /diabet|qandli/i.test(person.chronic || '')) out.diabetes = true;
  if (person && person.gender === 'M') out.pregnant_bp = false;
  return out;
}

/** Illnesses of this place with how likely each is given the answers so far: most likely first. */
export function rank(seg, person) {
  const areas = (AREAS.find(([re]) => re.test(seg.code)) || [0, ''])[1].split(' ');
  const gender = person && person.gender, a = { ...known(person), ...seg.a };
  const fits = LIST.filter((d) => d.areas.some((x) => areas.includes(x)) && !(gender === 'M' && d.spec === 'Gn') && !(gender === 'F' && d.spec === 'U' && d.areas.includes('repro')));
  const scored = fits.map((d) => {
    let s = (d.common - 1) * 0.7;
    for (const [id, value] of Object.entries(a)) {
      const w = d.has.get(id) || 0;
      if (value === true) s += w ? w * 1.1 : -0.5;
      else if (value === false) s -= w * 0.9;
    }
    if ((d.course === 'a' && seg.dur >= 3) || (d.course === 'c' && seg.dur <= 1)) s -= 1.5;
    if (d.kinds.includes(seg.kind)) s += 0.5;
    return { d, s, evidence: [...d.has.keys()].some((id) => a[id] === true) };
  }).sort((x, y) => y.s - x.s);
  const total = scored.reduce((n, x) => n + Math.exp(x.s), 0);
  return scored.map((x) => ({ ...x, p: Math.exp(x.s) / total }));
}

/**
 * The next question for this place, or null when there is enough to answer. `asked` is the ids already shown:
 * first the safety questions, then whichever symptom best tells the remaining illnesses apart.
 */
export function nextQuestion(seg, person, asked) {
  const safety = questionsFor(seg.code, seg.kind), seen = new Set([...asked, ...Object.keys({ ...known(person), ...seg.a })]);
  const wound = WOUND.includes(seg.kind);
  const first = safety.find((q) => (wound || q.danger) && !seen.has(q.id));
  if (first || wound) return first || null;

  const ranked = rank(seg, person), own = new Set(safety.filter((q) => q.danger).map((q) => q.id));
  const count = asked.filter((id) => !own.has(id)).length;
  if (count >= MAX_QUESTIONS || (count >= 5 && ranked[0] && ranked[0].p > 0.7)) return null;
  const top = ranked.slice(0, 12), sum = top.reduce((n, x) => n + x.p, 0);
  let best = null, gain = 0.02;
  for (const id of new Set(top.flatMap((x) => [...x.d.has.keys()]))) {
    const q = SYMPTOM_QUESTIONS[id];
    if (!q || seen.has(id)) continue;
    const share = top.reduce((n, x) => n + (x.p / sum) * ((x.d.has.get(id) || 0) / 3), 0);
    const g = share * (1 - share) + (q.danger && top.slice(0, 6).some((x) => x.p >= 0.06 && x.d.has.get(id) === 3) ? 0.15 : 0);
    if (g > gain) { gain = g; best = q; }
  }
  return best;
}

const describe = ({ d, p }) => ({ page: d.page, name: d.name, signs: d.signs, care: d.care.charAt(0).toUpperCase() + d.care.slice(1), spec: SPEC[d.spec], match: p >= 0.45 ? 'yuqori' : p >= 0.2 ? 'o‘rtacha' : 'past', treat: treatmentOf(d.page) });

const COLD = 'Ko‘p iliq suyuqlik iching, dam oling, xonani shamollatib turing. Antibiotik shamollash va grippga ta’sir qilmaydi.';
const STOMACH = 'Oz-ozdan ovqatlaning, achchiq va yog‘li ovqatdan, chekishdan saqlaning. Yotishdan 3 soat oldin ovqatlanmang.';
const GUT = 'Eng muhimi suyuqlikni tiklash. Yengil ovqat yeng.';
const MUSCLE = 'Og‘ir yuk ko‘tarmang, yengil harakat qiling, iliq kompress mumkin.';
const cold = (seg, y) => ['paracetamol', 'saline', ...(y.throat_swallow || seg.code === 'throat' ? ['lozenge'] : []), ...(y.lung_sputum ? ['ambroxol'] : []), 'xylo', ...(y.fever || y.high_fever ? ['ors'] : [])].slice(0, 5);
/** The mild illnesses that may be treated at home: [medicines, advice]. */
const MILD = {
  commoncold: [cold, COLD], flu: [cold, COLD],
  headache: [() => ['paracetamol', 'ibuprofen'], 'Dam oling, suv iching, ekrandan tanaffus qiling.'],
  gerd: [() => ['antacid'], STOMACH], indigestion: [() => ['antacid'], STOMACH],
  gastroenteritis: [() => ['ors', 'smecta'], GUT], diarrhea: [() => ['ors', 'smecta'], GUT],
  sprainsandstrains: [() => ['gel', 'paracetamol', 'ibuprofen'], MUSCLE], backpain: [() => ['gel', 'paracetamol', 'ibuprofen'], MUSCLE],
};

/**
 * seg: {code, pain, kind, dur, a}; person: {age, gender, pregnant, allergies, chronic} or null.
 * Returns {level: 'urgent'|'doctor'|'home', title, why[], spec, top, others[], meds[], blocked[], home}.
 */
export function adviceFor(seg, person, spec) {
  const y = seg.a || {};
  const wound = WOUND.includes(seg.kind) || seg.kind === 'bite';
  const ranked = wound ? [] : rank(seg, person);
  const top = ranked[0] ? describe(ranked[0]) : null;
  const base = { spec: (top && top.spec) || spec, top, others: ranked.slice(1).map(describe), meds: [], blocked: [], home: '' };
  // the appendix: pain low on the right that moved there, or gets worse on walking, with fever or sickness
  const surgical = /^(abdR|appendix)$/.test(seg.code) && (y.abd_moved || y.abd_walk) && (y.fever || y.nausea);
  const grave = top && top.treat.kind === 'urgent' && ranked[0].evidence && ranked[0].p >= 0.25;
  if (answered(seg).some((r) => r.urgent) || seg.pain >= 8 || surgical || grave) {
    return { ...base, level: 'urgent', title: 'Zudlik bilan shifoxonaga', spec: surgical ? 'Jarroh' : base.spec,
      why: [surgical ? 'Ko‘richak yallig‘lanishiga o‘xshash belgilar bor. Operatsiya kerakligini faqat jarroh ko‘rib aytadi. Og‘riq qoldiruvchi ichmang, ovqat yemang.' : 'Javoblaringizda xavfli belgi bor. 103 ga qo‘ng‘iroq qiling.'] };
  }
  const mild = !wound && ranked[0] && ranked[0].evidence && !/^(chest|heart)/.test(seg.code) ? MILD[ranked[0].d.page] : null;
  const why = [];
  if (questionsFor(seg.code, seg.kind).some((q) => q.danger && typeof y[q.id] !== 'boolean')) why.push('Xavfli belgilar haqidagi savollarning hammasiga javob berilmagan.');
  if (seg.pain >= 6) why.push('Og‘riq kuchli.');
  if (seg.dur >= 3 || (y.fever && seg.dur >= 2)) why.push('Shikoyat uzoq davom etyapti.');
  if (person && person.pregnant) why.push('Homiladorlikda dorini faqat shifokor tanlaydi.');
  if (person && person.age != null && (person.age < 18 || person.age >= 65)) why.push(person.age < 18 ? '18 yoshgacha dorini shifokor tanlaydi.' : '65 yoshdan keyin dorini shifokor tanlaydi.');
  if (!mild) why.push(ranked[0] && ranked[0].p < 0.2 ? 'Javoblar bo‘yicha bitta sabab aniq ajralmadi, ko‘rik kerak.' : 'Buni tasdiqlash va davolash uchun shifokor ko‘rigi kerak.');
  if (why.length) return { ...base, level: 'doctor', title: 'Shifokor ko‘rigi kerak', why };

  const chronic = String((person && person.chronic) || '').toLowerCase(), allergies = String((person && person.allergies) || '').toLowerCase();
  if (person) {
    for (const id of mild[0](seg, y)) {
      const m = MEDS[id];
      if (m.allergy && m.allergy.test(allergies)) base.blocked.push({ name: m.name, why: 'allergiyangiz bor' });
      else if (m.avoid && m.avoid.test(chronic)) base.blocked.push({ name: m.name, why: 'surunkali kasalligingizga to‘g‘ri kelmaydi' });
      else base.meds.push(m);
    }
  }
  return { ...base, level: 'home', title: 'Uyda davolansa bo‘ladi', why: ['3 kunda yaxshilanmasa yoki yomonlashsa, shifokorga boring.'], home: mild[1], needProfile: !person };
}
