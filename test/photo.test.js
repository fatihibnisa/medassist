import { test } from 'node:test';
import assert from 'node:assert/strict';
import { photoGuide, PHOTO_GUIDES } from '../public/shared/photo-guide.js';
import fs from 'node:fs';

const keys = (segs) => photoGuide(segs).map((g) => g.key);
test('a photo is asked for where it helps, never of intimate places', () => {
  assert.deepEqual(keys([{ code: 't36', kind: 'dull' }, { code: 't37', kind: 'sharp' }]), ['tooth']);
  assert.deepEqual(keys([{ code: 'farmL', kind: 'rash' }, { code: 'throat', kind: 'burn' }]), ['skin', 'throat']);
  assert.deepEqual(keys([{ code: 'pelvis', kind: 'rash' }]), ['private']);
  assert.deepEqual(keys([{ code: 'head', kind: 'press' }]), []);
});

test('every line of the guidance is translated', () => {
  const dict = fs.readFileSync(new URL('../public/js/i18n-dict.js', import.meta.url), 'utf8');
  for (const [title, how] of Object.values(PHOTO_GUIDES)) for (const line of [title, ...how]) assert.ok(dict.includes(JSON.stringify(line)), line);
});
