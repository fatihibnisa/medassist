import { app, esc, icon } from '../core.js';
import { shell } from '../ui.js';
import { mount3d } from '../body-3d.js';
import { SEGMENT_NAMES, SPECIALTIES } from '../../shared/clinical.js';
import { DISEASE_ROWS } from '../diseases-data.js';

const SPEC = { T: 'Terapevt', N: 'Nevrolog', Tr: 'Travmatolog', K: 'Kardiolog', G: 'Gastroenterolog', L: 'LOR', D: 'Dermatolog', P: 'Pediatr', E: 'Endokrinolog', U: 'Urolog', Gn: 'Ginekolog', O: 'Oftalmolog', Ps: 'Psixiatr',
  I: 'Infeksionist', X: 'Jarroh', St: 'Stomatolog', Pu: 'Pulmonolog', R: 'Revmatolog', H: 'Gematolog', On: 'Onkolog', A: 'Allergolog' };
const LIST = DISEASE_ROWS.trim().split('\n').map((line) => {
  const [page, name, areas, spec, signs, urgent, care] = line.split('|');
  return { page, name, areas: areas.split(' '), spec: SPEC[spec], signs, urgent, care };
}).sort((a, b) => a.name.localeCompare(b.name, 'uz'));

// Which disease areas belong to a tapped place on the body or a tapped organ.
const PLACES = [
  [/^(head|occ|brain)$/, 'brain head'], [/^eyes$/, 'eye'], [/^ear/, 'ear'], [/^mouth$/, 'mouth'], [/^(throat|thyroid)$/, 'throat thyroid nose'], [/^neckB$/, 'spine'],
  [/^chest/, 'heart lung'], [/^lung/, 'lung'], [/^heart$/, 'heart'], [/^scap/, 'spine lung'], [/^epi$/, 'stomach liver pancreas'], [/^abdR$/, 'liver gallbladder intestine kidney'], [/^abdL$/, 'stomach intestine kidney blood'],
  [/^pelvis$/, 'intestine bladder repro'], [/^stomach$/, 'stomach'], [/^liver$/, 'liver'], [/^gallbladder$/, 'gallbladder'], [/^pancreas$/, 'pancreas'], [/^spleen$/, 'blood'], [/^kidney/, 'kidney'],
  [/^(smallInt|colon|appendix)$/, 'intestine'], [/^bladder$/, 'bladder'], [/^(midback|low|sacrum)/, 'spine kidney'], [/^(sh|uarm|farm|hand)/, 'arm'], [/^(knee|popl)/, 'joint leg'], [/^(thigh|ham)/, 'leg'], [/^(shin|calf|foot|heel)/, 'leg vessel']
];
const areasOf = (code) => (PLACES.find(([re]) => re.test(code)) || [0, ''])[1].split(' ');
const clean = (x) => x.toLowerCase().replace(/[‘’'`ʻʼ]/g, '');

export function diseasesView() {
  const s = { view: 'front', code: '', q: '', open: '', limit: 30, sheet: false };
  const pick = (code) => { s.code = code; s.open = ''; s.limit = 30; s.sheet = true; app.render(); };
  // The panel that opens on the second tap: what can go wrong there and how it usually feels.
  const sheet = (list) => '<div class="organ-sheet-back" data-act="close"></div><section class="organ-sheet" role="dialog" aria-label="' + esc(SEGMENT_NAMES[s.code]) + '">' +
    '<div class="row between"><h3>' + esc(SEGMENT_NAMES[s.code]) + ' · belgilar</h3><button type="button" class="icon-btn" data-act="close" aria-label="Yopish">' + icon('x', 18) + '</button></div>' +
    (list.length ? list.map((d) => '<button type="button" class="organ-row" data-act="detail" data-name="' + esc(d.name) + '"><b>' + esc(d.name) + '</b><span>' + esc(d.signs) + '</span></button>').join('') : '<p class="muted">Bu joy bo‘yicha ma’lumot yo‘q.</p>') +
    '<p class="xs muted">Tashxis emas. Shoshilinch holatda 103.</p></section>';
  const card = (d) => {
    const open = s.open === d.name;
    const row = (title, text) => '<div><b class="sm">' + title + '</b><div class="sm">' + esc(text) + '</div></div>';
    return '<div class="m-card col g8"><button type="button" class="row between" data-act="open" data-name="' + esc(d.name) + '" aria-expanded="' + open + '" style="background:none;border:0;padding:0;width:100%;text-align:left;color:inherit;font:inherit">' +
      '<span class="grow"><b>' + esc(d.name) + '</b><br><span class="xs muted">' + esc(d.spec) + '</span></span>' + icon(open ? 'x' : 'next', 18) + '</button>' +
      (open ? row('Ko‘p uchraydigan belgilar', d.signs) + '<div class="alert err">' + icon('alert', 18) + '<div><b>Shoshiling:</b> ' + esc(d.urgent) + '</div></div>' + row('Maslahat', d.care) +
        '<a class="sm" href="https://medlineplus.gov/' + d.page + '.html" target="_blank" rel="noopener">Batafsil: MedlinePlus (ingliz tilida)</a>' +
        '<a class="btn btn-primary btn-block" href="#/app/doctors' + (SPECIALTIES.includes(d.spec) ? '?specialty=' + encodeURIComponent(d.spec) : '') + '">Shifokor topish</a>' : '') + '</div>';
  };
  return {
    title: 'Kasalliklar',
    html() {
      let list = LIST;
      if (s.code) { const areas = areasOf(s.code); list = list.filter((d) => d.areas.some((a) => areas.includes(a))); }
      if (s.q.trim()) { const q = clean(s.q.trim()); list = list.filter((d) => clean(d.name + ' ' + d.signs).includes(q)); }
      const tabs = '<div class="seg">' + [['front', 'Old'], ['back', 'Orqa'], ['organs', 'A‘zolar']].map(([v, l]) => '<button type="button" data-act="view" data-v="' + v + '" aria-pressed="' + (s.view === v) + '">' + l + '</button>').join('') + '</div>';
      return shell((s.sheet && s.code ? sheet(list) : '') + '<div class="col g12" style="max-width:720px">' +
        '<div class="alert info">' + icon('alert', 18) + '<div>Umumiy ma’lumot, tashxis emas. Matnni hali shifokor tekshirmagan. Shoshilinch holatda 103.</div></div>' +
        '<div class="input-group"><span class="prefix">' + icon('search', 18) + '</span><input class="input" type="search" id="kq" data-bind="q" placeholder="Kasallik yoki belgi" value="' + esc(s.q) + '"></div>' +
        '<div class="m-card col g8">' + tabs + '<div class="disease-body" style="position:relative;min-height:440px"></div></div>' +
        '<div class="row between"><h3>' + esc(s.code ? SEGMENT_NAMES[s.code] : 'Barcha kasalliklar') + ' · ' + list.length + '</h3>' + (s.code ? '<button type="button" class="btn btn-ghost btn-sm" data-act="all">Hammasi</button>' : '') + '</div>' +
        (list.length ? list.slice(0, s.limit).map(card).join('') : '<p class="muted">Hech narsa topilmadi.</p>') +
        (list.length > s.limit ? '<button type="button" class="btn btn-block" data-act="more">Yana ko‘rsatish</button>' : '') + '</div>',
      { title: 'Kasalliklar', subtitle: LIST.length + ' ta ma’lumot', back: '#/app' });
    },
    bind(k, v) { s[k] = v; s.limit = 30; app.queue(); },
    after() { mount3d(document.querySelector('.disease-body'), { view: s.view, sel: s.code ? { [s.code]: { pain: 5 } } : {}, onPick: pick }); },
    on: {
      view(el) { s.view = el.dataset.v; app.render(); },
      open(el) { s.open = s.open === el.dataset.name ? '' : el.dataset.name; app.render(); },
      all() { s.code = ''; app.render(); },
      close() { s.sheet = false; app.render(); },
      detail(el) {
        s.sheet = false; s.q = ''; s.open = el.dataset.name; s.limit = LIST.length; app.render();
        document.querySelector('[data-act=open][aria-expanded=true]')?.scrollIntoView({ block: 'center' });
      },
      more() { s.limit += 30; app.render(); }
    }
  };
}
