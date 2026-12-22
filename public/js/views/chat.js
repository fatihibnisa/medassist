// Messenger screens for patient and doctor: a list of conversations, and one conversation on its own page.
import { esc, icon, session, app, api, toast, errMsg, spinner, fmtTime, fmtDay, t, avatar, poller, openFile, confirmSheet } from '../core.js';
import { prefs } from '../prefs.js';
import { shell } from '../ui.js';

const OPEN = ['NEW', 'AI_DRAFTED', 'ASSIGNED', 'DIAGNOSED'];
const role = () => (session.user.role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT');
const base = () => (role() === 'DOCTOR' ? '#/doctor' : '#/app');
/** Who is on the other side of this conversation. */
const peer = (c) => (role() === 'DOCTOR'
  ? { fullName: (c.patient && c.patient.fullName) || t('Bemor'), private: true }
  : { fullName: c.doctorName || (c.doctor && c.doctor.fullName) || t('Shifokor kutilmoqda'), doctor: !!(c.doctorName || c.doctor), private: false });
const face = (p, c) => avatar(role() === 'DOCTOR' ? c.patient || p : c.doctor || p, { size: 50, private: p.private });
const title = (p) => (p.doctor ? 'Dr. ' + p.fullName : p.fullName);
const FILE = /^\[\[file\|(\d+)\|([^|]+)\|([^\]]*)\]\]$/;
const preview = (text) => { const m = FILE.exec(text || ''); return m ? (m[2].startsWith('audio') ? '🎤 ' + t('Ovozli xabar') : m[2].startsWith('image') ? '🖼 ' + t('Rasm') : '📄 ' + m[3]) : text; };
const blobs = new Map(); // attachment id → object URL, so a picture is fetched once
const media = (content) => {
  const m = FILE.exec(content);
  if (!m) return esc(content);
  const [, id, mime, name] = m;
  if (mime.startsWith('image')) return '<img class="msg-img" data-att="' + id + '" alt="' + esc(name) + '"' + (blobs.has(id) ? ' src="' + blobs.get(id) + '"' : '') + '>';
  if (mime.startsWith('audio')) return '<audio controls preload="none" data-att="' + id + '"' + (blobs.has(id) ? ' src="' + blobs.get(id) + '"' : '') + '></audio>';
  return '<button type="button" class="msg-file" data-act="file" data-v="' + id + '">' + icon('file', 20) + '<span>' + esc(name) + '</span></button>';
};
const loadMedia = () => document.querySelectorAll('[data-att]:not([src])').forEach(async (el) => {
  const id = el.dataset.att;
  try { if (!blobs.has(id)) blobs.set(id, URL.createObjectURL(await api('/attachments/' + id, { blob: true }))); el.src = blobs.get(id); } catch { /* shown empty until the next refresh */ }
});
const when = (ms) => (new Date(ms).toDateString() === new Date().toDateString() ? fmtTime(ms) : fmtDay(ms));

/** "Chat" on a doctor's card: the conversation with that doctor, or the short questionnaire that starts one. */
export function chatWith(params) {
  const id = Number(params.id);
  return {
    title: 'Chat',
    html: () => shell('<div class="calm">' + spinner() + '</div>', { title: t('Chat'), back: '#/app/doctors' }),
    async mount() {
      try {
        const c = (await api('/consultations/my')).find((x) => OPEN.includes(x.status) && (x.doctorId || x.requestedDoctorId) === id);
        if (!c) toast(t('Yozishni boshlash uchun avval shikoyatingizni belgilang.'), 'info');
        location.replace(c ? '#/app/chat/' + c.id : '#/app/new?doctor=' + id);
      } catch (e) { toast(errMsg(e), 'err'); location.replace('#/app/doctors'); }
    }
  };
}

