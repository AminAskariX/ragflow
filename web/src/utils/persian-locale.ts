// Presentation only: never serialize these values to the API.
export function isPersianLocale(language?: string): boolean {
  return /^fa(?:-|$)/i.test(language ?? '');
}

export function formatPersianDate(date: Date, timeZone?: string): string {
  if (!Number.isFinite(date.getTime())) return '';
  const parts = new Intl.DateTimeFormat('fa-IR-u-ca-persian-nu-arabext', {
    calendar: 'persian',
    numberingSystem: 'arabext',
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hourCycle: 'h23',
    ...(timeZone ? { timeZone } : {}),
  }).formatToParts(date);
  const p = Object.fromEntries(parts.map(({type, value}) => [type, value]));
  return p.year + '/' + p.month + '/' + p.day + ' ' + p.hour + ':' + p.minute + ':' + p.second;
}

export function normalizePersianDigits(value: string): string {
  return value.replace(/[۰-۹٠-٩]/g, c => String(c.charCodeAt(0) - (c >= '۰' ? 0x06f0 : 0x0660)));
}

/** A calendar date in local civil time, not a UTC timestamp or API value. */
export function parsePersianDateInput(value: string): Date | undefined {
  const match = /^(\d{4})[/-](\d{1,2})[/-](\d{1,2})$/.exec(
    normalizePersianDigits(value.trim()),
  );
  if (!match) return undefined;
  const [, y, m, d] = match;
  const year = Number(y), month = Number(m), day = Number(d);
  if (year < 1 || year > 3177 || month < 1 || month > 12 ||
      day < 1 || day > (month <= 6 ? 31 : 30)) return undefined;

  const formatter = new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', {
    calendar: 'persian', numberingSystem: 'latn',
    year: 'numeric', month: 'numeric', day: 'numeric',
  });
  const parts = (date: Date) => Object.fromEntries(
    formatter.formatToParts(date).map(({ type, value }) => [type, Number(value)]),
  );
  // Locate the actual first day of the Persian year using the same ICU
  // calendar as the display formatter, then verify the result by round trip.
  const start = new Date(year + 621, 2, 1, 12);
  for (let i = 0; i < 32; i++) {
    const p = parts(start);
    if (p.year === year && p.month === 1 && p.day === 1) {
      const offset = (month <= 7 ? (month - 1) * 31 : 186 + (month - 7) * 30) + day - 1;
      const result = new Date(start);
      result.setDate(result.getDate() + offset);
      result.setHours(0, 0, 0, 0);
      const actual = parts(result);
      return actual.year === year && actual.month === month && actual.day === day
        ? result : undefined;
    }
    start.setDate(start.getDate() + 1);
  }
  return undefined;
}

/** Parse an explicit Jalali date and wall-clock time in the browser's timezone. */
export function parsePersianDateTimeInput(value: string): Date | undefined {
  const match = /^(\d{4}[/-]\d{1,2}[/-]\d{1,2})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(
    normalizePersianDigits(value.trim()),
  );
  if (!match) return undefined;
  const [, civil, h, m, s = '0'] = match;
  const hour = Number(h), minute = Number(m), second = Number(s);
  if (hour > 23 || minute > 59 || second > 59) return undefined;
  const date = parsePersianDateInput(civil);
  if (!date) return undefined;
  const [year, month, day] = [date.getFullYear(), date.getMonth(), date.getDate()];
  date.setHours(hour, minute, second, 0);
  // Reject nonexistent local times (DST gaps) instead of silently shifting them.
  return date.getFullYear() === year && date.getMonth() === month &&
    date.getDate() === day && date.getHours() === hour &&
    date.getMinutes() === minute && date.getSeconds() === second ? date : undefined;
}

/** Normalize only a search comparison; never persist or submit this string. */
export function normalizePersianSearch(value: string): string {
  return normalizePersianDigits(value.normalize('NFC'))
    .replace(/[\u064A\u0649]/g, '\u06CC')
    .replace(/\u0643/g, '\u06A9')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[\s\u200C\u200D]+/g, '')
    .toLowerCase();
}

