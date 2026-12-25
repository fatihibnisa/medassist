// What picture helps the doctor, asked only where a photo really shows something.
const G = {
  tooth: ['Tishingizni rasmga oling', ['Yorug‘ joyda turing, chaqnoqni yoqing', 'Barmoq yoki toza qoshiq bilan lab va yonoqni torting', 'Og‘riyotgan tish va milk yaqindan, aniq ko‘rinsin', 'Yana bitta rasm: og‘izni ochib, butun tishlar qatori']],
  throat: ['Tomog‘ingizni rasmga oling', ['Yorug‘likka qarab og‘zingizni katta oching', 'Tilni chiqarib “a-a-a” deng', 'Chaqnoq bilan tomoqning orqa devori va bodomcha bezlari ko‘rinsin']],
  eye: ['Ko‘zingizni rasmga oling', ['Kunduzgi yorug‘likda, chaqnoqsiz', 'Ko‘zni ochib, 15–20 sm masofadan oling', 'Ikkala ko‘z bitta rasmda ham bo‘lsin, solishtirish uchun']],
  ear: ['Qulog‘ingizni rasmga oling', ['Sochni orqaga yig‘ing', 'Quloq tashqaridan va orqa tomoni ko‘rinsin', 'Quloq ichiga hech narsa tiqmang']],
  skin: ['Terining o‘sha joyini rasmga oling', ['Kunduzgi yorug‘likda, filtrsiz', 'Bitta rasm uzoqroqdan, joylashuvi ko‘rinsin', 'Bitta rasm yaqindan (10–15 sm), aniq bo‘lsin', 'O‘lchami bilinishi uchun yoniga tanga yoki chizg‘ich qo‘ying']],
  wound: ['Jarohatni rasmga oling', ['Qon to‘xtamayotgan bo‘lsa, rasmga vaqt ketkazmang: 103', 'Bog‘lamni kuchlab ko‘chirmang', 'Kunduzgi yorug‘likda, yaqindan va uzoqroqdan', 'Yoniga tanga yoki chizg‘ich qo‘ying']],
  swelling: ['Shishgan joyni rasmga oling', ['Sog‘lom tomon bilan birga bitta rasmga oling', 'Old va yon tomondan', 'Kuch bilan qimirlatmang yoki bosmang']],
  private: ['Intim joyni rasmga olmang', ['Bunday joyni shifokorga ko‘rikda ko‘rsating', 'Bor tahlil natijalarini biriktirishingiz mumkin']]
};
const INTIMATE = new Set(['pelvis', 'sacrum']);
const BY_PLACE = [[/^(t[1-4][1-8]|mouth)$/, 'tooth'], [/^throat$/, 'throat'], [/^eyes$/, 'eye'], [/^ear[LR]$/, 'ear']];
const BY_KIND = { rash: 'skin', bite: 'skin', cut: 'wound', abrasion: 'wound', thermal: 'wound', bruise: 'swelling', swelling: 'swelling', fracture: 'swelling' };

export function photoGuide(segments) {
  const found = new Set();
  for (const s of segments) {
    const place = BY_PLACE.find(([re]) => re.test(s.code)), kind = BY_KIND[s.kind];
    if (kind && INTIMATE.has(s.code)) found.add('private');
    else if (kind) found.add(kind);
    else if (place) found.add(place[1]);
  }
  return [...found].map((k) => ({ key: k, title: G[k][0], how: G[k][1] }));
}
export const PHOTO_GUIDES = G;
