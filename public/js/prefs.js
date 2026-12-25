// Settings kept on this device: text size, movement, vibration, Enter-to-send. Each one changes something real.
import { esc, t } from './core.js';

// A phone with little memory or few cores starts in the light mode; the switch in the settings overrides.
const weak = (navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4;
const DEFAULTS = { size: 'm', motion: true, vibrate: true, enterSend: true, lite: weak };
const read = () => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem('ma-prefs') || '{}') }; } catch { return { ...DEFAULTS }; } };
export const prefs = {
  get: (k) => read()[k],
  set(k, v) { try { localStorage.setItem('ma-prefs', JSON.stringify({ ...read(), [k]: v })); } catch { /* private mode */ } apply(); }
};
function apply() {
  const p = read(), root = document.documentElement;
  root.style.zoom = { s: '0.92', m: '', l: '1.1' }[p.size] || '';
  root.classList.toggle('no-motion', !p.motion);
  root.classList.toggle('lite', !!p.lite);
}
apply();
document.addEventListener('click', (e) => {
  if (prefs.get('vibrate') && navigator.vibrate && e.target.closest('button, a.dev, .btn')) navigator.vibrate(12);
  const el = e.target.closest('[data-pref]');
  if (!el) return;
  const k = el.dataset.pref;
  prefs.set(k, k === 'size' ? el.dataset.v : !prefs.get(k));
  // shown at once, without redrawing the page
  if (k === 'size') el.parentElement.querySelectorAll('[data-pref="size"]').forEach((b) => b.setAttribute('aria-pressed', String(b === el)));
  else el.setAttribute('aria-checked', String(prefs.get(k)));
  if (k === 'lite') setTimeout(() => location.reload(), 250); // the 3D body is built differently
});

export const sizeRow = () => '<div class="seg set-seg">' + [['s', 'Kichik'], ['m', 'O‘rta'], ['l', 'Katta']].map(([v, l]) => '<button type="button" data-pref="size" data-v="' + v + '" aria-pressed="' + (read().size === v) + '">' + esc(t(l)) + '</button>').join('') + '</div>';
export const toggleRow = (k, ic, label) => '<button type="button" class="set-row" data-pref="' + k + '" role="switch" aria-checked="' + read()[k] + '">' + ic + '<span>' + esc(t(label)) + '</span><i class="set-switch"></i></button>';
