// In-app map of pharmacies and of hospitals, polyclinics and clinics: <place-map kind="pharmacy|health">.
// The places (from OpenStreetMap) ship with the app and show without the internet; only the map pictures need it.
import { esc, icon, t } from './core.js';

const TILE = 256, TASHKENT = { lat: 41.3111, lng: 69.2797 };
// Where the map jumps to for each region (its main city); the whole country is seen from further off.
const REGIONS = [['O‘zbekiston bo‘yicha', 41.4, 64.6, 5], ['Toshkent shahri', 41.3111, 69.2797, 12], ['Toshkent viloyati', 41.0058, 69.3578, 10], ['Andijon', 40.7821, 72.3442, 12], ['Buxoro', 39.7747, 64.4286, 12], ['Farg‘ona', 40.3864, 71.7864, 12], ['Jizzax', 40.1158, 67.8422, 12], ['Namangan', 40.9983, 71.6726, 12], ['Navoiy', 40.0844, 65.3792, 12], ['Qashqadaryo (Qarshi)', 38.8606, 65.7891, 12], ['Qoraqalpog‘iston (Nukus)', 42.4611, 59.6166, 12], ['Samarqand', 39.6542, 66.9597, 12], ['Sirdaryo (Guliston)', 40.4897, 68.7842, 12], ['Surxondaryo (Termiz)', 37.2242, 67.2783, 12], ['Xorazm (Urganch)', 41.5504, 60.6316, 12]];
const KINDS = {
  pharmacy: { filters: [['all', 'Hammasi'], ['day', '24 soat']] },
  health: { filters: [['all', 'Hammasi'], ['hospital', 'Shifoxona'], ['poly', 'Poliklinika'], ['clinic', 'Klinika']] }
};
const LABEL = { pharmacy: 'Dorixona', hospital: 'Shifoxona', poly: 'Poliklinika', clinic: 'Klinika' };
const COLOUR = { pharmacy: '#0e9f6e', hospital: '#e0393e', poly: '#7a4ee0', clinic: '#1366d6' };
const project = (p, z) => { const w = TILE * 2 ** z, s = Math.sin((p.lat * Math.PI) / 180); return { x: ((p.lng + 180) / 360) * w, y: (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * w }; };
const unproject = (x, y, z) => { const w = TILE * 2 ** z; return { lat: (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / w))) * 180) / Math.PI, lng: (x / w) * 360 - 180 }; };
const km = (a, b) => { const r = (v) => (v * Math.PI) / 180, h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lng - a.lng) / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };

