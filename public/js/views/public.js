import { privacy, privacyHtml } from '../privacy.js';
import { esc, icon, logo, session, app, api, theme, fmtDay, fmtDate, errMsg, spinner, t, langSwitch, toast } from '../core.js';
import { shell, ornament, ikat } from '../ui.js';
import { openScanner, scanImageFile, codeFromScan } from './common.js';

const mesh = '<div class="mesh" aria-hidden="true"><i></i><i></i><i></i><i></i></div>';
function topnav() {
  const u = session.user;
  return '<div class="topnav"><div class="container"><div class="bar glass">' + logo() +
    '<div class="row nw" style="gap:8px">' + langSwitch('sm hide-xs') + '<button class="icon-btn theme-btn" data-act="theme" aria-label="' + esc(t('Mavzuni almashtirish')) + '">' + icon(theme.isDark() ? 'sun' : 'moon', 19) + '</button>' +
    (u ? '<a class="btn btn-primary btn-sm" href="' + app.homeFor(u) + '">' + esc(t('Kabinetga o‘tish')) + '</a>' : '<a class="btn btn-ghost btn-sm" href="#/login">' + esc(t('Kirish')) + '</a><a class="btn btn-primary btn-sm" href="#/register">' + esc(t('Boshlash')) + '</a>') +
    '</div></div></div></div>';
}

/* ---------------- privacy policy ---------------- */
export function privacyView() {
  return {
    title: privacy().title,
    html() {
      return mesh + topnav() + '<main class="container page enter"><article class="glass card col g12 policy"><h1>' + privacy().title + '</h1>' + privacyHtml() + '</article></main>';
    }
  };
}

/* ---------------- 404 ---------------- */
export function notFoundView() {
  return {
    title: 'Sahifa topilmadi',
    html() {
      const home = session.user ? app.homeFor(session.user) : '#/';
      return mesh + topnav() + '<main class="container page enter"><section class="nf" role="alert">' + ornament() +
        '<div class="nf-code" aria-hidden="true">404</div><h1 style="font-size:clamp(26px,4vw,40px)">' + esc(t('Sahifa topilmadi')) + '</h1>' + ikat() +
        '<p class="muted lg" style="max-width:48ch">' + esc(t('Bu manzil mavjud emas yoki ko‘chirilgan. Manzilni tekshiring yoki bosh sahifaga qayting.')) + '</p>' +
        '<div class="row center"><a class="btn btn-primary btn-lg" href="/' + home + '">' + icon('home', 20) + esc(t('Bosh sahifa')) + '</a><button class="btn btn-lg" data-act="back" data-to="' + home + '">' + icon('back', 20) + esc(t('Orqaga')) + '</button></div></section></main>';
    }
  };
}

