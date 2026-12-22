// The "medicine sheet": what the app suggested for a mild case, kept on the phone so it can be followed later.
// It is deliberately not called or shaped like a prescription: only a doctor can write one.
const key = (uid) => 'medassist.sheets.' + (uid || 0);

export const loadSheets = (uid) => { try { return JSON.parse(localStorage.getItem(key(uid))) || []; } catch { return []; } };
const keep = (uid, list) => { try { localStorage.setItem(key(uid), JSON.stringify(list.slice(0, 10))); } catch { /* storage full or private mode */ } };

/** One sheet per illness per day: saving again replaces it. */
export function saveSheet(uid, sheet) {
  const day = new Date(sheet.at).toDateString();
  keep(uid, [sheet, ...loadSheets(uid).filter((s) => s.title !== sheet.title || new Date(s.at).toDateString() !== day)]);
}
export const removeSheet = (uid, at) => keep(uid, loadSheets(uid).filter((s) => s.at !== at));
