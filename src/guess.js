// The doctor's draft from the illness list: the same ranking the patient's questions narrow down, plus the
// ICD-10 code and the medicines usually considered. NOT reviewed by a doctor.
import { rank, nextQuestion } from '../public/js/advice.js';
import { DISEASE_RX } from './disease-rx.js';
import { DRUGS } from './drugs.js';
import { placeOf, placeCodes } from '../public/shared/disease-places.js';
import { SEGMENT_NAMES } from '../public/shared/clinical.js';

// The few medicines of the formulary that have a dose, so the safety filter can check them.
const DOSED = {
  Paratsetamol: ['PARACETAMOL_500', 500, 3, 3], Ibuprofen: ['IBUPROFEN_200', 200, 3, 3], Setirizin: ['CETIRIZINE_10', 10, 1, 7],
  Loratadin: ['LORATADINE_10', 10, 1, 7], Ambroksol: ['AMBROXOL_30', 30, 3, 5], Omeprazol: ['OMEPRAZOLE_20', 20, 1, 14]
};

/** segs: [{code, pain, kind, dur, a}]. Returns a draft, or null when no answer points to any illness. */
export function guessDraft(segs, symptoms, patient) {
  const person = { age: patient.age, gender: patient.gender, pregnant: !!patient.pregnant, chronic: patient.chronic || '' };
  const fever = (symptoms || []).includes('fever');
  let best = null;
  for (const seg of segs) {
    const s = fever && seg.a.fever === undefined ? { ...seg, a: { ...seg.a, fever: true } } : seg;
    const ranked = rank(s, person);
    if (ranked[0] && ranked[0].evidence && (!best || ranked[0].p > best.ranked[0].p)) best = { seg: s, ranked };
  }
  if (!best) return null;
  const item = (x) => ({ icd10: DISEASE_RX.get(x.d.page).icd10, title: x.d.name, confidence: Math.min(0.85, Math.round(x.p * 100) / 100) }); // a share among candidates, never certainty
  const [top, ...rest] = best.ranked;
  let allergies = String(patient.allergies || '').toLowerCase();
  if (/penitsillin|penicillin|amoksi|ampitsillin/.test(allergies)) allergies += ' sefalosporin'; // possible cross-reaction
  const suggested = DISEASE_RX.get(top.d.page).medicines.filter((name) => !DRUGS.some((d) => d.name === name && d.allergy.some((w) => allergies.includes(w))));
  const next = nextQuestion(best.seg, person, []);
  return {
    diagnosis: item(top),
    place: { names: placeOf(top.d.page).names, codes: placeCodes(top.d.page) },
    differential: rest.slice(0, 3).map(item).filter((x) => x.confidence >= 0.02),
    reasoning: 'Belgilangan joy: ' + SEGMENT_NAMES[best.seg.code] + ' ' + best.seg.pain + '/10. Bemor javoblari bo‘yicha ' + best.ranked.length + ' ta kasallik orasidan eng mosi.',
    advice: [top.d.care.charAt(0).toUpperCase() + top.d.care.slice(1)],
    medicines: top.p < 0.25 ? [] : suggested.filter((n) => DOSED[n]).slice(0, 3).map((n) => ({ medicineCode: DOSED[n][0], dosageMg: DOSED[n][1], timesPerDay: DOSED[n][2], durationDays: DOSED[n][3], note: '' })),
    redFlags: ['Harorat 3 kundan ortiq tushmasa', 'Nafas qisilsa yoki og‘riq keskin kuchaysa', 'Hushdan ketish yoki qon ketish bo‘lsa'],
    questionsForDoctor: next ? [next.text] : [],
    suggested
  };
}
