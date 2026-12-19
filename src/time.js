// Clinic time is Asia/Tashkent (UTC+5, no DST). Computed explicitly because Cloudflare Workers always run in UTC.
export const TZ_NAME = 'Asia/Tashkent';
const OFFSET = 5 * 3600000;
const DAY = 86400000;
/** A Date whose getUTC* getters read as clinic wall-clock time. */
export const clinicDate = (t = Date.now()) => new Date(t + OFFSET);
export const dayStart = (t) => Math.floor((t + OFFSET) / DAY) * DAY - OFFSET;
export const dayKey = (t) => clinicDate(t).toISOString().slice(0, 10);
export const weekday = (t) => clinicDate(t).getUTCDay();
export const yearOf = (t) => clinicDate(t).getUTCFullYear();
export const fromYmd = (y, m, d) => new Date(Date.UTC(y, m - 1, d) - OFFSET);
