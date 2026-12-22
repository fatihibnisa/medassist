import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adviceFor, nextQuestion, rank } from '../public/js/advice.js';
import { KNOWLEDGE } from '../public/js/knowledge.js';
import { DISEASE_ROWS } from '../public/js/diseases-data.js';
import { SYMPTOM_QUESTIONS } from '../public/shared/symptoms.js';

const adult = { age: 30, gender: 'M', pregnant: false, allergies: '', chronic: '' };
const safe = { throat_breath: false, throat_swallow: true, throat_cough: true, throat_nodes: false, fever: true };
const cold = { code: 'throat', pain: 3, kind: 'dull', dur: 1, a: { ...safe, runny: true, sneeze: true, tonsil_white: false, hoarse: false } };

/** Answers the app's own questions as a person with these symptoms would. */
function interview(seg, yes, person = adult) {
  const asked = [], a = {};
  for (let q; (q = nextQuestion({ ...seg, a }, person, asked)); ) { asked.push(q.id); a[q.id] = yes.includes(q.id); assert.ok(asked.length < 25); }
  return { seg: { ...seg, a }, asked };
}

test('the knowledge base covers every illness and only uses questions that exist', () => {
  const pages = new Set(DISEASE_ROWS.trim().split('\n').map((l) => l.split('|')[0]));
  const rows = KNOWLEDGE.trim().split('\n').map((l) => l.split('|'));
  assert.deepEqual([...pages].filter((p) => !rows.some((r) => r[0] === p)), []);
  for (const [page, common, weights] of rows) {
    assert.ok(pages.has(page), page);
    assert.match(common, /^[123]$/, page);
    for (const w of weights.split(' ')) assert.ok(SYMPTOM_QUESTIONS[w.slice(0, -1)] && /[123]$/.test(w), page + ' ' + w);
  }
});

test('the questions narrow down to one illness', () => {
  for (const [seg, yes, page] of [
    [{ code: 'head', pain: 5, kind: 'pulse', dur: 1 }, ['one_side', 'throbbing', 'head_light', 'head_nausea'], 'migraine'],
    [{ code: 'epi', pain: 4, kind: 'burn', dur: 3 }, ['heartburn', 'food_worse'], 'gerd'],
    [{ code: 'pelvis', pain: 4, kind: 'burn', dur: 1 }, ['urine_pain', 'urine_often'], 'urinarytractinfections'],
  ]) {
    const r = interview(seg, yes);
    assert.equal(rank(r.seg, adult)[0].d.page, page, r.asked.join());
  }
});

test('a mild cold gets home advice and 4–5 medicines', () => {
  const r = adviceFor(cold, adult, 'LOR');
  assert.equal(r.level, 'home', r.why.join());
  assert.ok(r.meds.length >= 4 && r.meds.length <= 5);
});

test('no medicines when something is urgent, unknown or needs a doctor', () => {
  for (const [seg, person, level] of [
    [{ ...cold, a: { ...cold.a, throat_breath: true } }, adult, 'urgent'],
    [{ ...cold, a: { throat_cough: true, runny: true } }, adult, 'doctor'], // the dangerous question was skipped
    [{ ...cold, pain: 7 }, adult, 'doctor'],
    [cold, { ...adult, age: 9 }, 'doctor'],
    [cold, { ...adult, gender: 'F', pregnant: true }, 'doctor'],
    [{ code: 'abdR', pain: 4, kind: 'dull', dur: 0, a: { abd_hard: false, abd_walk: true, fever: true } }, adult, 'urgent'],
  ]) {
    const r = adviceFor(seg, person, 'Terapevt');
    assert.equal(r.level, level, JSON.stringify(seg));
    assert.equal(r.meds.length, 0);
  }
});

test('allergies and chronic illnesses take medicines off the list', () => {
  const r = adviceFor(cold, { ...adult, allergies: 'paratsetamol', chronic: 'gipertoniya' }, 'LOR');
  assert.doesNotMatch(r.meds.map((m) => m.name).join(), /Paratsetamol|Ksilometazolin/);
  assert.equal(r.blocked.length, 2);
  assert.equal(adviceFor(cold, null, 'LOR').meds.length, 0);
});

test('every operation key is a real illness', async () => {
  const pages = new Set(DISEASE_ROWS.split('\n').map((l) => l.split('|')[0]));
  const src = (await import('node:fs')).readFileSync(new URL('../public/js/advice.js', import.meta.url), 'utf8');
  for (const list of src.match(/words\('[^']+'\)/g)) for (const key of list.slice(7, -2).split(' ')) assert.ok(pages.has(key), key);
});
