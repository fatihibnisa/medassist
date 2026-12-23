import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('the public privacy page says what the app says', async () => {
  globalThis.localStorage = { getItem: () => null, setItem() {} };
  const { privacy } = await import('../public/js/privacy.js');
  const html = fs.readFileSync(new URL('../public/privacy.html', import.meta.url), 'utf8');
  for (const [heading, text] of privacy().parts) assert.ok(html.includes(heading) && html.includes(text), heading);
});