export function chatList() {
  const s = { items: null, q: '', error: '', tab: 'all', state: {} };
  let stop = null;
  const load = async () => {
    const rows = role() === 'DOCTOR'
      ? (await Promise.all([api('/doctor/queue?filter=all'), api('/doctor/queue?filter=done')])).flatMap((r) => r.items || r).filter((c) => c.doctorId === session.user.id)
      : (await api('/consultations/my')).filter((c) => c.doctorId || c.requestedDoctorId);
    const state = await api('/chats/state').catch(() => ({}));
    if (JSON.stringify(state) !== JSON.stringify(s.state)) { s.state = state; if (s.items) app.render(); }
    rows.sort((a, b) => (b.lastAt || b.updatedAt) - (a.lastAt || a.updatedAt));
    if (JSON.stringify(rows) !== JSON.stringify(s.items)) { s.items = rows; app.render(); }
  };
  return {
    title: 'Chatlar',
    html() {
      const q = s.q.trim().toLowerCase();
      const of = (c) => s.state[c.id] || {};
      const items = (s.items || []).filter((c) => (s.tab === 'blocked' ? of(c).blocked : s.tab === 'saved' ? of(c).saved : !of(c).blocked)).filter((c) => !q || (peer(c).fullName + ' ' + t(c.specialty || '')).toLowerCase().includes(q));
      const row = (c) => {
        const p = peer(c);
        return '<a class="chat-row" href="' + base() + '/chat/' + c.id + '">' + face(p, c) + '<span class="chat-text"><b>' + esc(title(p)) + '</b><small>' + esc(preview(c.lastMessage) || t(c.specialty || '')) + '</small></span>' +
          '<span class="chat-meta"><time>' + esc(when(c.lastAt || c.updatedAt)) + '</time>' + (c.unread ? '<i>' + c.unread + '</i>' : '') + '</span></a>';
      };
      return shell('<div class="col g12" style="max-width:640px"><div class="input-group"><span class="prefix">' + icon('search', 18) + '</span><input class="input" type="search" id="chatq" data-bind="q" placeholder="' + esc(t('Qidirish')) + '" value="' + esc(s.q) + '"></div>' +
        '<div class="seg">' + [['all', 'Hammasi'], ['saved', 'Saqlangan'], ['blocked', 'Bloklangan']].map(([v, l]) => '<button data-act="tab" data-v="' + v + '" aria-pressed="' + (s.tab === v) + '">' + esc(t(l)) + '</button>').join('') + '</div>' +
        (role() === 'PATIENT' ? '<a class="btn btn-primary btn-block" href="#/app/new">' + icon('plus', 18) + esc(t('So‘rovnoma to‘ldirib, shifokorga yozish')) + '</a>' : '') +
        (s.error ? '<div class="alert err">' + esc(s.error) + '</div>' : s.items === null ? '<div class="calm">' + spinner() + '</div>' : items.length ? '<div class="chat-list">' + items.map(row).join('') + '</div>' : '<div class="calm">' + icon('chat', 22) + '<span class="sm">' + esc(t('Hali suhbat yo‘q.')) + '</span></div>') + '</div>',
        { title: t('Chatlar'), back: base() });
    },
    bind(k, v) { s[k] = v; app.queue(); },
    on: { tab(el) { s.tab = el.dataset.v; app.render(); } },
    async mount() { try { await load(); } catch (e) { s.error = errMsg(e); app.render(); } stop = poller(load, 8000); },
    unmount() { if (stop) stop(); }
  };
}

