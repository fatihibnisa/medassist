// Search-as-you-type over the medicine list. Spelling varies (paracetamol / paratsetamol / парацетамол),
// so both the query and the names are reduced to one rough form before comparing.
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ы: 'i', э: 'e', ю: 'yu', я: 'ya', ь: '', ъ: '' };
export const rough = (text) => String(text || '').toLowerCase().replace(/[а-яё]/g, (c) => CYR[c] ?? c).replace(/[‘’'`ʻʼ]/g, '')
  .replace(/ph/g, 'f').replace(/th/g, 't').replace(/x/g, 'ks').replace(/ts/g, 's').replace(/c(?=[eiy])/g, 's').replace(/c(?!h)/g, 'k').replace(/y/g, 'i').replace(/(.)\1+/g, '$1');

/** Up to `limit` medicines for what has been typed: names starting with it first, then words, then anywhere. */
export function findDrugs(list, query, limit = 12) {
  const q = rough(query).trim();
  if (!q) return [];
  const hits = [];
  for (const m of list) {
    const name = rough(m.name), at = name.indexOf(q);
    if (at >= 0) hits.push([at === 0 ? 0 : /[ +-]/.test(name[at - 1]) ? 1 : 2, m]);
  }
  return hits.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name)).slice(0, limit).map((h) => h[1]);
}
