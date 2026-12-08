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
