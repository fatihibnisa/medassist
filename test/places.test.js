import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placeOf, placeCodes, fitsPlace } from '../public/shared/disease-places.js';
import { DISEASE_ROWS } from '../public/js/diseases-data.js';
import { SEGMENT_CODES } from '../public/shared/clinical.js';

test('every illness has a named place made of real codes', () => {
  for (const line of DISEASE_ROWS.trim().split('\n')) {
    const page = line.split('|')[0], p = placeOf(page);
    assert.ok(p && p.names.length, page);
    assert.deepEqual(placeCodes(page).filter((c) => !SEGMENT_CODES.includes(c)), [], page);
  }
});

test('an illness is offered only at its own place', () => {
  assert.ok(fitsPlace('appendicitis', 'appendix') && fitsPlace('appendicitis', 'abdR'));
  assert.ok(!fitsPlace('appendicitis', 'abdL') && !fitsPlace('kneeinjuriesanddisorders', 'footR'));
  assert.ok(fitsPlace('toothdecay', 't36') && fitsPlace('eczema', 'farmL', 'rash') && !fitsPlace('eczema', 'farmL', 'dull'));
});
