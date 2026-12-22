import { test } from 'node:test';
import assert from 'node:assert/strict';
import { muscleAt } from '../public/shared/muscles.js';
import { SEGMENT_PATHS, BACK_MAP } from '../public/shared/clinical.js';

test('every place names something under a tapped point, and nothing without one', () => {
  for (const code of new Set([...Object.keys(SEGMENT_PATHS), ...Object.values(BACK_MAP)])) {
    assert.ok(muscleAt(code, [0.4, 0.02, 0.05, 0]), code);
    assert.equal(muscleAt(code, undefined), '');
  }
  assert.match(muscleAt('chestL', [0.23, 0.05, 0.07, 0]), /Ko‘krak katta/);
  assert.match(muscleAt('uarmR', [0.3, -0.12, -0.02, 1]), /triceps/);
});
