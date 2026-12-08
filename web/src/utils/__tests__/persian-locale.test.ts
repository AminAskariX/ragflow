import { formatLocalizedDate, formatDate, formatStandardDate, formatIsoDateTime } from '../date';
import { formatPersianDate, isPersianLocale, normalizePersianDigits } from '../persian-locale';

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
