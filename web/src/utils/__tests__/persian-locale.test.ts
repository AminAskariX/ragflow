import { formatLocalizedDate, formatDate, formatStandardDate, formatIsoDateTime } from '../date';
import { formatSkillRelativeTime, formatPersianDate, isPersianLocale, normalizePersianDigits, parsePersianDateInput, parsePersianDateTimeInput, normalizePersianSearch, matchesPersianSearch, parsePersianPeriodInput, formatPersianPeriod, parseClockInput, toPersianDigits } from '../persian-locale';

describe('Persian localization presentation', () => {
  const instant = new Date('2024-03-19T20:30:00Z');
  test('Nowruz boundary in Tehran is independent of host timezone', () => {
    expect(formatPersianDate(new Date(instant.getTime() - 1000), 'Asia/Tehran')).toBe('۱۴۰۲/۱۲/۲۹ ۲۳:۵۹:۵۹');
    expect(formatPersianDate(instant, 'Asia/Tehran')).toBe('۱۴۰۳/۰۱/۰۱ ۰۰:۰۰:۰۰');
  });
  test('does not alter machine dates or non-Persian presentation', () => {
    const before = [formatStandardDate(instant), formatIsoDateTime(instant.getTime())];
    expect(formatLocalizedDate(instant, 'fa')).toBe(formatPersianDate(instant));
    expect(formatLocalizedDate(instant, 'en')).toBe(formatDate(instant));
    expect([formatStandardDate(instant), formatIsoDateTime(instant.getTime())]).toEqual(before);
    expect(formatLocalizedDate(undefined, 'fa')).toBe('');
    expect(formatPersianDate(new Date(NaN))).toBe('');
  });
  test('handles the leap day of 1403 and the next Nowruz', () => {
    expect(formatPersianDate(new Date('2025-03-20T08:30:00Z'), 'Asia/Tehran')).toBe('۱۴۰۳/۱۲/۳۰ ۱۲:۰۰:۰۰');
    expect(formatPersianDate(new Date('2025-03-21T08:30:00Z'), 'Asia/Tehran')).toBe('۱۴۰۴/۰۱/۰۱ ۱۲:۰۰:۰۰');
  });
  test('recognizes Persian regional aliases but not unrelated locales', () => {
    expect(isPersianLocale('FA-ir')).toBe(true);
    expect(isPersianLocale('fa-AF')).toBe(true);
    expect(isPersianLocale('fas')).toBe(false);
    expect(isPersianLocale(undefined)).toBe(false);
  });
  test('normalizes both sets of localized digits without changing other characters', () => {
    expect(normalizePersianDigits('A-۰۰۱٢۳٤')).toBe('A-001234');
    expect(isPersianLocale('fa-IR')).toBe(true);
    expect(isPersianLocale('ar')).toBe(false);
  });
});

describe('Editable Persian civil dates', () => {
  test.each([
    ['۱۴۰۳/۰۱/۰۱', 2024, 2, 20],
    ['۱۴۰۳/۱۲/۳۰', 2025, 2, 20],
    ['1404-1-1', 2025, 2, 21],
    ['١٤٠٤/٠٧/٠١', 2025, 8, 23],
    ['1403/06/31', 2024, 8, 21],
  ])('converts %s to a local Gregorian Date', (input, year, month, day) => {
    const date = parsePersianDateInput(input);
    expect(date).toBeDefined();
    expect([date?.getFullYear(), date?.getMonth(), date?.getDate()]).toEqual([year, month, day]);
    expect(formatStandardDate(date)).toBe(
      String(year) + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0'),
    );
  });

  test.each(['', '1404/12/30', '1404/07/31', '1404/00/01', '1404/13/01', '1404/01/00', '1404/01/32', 'abcd', '1404/01/01 12:00', '0000/01/01'])(
    'rejects invalid date %s',
    (input) => expect(parsePersianDateInput(input)).toBeUndefined(),
  );

  test('round trips a local civil date without changing its day at timezone boundaries', () => {
    const original = new Date(2026, 11, 9, 0, 0, 0);
    const parsed = parsePersianDateInput(formatPersianDate(original).slice(0, 10));
    expect(parsed?.getTime()).toBe(original.getTime());
  });
});

describe('Editable Persian date-time', () => {
  test.each(['۱۴۰۳/۱۲/۳۰ ۲۳:۵۹:۵۹', '1403-12-30 23:59:59', '١٤٠٣/١٢/٣٠ ٢٣:٥٩:٥٩'])('parses %s as local civil time', (input) => {
    const date = parsePersianDateTimeInput(input);
    expect(date).toBeDefined();
    expect([date?.getFullYear(), date?.getMonth(), date?.getDate(), date?.getHours(), date?.getMinutes(), date?.getSeconds()]).toEqual([2025, 2, 20, 23, 59, 59]);
  });
  test('accepts optional seconds', () => {
    expect(parsePersianDateTimeInput('1404/01/01 8:30')?.getSeconds()).toBe(0);
  });
  test.each(['1404/12/30 12:00', '1404/01/01 24:00', '1404/01/01 12:60', '1404/01/01 12:00:60', '1404/01/01', '1404/01/01 12:00Z'])('rejects invalid or ambiguous %s', (input) => {
    expect(parsePersianDateTimeInput(input)).toBeUndefined();
  });
});

