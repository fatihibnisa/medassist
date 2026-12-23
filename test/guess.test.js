import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guessDraft } from '../src/guess.js';
import { DISEASE_RX } from '../src/disease-rx.js';
import { DRUGS } from '../src/drugs.js';
import { DISEASE_ROWS } from '../public/js/diseases-data.js';
import { triage, ICD_PATTERN } from '../public/shared/clinical.js';

test('every illness has a code and only medicines that exist, at most ten', () => {
  const names = new Set(DRUGS.map((d) => d.name));
  for (const line of DISEASE_ROWS.trim().split('\n')) {
    const page = line.split('|')[0], rx = DISEASE_RX.get(page);
    assert.ok(rx, page);
    assert.ok(ICD_PATTERN.test(rx.icd10) || rx.icd10 === 'U07.1', page + ' ' + rx.icd10);
    assert.ok(rx.medicines.length <= 10, page);
    assert.deepEqual(rx.medicines.filter((n) => !names.has(n)), [], page);
  }
});

test('the draft follows the answers and leaves out medicines the person is allergic to', () => {
  const seg = { code: 'throat', pain: 3, kind: 'dull', dur: 1, a: { runny: true, sneeze: true, throat_cough: true } };
  const d = guessDraft([seg], [], { age: 30, gender: 'M' });
  assert.ok(d.diagnosis.title && d.differential.length <= 3 && d.diagnosis.confidence <= 0.85 && d.suggested.length);
  const allergic = guessDraft([seg], [], { age: 30, gender: 'M', allergies: 'paratsetamol' });
  assert.ok(!allergic.suggested.includes('Paratsetamol'));
  assert.equal(guessDraft([{ ...seg, a: {} }], [], { age: 30 }), null);
});

test('chest organs with breathlessness are urgent, like the chest itself', () => {
  for (const code of ['heart', 'lungL', 'lungR', 'chestL']) {
    assert.equal(triage({ segments: [{ code, pain: 6, kind: 'press', dur: 0, a: {} }], symptoms: ['breath'], patient: { age: 55 } }).severity, 'RED', code);
  }
});

test('a penicillin allergy also leaves out cephalosporins', () => {
  const seg = { code: 'throat', pain: 3, kind: 'dull', dur: 1, a: { fever: true, throat_swallow: true, tonsil_white: true } };
  const d = guessDraft([seg], [], { age: 30, allergies: 'penitsillin' });
  assert.ok(!d.suggested.some((n) => /^(Sef|Amoksi|Fenoksi)/.test(n)), d.suggested.join());
});
