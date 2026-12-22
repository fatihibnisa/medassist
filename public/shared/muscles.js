// Which muscle lies under a tapped point of the 3D body. Approximate, from surface anatomy: the model is one
// mesh without names. spot = [h: 0 crown … 1 sole, x: offset from the midline / height (+ = patient's left),
// z: depth / height, back: 1 when tapped from behind].
export function muscleAt(code, spot) {
  if (!Array.isArray(spot)) return '';
  const [h, x, , back] = spot, ax = Math.abs(x), at = (...rules) => (rules.find(([ok]) => ok) || rules[rules.length - 1])[1];
  const c = code.replace(/(R|L)$/, '');
  if (c === 'head') return at([h < 0.045, 'Peshona mushagi'], [ax > 0.028 && h < 0.08, 'Chakka mushagi'], [ax > 0.022, 'Chaynov mushagi'], [true, 'Yuz mimika mushaklari']);
  if (c === 'occ') return 'Ensa mushagi';
  if (c === 'ear') return 'Quloq atrofi';
  if (c === 'throat') return at([ax > 0.018, 'To‘sh-o‘mrov-so‘rg‘ichsimon mushak'], [true, 'Til osti (bo‘yin oldi) mushaklari']);
  if (c === 'neckB') return at([ax < 0.022 && h < 0.16, 'Bo‘yin tasmasimon mushagi'], [true, 'Trapetsiyasimon mushak, yuqori qismi']);
  if (c === 'sh') return back ? 'Deltasimon mushak, orqa tolalari' : at([ax < 0.12, 'Deltasimon mushak, oldingi tolalari'], [true, 'Deltasimon mushak, o‘rta tolalari']);
  if (c === 'chest') return at([ax < 0.012, 'To‘sh suyagi sohasi'], [h > 0.255 && ax > 0.065, 'Oldingi tishsimon mushak'], [true, 'Ko‘krak katta mushagi']);
  if (c === 'scap') return at([ax < 0.035 && h < 0.24, 'Trapetsiyasimon mushak, o‘rta qismi'], [h < 0.225, 'Qirra osti mushagi (kurak)'], [ax > 0.075, 'Katta yumaloq mushak'], [true, 'Orqaning keng mushagi']);
  if (c === 'uarm') return back ? 'Uch boshli mushak (triceps)' : 'Ikki boshli mushak (biceps)';
  if (c === 'farm') return back ? 'Bilak yozuvchi mushaklari' : 'Bilak bukuvchi mushaklari';
  if (c === 'hand') return back ? 'Qo‘l orqasi paylari' : 'Kaft mushaklari';
  if (c === 'epi') return at([ax < 0.035, 'Qorin to‘g‘ri mushagi, yuqori qismi'], [true, 'Qorin tashqi qiyshiq mushagi']);
  if (c === 'abd') return at([ax < 0.04, 'Qorin to‘g‘ri mushagi'], [true, 'Qorin tashqi qiyshiq mushagi']);
  if (c === 'pelvis') return at([h < 0.47 && ax < 0.035, 'Qorin to‘g‘ri mushagi, pastki qismi'], [ax > 0.04, 'Yonbosh-bel mushagi (chov)'], [true, 'Qov sohasi']);
  if (c === 'midback') return at([ax < 0.035, 'Umurtqani tiklovchi mushak'], [true, 'Orqaning keng mushagi']);
  if (c === 'low') return at([ax < 0.04, 'Umurtqani tiklovchi mushak (bel)'], [true, 'Bel kvadrat mushagi sohasi']);
  if (c === 'sacrum') return at([ax < 0.015, 'Dumg‘aza sohasi'], [ax > 0.07 && h < 0.49, 'Dumba o‘rta mushagi'], [true, 'Dumba katta mushagi']);
  if (c === 'thigh') return at([ax < 0.04, 'Yaqinlashtiruvchi mushaklar (ichki son)'], [ax > 0.085, 'Keng fassiyani taranglovchi mushak (tashqi son)'], [h > 0.63 && ax < 0.055, 'To‘rt boshli mushak, ichki boshi'], [true, 'To‘rt boshli mushak (son old)']);
  if (c === 'ham') return at([h < 0.54, 'Dumba katta mushagi'], [ax < 0.055, 'Yarim pay va yarim parda mushaklar'], [true, 'Sonning ikki boshli mushagi']);
  if (c === 'knee') return 'Tizza qopqog‘i va paylari';
  if (c === 'popl') return 'Tizza osti chuqurchasi';
  if (c === 'shin') return at([ax < 0.05, 'Katta boldir suyagi ichki yuzasi'], [true, 'Oldingi katta boldir mushagi']);
  if (c === 'calf') return at([h > 0.87, 'Axill payi'], [h > 0.81, 'Kambalasimon mushak'], [true, 'Boldir (ikki boshli) mushagi']);
  if (c === 'foot') return 'Oyoq panjasi ust paylari';
  if (c === 'heel') return at([h > 0.965, 'Tovon va kaft osti paylari'], [true, 'Axill payi']);
  return '';
}