describe('Persian search comparisons', () => {
  test.each([
    ['كتاب ۱۲۳', 'کتاب123'],
    ['می‌روم', 'ميروم'],
    ['عَلِی', 'علي'],
    ['A-١٢٣', 'a-123'],
  ])('matches spelling variants: %s / %s', (left, right) => {
    expect(normalizePersianSearch(left)).toBe(normalizePersianSearch(right));
  });
  test('does not change the original identifier', () => {
    const id = 'كتاب-۱۲';
    expect(normalizePersianSearch(id)).toBe('کتاب-12');
    expect(id).toBe('كتاب-۱۲');
  });
});

describe('Explicit Jalali periods', () => {
  test('year starts at Nowruz, not January', () => {
    expect(parsePersianPeriodInput('۱۴۰۴', 'year')).toEqual(new Date(2025, 2, 21));
  });
  test('month starts at the first day of the selected Jalali month', () => {
    expect(parsePersianPeriodInput('۱۴۰۳/۱۲', 'month')).toEqual(new Date(2025, 1, 19));
    expect(formatPersianPeriod(new Date(2025, 2, 20), 'month')).toBe('۱۴۰۳/۱۲');
  });
  test.each(['1404/13', '1404/00', '1404/1/1', '1404'])('rejects invalid month %s', (value) => {
    expect(parsePersianPeriodInput(value, 'month')).toBeUndefined();
  });
  test('formats year independently from Gregorian date', () => {
    expect(formatPersianPeriod(new Date(2025, 2, 20), 'year')).toBe('۱۴۰۳');
  });
});

describe('localized clock input', () => {
  test('reads 24-hour Persian digits', () => expect(parseClockInput('۲۳:۰۵:۰۹', true, false)).toEqual({ hour: 23, minute: 5, second: 9 }));
  test('reads hours/minutes without seconds', () => expect(parseClockInput('08:15', false, false)).toEqual({ hour: 8, minute: 15, second: 0 }));
  test('reads 12-hour time with and without seconds', () => {
    expect(parseClockInput('۱۲:۳۰ AM', false, true)?.hour).toBe(0);
    expect(parseClockInput('02:30:45 PM', true, true)).toEqual({ hour: 14, minute: 30, second: 45 });
    expect(parseClockInput('02:30', false, true, 17)?.hour).toBe(14);
  });
  test.each(['24:00', '11:60', '11:00 PM'])('rejects invalid 24-hour time %s', value => expect(parseClockInput(value, false, false)).toBeUndefined());
  test('keeps clock separators when converting digits', () => expect(toPersianDigits('12:05')).toBe('۱۲:۰۵'));
});

describe('Scoped Persian search', () => {
  test('preserves ordinary English whitespace matching', () => {
    expect(matchesPersianSearch('foo bar', 'foobar')).toBe(false);
    expect(matchesPersianSearch('Foo Bar', 'FOO B')).toBe(true);
  });
  test('matches Persian variants without changing original text', () => {
    expect(matchesPersianSearch('كتاب‌خانه ۱۲', 'کتابخانه 12')).toBe(true);
    expect(matchesPersianSearch('ID-۱۲۳', 'id-123')).toBe(true);
  });
  test('rejects a normalized empty search', () => {
    expect(matchesPersianSearch('کتاب', '\u200c')).toBe(false);
  });
});

describe('Localized skill relative timestamps', () => {
  const now = 1760000000000;
  const before = now - 5 * 60000;
  test.each([before / 1000, before, before * 1000, before * 1000000])(
    'accepts existing timestamp units: %s',
    (timestamp) => {
      expect(formatSkillRelativeTime(timestamp, 'fa-IR', now)).toBe('۵ دقیقه پیش');
      expect(formatSkillRelativeTime(timestamp, 'en', now)).toBe('5m ago');
    },
  );
  test('retains existing future timestamp presentation and handles invalid input', () => {
    expect(formatSkillRelativeTime(now + 60000, 'fa', now)).toBe(
      new Intl.RelativeTimeFormat('fa-IR-u-nu-arabext', { numeric: 'auto' }).format(0, 'second'),
    );
    expect(formatSkillRelativeTime(now + 60000, 'en', now)).toBe('just now');
    expect(formatSkillRelativeTime(NaN, 'fa', now)).toBe('');
    expect(formatSkillRelativeTime(0, 'fa', now)).toBe('');
  });
  test('keeps elapsed time boundaries and non-Persian presentation', () => {
    expect(formatSkillRelativeTime(now - 3600000, 'en', now)).toBe('1h ago');
    expect(formatSkillRelativeTime(now - 86400000, 'en', now)).toBe('1d ago');
    expect(formatSkillRelativeTime(now - 30 * 86400000, 'en', now)).toBe('1mo ago');
  });
});
