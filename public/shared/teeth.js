// The 32 adult teeth, numbered the way dentists do (FDI): quadrant 1–4, then 1 (middle) to 8 (wisdom tooth).
const KIND = ['', 'markaziy kurak tish', 'yon kurak tish', 'qoziq tish', 'birinchi kichik oziq tish', 'ikkinchi kichik oziq tish', 'birinchi katta oziq tish', 'ikkinchi katta oziq tish', 'aql tishi'];
const QUADRANT = { 1: 'Yuqori o‘ng', 2: 'Yuqori chap', 3: 'Pastki chap', 4: 'Pastki o‘ng' };
export const TOOTH_NAMES = {};
for (const q of [1, 2, 3, 4]) for (let n = 1; n <= 8; n++) TOOTH_NAMES['t' + q + n] = QUADRANT[q] + ' ' + KIND[n] + ' (' + q + n + ')';
export const TOOTH_QUADRANT = QUADRANT;