// Kept while the app is open, so that redrawing the page does not lose the map or load the list again.
const memory = {};
let file = null;
const places = () => (file = file || fetch('/data/places.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { file = null; throw e; }));

class PlaceMap extends HTMLElement {
  connectedCallback() {
    this.kind = KINDS[this.getAttribute('kind')] ? this.getAttribute('kind') : 'health';
    const fresh = !memory[this.kind];
    this.s = memory[this.kind] = memory[this.kind] || { at: TASHKENT, z: 13, filter: 'all', list: [], me: null, open: null, busy: true, note: '' };
    this.innerHTML = '<select class="input pm-region" aria-label="' + esc(t('Viloyat')) + '">' + REGIONS.map(([name], i) => '<option value="' + i + '"' + (i === (this.s.region ?? 1) ? ' selected' : '') + '>' + esc(t(name)) + '</option>').join('') + '</select><div class="pm-chips"></div><div class="pm-box"><div class="pm-tiles"></div><div class="pm-pins"></div>' +
      '<div class="pm-tools"><button type="button" data-act="in" aria-label="+">+</button><button type="button" data-act="out" aria-label="−">−</button><button type="button" data-act="me" aria-label="' + esc(t('Joylashuvim')) + '">' + icon('navigation', 18) + '</button></div>' +
      '<a class="pm-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a></div><div class="pm-list"></div>';
    this.box = this.querySelector('.pm-box');
    this.tiles = new Map();
    this.gestures();
    this.querySelector('select').addEventListener('change', (e) => this.go(Number(e.target.value)));
    this.addEventListener('click', (e) => this.click(e));
    this.watcher = new ResizeObserver(() => this.draw());
    this.watcher.observe(this.box);
    this.draw(); this.fill();
    this.load();
    if (fresh) this.locate(false);
  }
  disconnectedCallback() { this.watcher.disconnect(); }

  async load() {
    const s = this.s;
    if (!s.list.length) {
      try { s.list = (await places())[this.kind].map(([lat, lng, type, name, address, hours, phone], i) => ({ id: 'p' + i, lat, lng, type, name, address, hours, phone, day: hours === '24/7' })); s.note = ''; }
      catch { s.note = 'Ro‘yxatni ochib bo‘lmadi'; }
    }
    s.busy = false;
    this.fill(); this.draw();
  }

  go(i) {
    const [, lat, lng, z] = REGIONS[i];
    Object.assign(this.s, { region: i, at: { lat, lng }, z, open: null });
    this.fill(); this.draw();
  }

  draw() {
    const w = this.box.clientWidth, h = this.box.clientHeight, s = this.s;
    if (!w) return;
    const c = project(s.at, s.z), left = c.x - w / 2, top = c.y - h / 2, n = 2 ** s.z, keep = new Set(), layer = this.querySelector('.pm-tiles');
    for (let x = Math.floor(left / TILE); x * TILE < left + w; x++) for (let y = Math.floor(top / TILE); y * TILE < top + h; y++) {
      if (y < 0 || y >= n) continue;
      const key = s.z + '/' + (((x % n) + n) % n) + '/' + y;
      keep.add(key);
      let img = this.tiles.get(key);
      if (!img) { img = new Image(); img.alt = ''; img.draggable = false; img.src = 'https://tile.openstreetmap.org/' + key + '.png'; this.tiles.set(key, img); layer.append(img); }
      img.style.transform = 'translate(' + Math.round(x * TILE - left) + 'px,' + Math.round(y * TILE - top) + 'px)';
    }
    for (const [key, img] of this.tiles) if (!keep.has(key)) { img.remove(); this.tiles.delete(key); }
    const pin = (p, cls, colour, attrs) => { const q = project(p, s.z), x = q.x - left, y = q.y - top; return x < -20 || y < -20 || x > w + 20 || y > h + 20 ? '' : '<button type="button" class="' + cls + '" style="left:' + x.toFixed(1) + 'px;top:' + y.toFixed(1) + 'px;--c:' + colour + '" ' + attrs + '></button>'; };
    this.querySelector('.pm-pins').innerHTML = this.shown().slice().sort((a, b) => km(s.at, a) - km(s.at, b)).slice(0, 250).map((p) => pin(p, 'pm-pin' + (p.id === s.open ? ' on' : ''), COLOUR[p.type], 'data-act="pick" data-v="' + p.id + '" aria-label="' + esc(p.name) + '"')).join('') + (s.me ? pin(s.me, 'pm-me', '#1366d6', 'tabindex="-1"') : '');
  }

  shown() { const f = this.s.filter; return this.s.list.filter((p) => f === 'all' || (f === 'day' ? p.day : p.type === f)); }

  // The filter buttons and the list under the map.
  fill() {
    const s = this.s, from = s.region === undefined ? s.me || s.at : s.at, list = this.shown().map((p) => ({ ...p, km: km(from, p) })).sort((a, b) => a.km - b.km);
    this.querySelector('.pm-chips').innerHTML = KINDS[this.kind].filters.map(([v, label]) => '<button type="button" data-act="filter" data-v="' + v + '" aria-pressed="' + (s.filter === v) + '">' + esc(t(label)) + '</button>').join('');
    const card = (p) => '<div class="pm-card' + (p.id === s.open ? ' on' : '') + '"><button type="button" data-act="pick" data-v="' + p.id + '"><i style="--c:' + COLOUR[p.type] + '"></i><span><b>' + esc(p.name || t(LABEL[p.type])) + '</b><small>' + esc([t(LABEL[p.type]), p.km < 1 ? Math.round(p.km * 1000) + ' m' : p.km.toFixed(1) + ' km', p.address, p.hours].filter(Boolean).join(' · ')) + '</small></span></button>' +
      (p.id === s.open ? '<div class="pm-acts"><a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="https://yandex.uz/maps/?rtext=' + (s.me ? s.me.lat + ',' + s.me.lng : '') + '~' + p.lat + ',' + p.lng + '">' + icon('navigation', 16) + esc(t('Yo‘l ko‘rsatish')) + '</a>' + (p.phone ? '<a class="btn btn-sm" href="tel:' + esc(p.phone.replace(/[^+\d]/g, '')) + '">' + icon('phone', 16) + esc(p.phone) + '</a>' : '') + '</div>' : '') + '</div>';
    const open = list.find((p) => p.id === s.open);
    this.querySelector('.pm-list').innerHTML = (s.note ? '<p class="alert warn sm">' + esc(t(s.note)) + '</p>' : '') +
      (list.length ? '<p class="xs muted">' + list.length + ' ' + esc(t('ta joy topildi')) + '</p>' + (open ? card(open) : '') + list.filter((p) => p !== open).slice(0, 40).map(card).join('') : s.busy || s.note ? '' : '<p class="sm muted">' + esc(t('Bu turdagi joy topilmadi')) + '</p>');
  }

  // Goes to where the person is; without permission it stays on Tashkent.
  locate(asked) {
    const fail = () => { if (asked) { this.s.note = 'Joylashuvga ruxsat berilmadi'; this.fill(); } };
    if (!navigator.geolocation) { fail(); return; }
    navigator.geolocation.getCurrentPosition((p) => {
      const here = { lat: p.coords.latitude, lng: p.coords.longitude };
      if (!asked && this.s.region !== undefined) return; // a region was already chosen
      Object.assign(this.s, { me: here, at: here, z: 14, note: '', region: undefined });
      this.draw(); this.fill();
    }, fail, { enableHighAccuracy: true, timeout: 8000 });
  }

  zoom(step) { this.s.z = Math.max(5, Math.min(18, this.s.z + step)); this.draw(); }

  click(e) {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const s = this.s, { act, v } = el.dataset;
    if (act === 'in') this.zoom(1);
    else if (act === 'out') this.zoom(-1);
    else if (act === 'me') this.locate(true);
    else if (act === 'filter') { s.filter = v; s.open = null; this.fill(); this.draw(); }
    else if (act === 'pick') {
      const p = s.list.find((x) => x.id === v);
      if (!p) return;
      s.open = v; s.at = { lat: p.lat, lng: p.lng }; s.z = Math.max(s.z, 16);
      this.fill(); this.draw();
      this.box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }

  gestures() {
    const fingers = new Map();
    let spread = 0, moved = false;
    const gap = () => { const [p, q] = [...fingers.values()]; return Math.hypot(p.x - q.x, p.y - q.y); };
    this.box.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, a')) return;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { this.box.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      moved = false;
      if (fingers.size === 2) spread = gap();
    });
    this.box.addEventListener('pointermove', (e) => {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const dx = e.clientX - f.x, dy = e.clientY - f.y;
      fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (fingers.size === 2) {
        const g = gap();
        if (g > spread * 1.5 || g < spread / 1.5) { this.zoom(g > spread ? 1 : -1); spread = g; }
        return;
      }
      const c = project(this.s.at, this.s.z);
      this.s.at = unproject(c.x - dx, c.y - dy, this.s.z);
      moved = true;
      this.draw();
    });
    const up = (e) => { fingers.delete(e.pointerId); if (moved && !fingers.size) this.fill(); };
    this.box.addEventListener('pointerup', up);
    this.box.addEventListener('pointercancel', up);
    this.box.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  }
}
customElements.define('place-map', PlaceMap);
