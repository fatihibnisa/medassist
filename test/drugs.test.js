import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DRUGS } from '../src/drugs.js';
import { findDrugs, rough } from '../public/js/drug-search.js';

test('the catalogue has over 1000 unique entries', () => {
  assert.ok(DRUGS.length >= 1000);
  assert.equal(new Set(DRUGS.map((d) => d.code)).size, DRUGS.length);
  assert.ok(DRUGS.every((d) => d.name && d.form));
});

test('typing a few letters finds the medicine in any spelling', () => {
  for (const q of ['parats', 'paracet', 'параце']) assert.equal(findDrugs(DRUGS, q)[0].name, 'Paratsetamol', q);
  assert.equal(findDrugs(DRUGS, 'amoxicil')[0].name, 'Amoksitsillin');
  assert.equal(findDrugs(DRUGS, '').length, 0);
  assert.equal(rough('Sefazolin'), rough('cefazolin'));
});