export function chatRoom(params) {
  const s = { c: null, msgs: [], draft: '', sending: false, error: '', count: -1, menu: false, state: {}, rec: null };
  let stop = null;
  const load = async () => {
    const [c, msgs] = await Promise.all([api('/consultations/' + params.id), api('/consultations/' + params.id + '/messages')]);
    const state = (await api('/chats/state').catch(() => ({})))[params.id] || {};
    const changed = !s.c || msgs.length !== s.msgs.length || c.status !== s.c.status || JSON.stringify(state) !== JSON.stringify(s.state);
    s.c = c; s.msgs = msgs; s.state = state; if (changed) app.render();
  };
  const send = async () => {
    const content = s.draft.trim();
    if (!content || s.sending) return;
    s.sending = true;
    try { await api('/consultations/' + params.id + '/messages', { method: 'POST', body: { content } }); s.draft = ''; await load(); } catch (e) { toast(errMsg(e), 'err'); }
    s.sending = false; app.render();
  };
  const upload = async (blob, name) => {
    s.sending = true; app.render();
    try { await api('/consultations/' + params.id + '/files', { method: 'POST', raw: blob, headers: { 'Content-Type': 'application/octet-stream', 'X-File-Name': encodeURIComponent(name) } }); await load(); } catch (e) { toast(errMsg(e), 'err'); }
    s.sending = false; app.render();
  };
  const action = async (name) => {
    try { await api('/consultations/' + params.id + '/chat', { method: 'POST', body: { action: name } }); s.menu = false; s.msgs = name === 'delete' ? [] : s.msgs; await load(); } catch (e) { toast(errMsg(e), 'err'); }
    app.render();
  };
  const stopRec = () => { if (s.rec) { s.rec.stop(); s.rec = null; } };
  return {
    title: 'Chat',
    html() {
      const c = s.c;
      if (!c) return shell(s.error ? '<div class="alert err">' + esc(s.error) + '</div>' : '<div class="calm">' + spinner() + '</div>', { title: t('Chat'), back: base() + '/chats' });
      const p = peer(c);
      let day = '';
      const bubbles = s.msgs.map((m) => {
        const d = fmtDay(m.createdAt); const sep = d !== day ? '<div class="day-sep">' + esc(d) + '</div>' : ''; day = d;
        return sep + '<div class="msg' + (m.senderRole === role() ? ' me' : '') + '">' + media(m.content) + '<time>' + esc(fmtTime(m.createdAt)) + '</time></div>';
      }).join('');
      const open = OPEN.includes(c.status) && !s.state.blocked && !s.state.blockedByPeer;
      const other = role() === 'DOCTOR' ? '#/doctor/c/' + c.id : c.doctor ? '#/app/doctor/' + c.doctor.id : '';
      const item = (act, ic, label, cls = '') => '<button type="button" class="' + cls + '" data-act="' + act + '">' + icon(ic, 18) + '<span>' + esc(t(label)) + '</span></button>';
      const menu = '<div class="chat-tools">' + (other ? '<a href="' + other + '">' + icon('user', 16) + esc(t(role() === 'DOCTOR' ? 'Tibbiy karta' : 'Profil')) + '</a>' : '') + '<a href="' + (role() === 'DOCTOR' ? '#/doctor/c/' : '#/app/c/') + c.id + '">' + icon('file', 16) + esc(t('So‘rovnoma')) + '</a>' +
        '<button type="button" data-act="menu" aria-expanded="' + s.menu + '">' + icon('menu', 16) + esc(t('Yana')) + '</button></div>' +
        (s.menu ? '<div class="chat-menu">' + item('save', 'star', s.state.saved ? 'Saqlanganlardan olish' : 'Saqlash') + item('block', 'shield', s.state.blocked ? 'Blokdan chiqarish' : 'Bloklash') + item('wipe', 'x', 'Chatni o‘chirish', 'danger') + '</div>' : '');
      return shell('<div class="chat-room">' + menu + '<div class="msgs" id="msgs" aria-live="polite">' + (bubbles || '<div class="day-sep">' + esc(t('Hali xabar yo‘q.')) + '</div>') + '</div>' +
        (open ? '<div class="chat-bar"><label class="btn chat-clip" aria-label="' + esc(t('Rasm yoki fayl')) + '">' + icon('plus', 22) + '<input type="file" id="chatFile" accept="image/jpeg,image/png,application/pdf" hidden></label><input class="input" id="draft" data-bind="draft" data-enter="send" maxlength="2000" autocomplete="off" placeholder="' + esc(t('Xabar yozing…')) + '" value="' + esc(s.draft) + '" aria-label="' + esc(t('Xabar')) + '"><button class="btn btn-primary" data-act="send" aria-label="' + esc(t('Yuborish')) + '">' + icon('send', 20) + '</button><button type="button" class="btn chat-mic' + (s.rec ? ' on' : '') + '" data-act="mic" aria-label="' + esc(t('Ovozli xabar')) + '">' + (s.rec ? '■' : '🎤') + '</button></div>'
          : '<div class="day-sep">' + esc(t(s.state.blocked || s.state.blockedByPeer ? 'Chat bloklangan.' : 'Suhbat yopilgan.')) + '</div>') + '</div>',
        { title: title(p), subtitle: esc(t(c.specialty || '')), back: base() + '/chats' });
    },
    after() {
      loadMedia();
      const file = document.getElementById('chatFile');
      if (file) file.onchange = () => { const f = file.files[0]; if (f) upload(f, f.name); };
      const input = document.getElementById('draft');
      if (input && !prefs.get('enterSend')) input.removeAttribute('data-enter');
      const box = document.getElementById('msgs');
      if (box && s.count !== s.msgs.length) { s.count = s.msgs.length; box.scrollTop = box.scrollHeight; }
    },
    bind(k, v) { s[k] = v; },
    on: {
      send,
      menu() { s.menu = !s.menu; app.render(); },
      file(el) { openFile('/attachments/' + el.dataset.v); },
      save() { action(s.state.saved ? 'unsave' : 'save'); },
      block() { action(s.state.blocked ? 'unblock' : 'block'); },
      async wipe() { if (await confirmSheet({ title: t('Chat tarixini o‘chirasizmi?'), ok: t('Ha, o‘chirilsin'), danger: true })) action('delete'); },
      async mic() {
        if (s.rec) return stopRec();
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const rec = new MediaRecorder(stream), parts = [];
          rec.ondataavailable = (e) => parts.push(e.data);
          rec.onstop = () => { stream.getTracks().forEach((x) => x.stop()); if (parts.length && s.alive) upload(new Blob(parts, { type: rec.mimeType }), 'ovoz'); };
          rec.start(); s.rec = rec; app.render();
          setTimeout(() => { if (s.rec === rec) stopRec(); }, 120000);
        } catch { toast(t('Mikrofonga ruxsat bering, keyin qayta bosing.'), 'err'); }
      }
    },
    async mount() { s.alive = true; try { await load(); } catch (e) { s.error = errMsg(e); app.render(); } stop = poller(load, 4000); },
    unmount() { s.alive = false; stopRec(); if (stop) stop(); }
  };
}