/* ---------------- verify (pharmacy) ---------------- */
export function verifyView(params) {
  const q = params.query || new URLSearchParams();
  const s = { code: params.code || '', loading: false, result: null, error: '', pharmacy: (() => { try { return localStorage.getItem('ma-pharmacy') || ''; } catch { return ''; } })(), dispensing: false, autoScan: !!q.get('scan') };
  const check = async () => {
    const code = codeFromScan(s.code).replace(/\s+/g, '');
    if (code.length < 6) { s.error = t('Kodni to‘liq kiriting'); app.render(); return; }
    s.code = code; s.loading = true; s.error = ''; app.render();
    try { s.result = await api('/public/verify/' + encodeURIComponent(code)); s.fresh = true; setTimeout(() => { s.fresh = false; }, 800); }
    catch (e) { s.error = errMsg(e); s.result = null; }
    s.loading = false; app.render();
  };
  return {
    title: 'Retseptni tekshirish',
    html() {
      const r = s.result;
      let res = '';
      if (r && r.status === 'NOT_FOUND') res = '<div class="alert err">' + icon('alert') + '<div>' + esc(t('Bunday retsept topilmadi. Kodni qayta tekshiring.')) + '</div></div>';
      else if (r) {
        const ok = r.status === 'VALID';
        const verdict = ok && r.dispensedAt ? ['warn', 'alert', 'Dori allaqachon berilgan'] : ok ? ['ok', 'check', 'Haqiqiy retsept'] : ['err', 'x', r.status === 'CANCELLED' ? 'Bekor qilingan' : 'Muddati o‘tgan'];
        res = '<div class="glass card lg col g20 verdict ' + verdict[0] + (s.fresh ? ' anim' : '') + '"><div class="row nw" style="gap:16px"><span class="verdict-ic">' + icon(verdict[1], 30, 2.6) + '</span><div><h2 style="font-size:24px">' + esc(t(verdict[2])) + '</h2><p class="muted">' + esc(r.number) + '</p></div></div>' +
          (r.cancelReason ? '<div class="alert err">' + icon('alert') + '<div>' + esc(t('Sabab:')) + ' ' + esc(r.cancelReason) + '</div></div>' : '') +
          (r.dispensedAt ? '<div class="alert warn">' + icon('alert') + '<div>' + esc(t('Berilgan:')) + ' ' + fmtDate(r.dispensedAt) + (r.dispensedBy ? ' · ' + esc(r.dispensedBy) : '') + '. ' + esc(t('Qayta berish mumkin emas.')) + '</div></div>' : '') +
          '<div class="kv"><div><span>' + esc(t('Berilgan')) + '</span><b>' + fmtDay(r.issuedAt) + '</b></div><div><span>' + esc(t('Amal qiladi')) + '</span><b>' + fmtDay(r.validUntil) + '</b></div><div><span>' + esc(t('Bemor')) + '</span><b>' + esc(r.patient) + '</b></div></div>' +
          '<div class="well"><span class="xs faint b">' + esc(t('SHIFOKOR')) + '</span><div class="b">' + esc(r.doctor.fullName) + '</div><div class="sm muted">' + esc(t(r.doctor.specialty)) + ' · ' + esc(t('litsenziya')) + ' ' + esc(r.doctor.licenseNumber) + '</div></div>' +
          '<div class="col g6"><h4>' + esc(t('Dorilar')) + '</h4>' + r.items.map((i) => '<div class="med"><b>' + esc(i.name) + ' ' + esc(i.strength) + ' <span class="faint sm">' + esc(t(i.form)) + '</span></b><span class="sm">' + esc(i.dosage) + ', ' + esc(t('kuniga {n} marta', { n: i.timesPerDay })) + ', ' + esc(t('{n} kun', { n: i.days })) + '</span></div>').join('') + '</div>' +
          (ok && !r.dispensedAt ? '<div class="glass card tight col g12 dispense"><b>' + esc(t('Dorixona uchun: dorini berdingizmi?')) + '</b><p class="sm muted">' + esc(t('Belgilaganingizdan keyin bemorga dori ichish jadvali va eslatmalar yoqiladi. Retsept ikkinchi marta ishlatilmaydi.')) + '</p>' +
            '<div class="row nw"><input class="input" id="pharm" data-bind="pharmacy" placeholder="' + esc(t('Dorixona nomi va manzili')) + '" value="' + esc(s.pharmacy) + '"><button class="btn btn-mint" data-act="dispense"' + (s.dispensing ? ' disabled' : '') + '>' + (s.dispensing ? spinner() : icon('check', 18, 2.6) + esc(t('Dori berildi'))) + '</button></div></div>' : '') +
          '<p class="xs faint">' + esc(t('Bemorning shaxsiy va tibbiy ma’lumotlari ko‘rsatilmaydi.')) + '</p></div>';
      }
      // Reached both from the public landing page and from a signed-in patient's sidebar: wrap in the
      // app shell for the latter so the nav/back-button chrome never drops out mid-session (consistent design).
      const heading = session.user ? '' : '<div class="col g6"><h1 style="font-size:clamp(28px,4vw,40px)">' + esc(t('Retseptni tekshirish')) + '</h1>' + ikat() + '<p class="muted lg">' + esc(t('Dorixonalar uchun: QR kodni skanerlang yoki retseptdagi 8 belgili kodni kiriting.')) + '</p></div>';
      const body = heading +
        '<div class="glass card col scan-card"><div class="grid g2" style="gap:10px"><button class="btn btn-primary btn-lg scan-btn" data-act="scan">' + icon('scan', 22) + esc(t('Kamera bilan skanerlash')) + '</button>' +
        '<label class="btn btn-lg" style="cursor:pointer">' + icon('image', 20) + esc(t('QR rasmini yuklash')) + '<input type="file" class="sr" data-file="scanFile" accept="image/*"></label></div>' +
        '<div class="or-sep"><span>' + esc(t('yoki kodni kiriting')) + '</span></div>' +
        '<label class="field"><span>' + esc(t('Tekshirish kodi yoki retsept raqami')) + '</span><div class="row nw"><input class="input" id="vcode" data-bind="code" data-enter="check" value="' + esc(s.code) + '" placeholder="K7Q2M9XA" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.12em"><button class="btn btn-primary" data-act="check"' + (s.loading ? ' disabled' : '') + '>' + (s.loading ? spinner() : esc(t('Tekshirish'))) + '</button></div></label>' +
        (s.error ? '<div class="alert err">' + icon('alert') + '<div>' + esc(s.error) + '</div></div>' : '') + res;
      if (session.user) return shell('<div class="col g20" style="max-width:720px">' + body + '</div>', { title: t('Retseptni tekshirish'), subtitle: esc(t('Dorixonalar uchun tekshiruv')), back: app.homeFor(session.user), active: '#/verify' });
      return mesh + topnav() + '<main class="container narrow page enter" style="padding-top:24px;padding-bottom:64px"><div class="col g20">' + body + '</div></main>';
    },
    bind(k, v) { s[k] = v; },
    on: {
      check,
      async scan() { const r = await openScanner(); if (r) { s.code = codeFromScan(r); await check(); } },
      async scanFile(el) { const f = el.files && el.files[0]; el.value = ''; if (!f) return; const r = await scanImageFile(f); if (!r) { s.error = t('Rasmda QR kod topilmadi. Aniqroq rasm yuklang'); app.render(); return; } s.code = codeFromScan(r); await check(); },
      async dispense() {
        if (s.pharmacy.trim().length < 2) { toast(t('Dorixona nomini yozing'), 'err'); return; }
        try { localStorage.setItem('ma-pharmacy', s.pharmacy.trim()); } catch { /* private mode */ }
        s.dispensing = true; app.render();
        try { await api('/public/verify/' + encodeURIComponent(s.code) + '/dispense', { method: 'POST', body: { pharmacy: s.pharmacy.trim() } }); toast(t('Belgilandi: dori berildi')); await check(); }
        finally { s.dispensing = false; app.render(); }
      }
    },
    async mount() { if (s.code) await check(); else if (s.autoScan) { const r = await openScanner(); if (r) { s.code = codeFromScan(r); await check(); } } }
  };
}