/** Start of a Jalali month/year in local civil time, represented as a Date. */
export function parsePersianPeriodInput(value: string, period: 'month' | 'year'): Date | undefined {
  const normalized = normalizePersianDigits(value.trim());
  const match = (period === 'year' ? /^(\d{4})$/ : /^(\d{4})[/-](\d{1,2})$/).exec(normalized);
  if (!match) return undefined;
  return parsePersianDateInput(match[1] + '/' + (match[2] ?? '1') + '/1');
}

export function formatPersianPeriod(date: Date, period: 'month' | 'year'): string {
  const text = formatPersianDate(date);
  if (!text) return '';
  const [year, month] = text.split('/');
  return period === 'year' ? year : year + '/' + month;
}

export const persianMonthNames = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
] as const;

export function toPersianDigits(value: string): string {
  return value.replace(/[0-9]/g, digit => String.fromCharCode(0x06f0 + Number(digit)));
}

/** Parse a wall-clock value without altering the input's date or timezone. */
export function parseClockInput(value: string, seconds: boolean, twelveHour: boolean, currentHour = 0) {
  const pattern = seconds
    ? /^(\d{1,2}):(\d{1,2}):(\d{1,2})(?:\s*(AM|PM))?$/i
    : /^(\d{1,2}):(\d{1,2})(?:\s*(AM|PM))?$/i;
  const match = pattern.exec(normalizePersianDigits(value.trim()));
  if (!match) return undefined;
  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const second = seconds ? Number(match[3]) : 0;
  const marker = match[seconds ? 4 : 3]?.toUpperCase();
  if (minute > 59 || second > 59) return undefined;
  if (twelveHour) {
    if (hour < 1 || hour > 12) return undefined;
    hour = hour % 12 + ((marker ? marker === 'PM' : currentHour >= 12) ? 12 : 0);
  } else if (hour > 23 || marker) return undefined;
  return { hour, minute, second };
}

/** Preserve ordinary case-insensitive search; apply Persian normalization only
 * when the query or candidate contains Arabic-script text or digits. */
export function matchesPersianSearch(value: string, query: string): boolean {
  if (value.toLowerCase().includes(query.toLowerCase())) return true;
  if (!/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/u.test(value + query)) return false;
  const normalized = normalizePersianSearch(query);
  return !!normalized && normalizePersianSearch(value).includes(normalized);
}

/** Display skill timestamps in the active Persian locale, without changing stored values.
 * Preserve the existing compact English presentation for other languages.
 */
export function formatSkillRelativeTime(
  timestamp: number, language?: string, now = Date.now(),
): string {
  if (!Number.isFinite(timestamp) || timestamp <= 0 || !Number.isFinite(now)) return '';
  let milliseconds = timestamp;
  if (milliseconds > 1e17) milliseconds /= 1e6;
  else if (milliseconds > 1e14) milliseconds /= 1e3;
  else if (milliseconds < 1e11) milliseconds *= 1e3;
  const minutes = Math.floor(Math.max(0, now - milliseconds) / 60000);
  const fa = isPersianLocale(language)
    ? new Intl.RelativeTimeFormat('fa-IR-u-nu-arabext', { numeric: 'auto' })
    : undefined;
  if (minutes < 1) return fa ? fa.format(0, 'second') : 'just now';
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const months = Math.floor(days / 30);
  const years = Math.floor(months / 12);
  const [value, unit, suffix]: [number, Intl.RelativeTimeFormatUnit, string] =
    minutes < 60 ? [minutes, 'minute', 'm'] :
    hours < 24 ? [hours, 'hour', 'h'] :
    days < 30 ? [days, 'day', 'd'] :
    months < 12 ? [months, 'month', 'mo'] : [years, 'year', 'y'];
  return fa ? fa.format(-value, unit) : `${value}${suffix} ago`;
}
