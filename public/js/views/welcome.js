// First-open screen: the android doctor (our own picture, made with Google Flow).
import { go, session, app, esc, icon, t } from '../core.js';


export const WELCOMED = 'ma-welcomed';

export const BOT = '/img/doctor-bot.jpg';
export const devLine = () => '<p class="dev-line">' + esc(t('Dasturchi')) + ': <b>Isayev Jahongir</b></p>';

export function welcomeView() {
  const done = () => {
    try { localStorage.setItem(WELCOMED, '1'); } catch { /* private mode */ }
    go(session.user ? app.homeFor(session.user) : '#/app');
  };
  return {
    title: 'Xush kelibsiz',
    html() {
      const organ = (ic, label, on) => '<span class="wc-organ' + (on ? ' on' : '') + '">' + icon(ic, on ? 28 : 22) + '<i>' + esc(t(label)) + '</i></span>';
      return '<main class="welcome"><div class="welcome-head"><p>' + esc(t('Salom!')) + ' 👋</p><h1>' + esc(t('Sizga qanday yordam beray?')) + '</h1></div>' +
        '<div class="welcome-stage">' + '<img src="' + BOT + '" alt="' + esc(t('MedAssist yordamchisi')) + '">' + '</div>' +
        '<div class="wc-organs" aria-hidden="true">' + organ('brain', 'Miya') + organ('lungs', 'O‘pka') + organ('heart', 'Yurak', true) + organ('kidney', 'Buyrak') + organ('bone', 'Bo‘g‘im') + '</div>' +
        '<p class="welcome-text">' + esc(t('Og‘riyotgan joyni belgilang, belgilar bilan tanishing va shifokorga murojaat qiling.')) + '</p>' +
        '<button type="button" class="welcome-go" data-act="start">' + esc(t('Davom etish')) + icon('next', 20, 2.4) + '</button>' + devLine() + '</main>';
    },
    on: { start: done }
  };
}
