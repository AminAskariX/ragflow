import { fireEvent, render, screen } from '@testing-library/react';
import { DatePicker } from './date-picker';

let mockLanguage = 'fa';
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: mockLanguage }, t: (key: string, fallback?: string) => fallback ?? key }),
}));
// Exercise actual editable input and callback logic; calendar and time popup
// rendering are separate browser acceptance checks.
jest.mock('@/components/originui/calendar', () => ({ Calendar: () => null }));
jest.mock('./time-picker', () => ({ TimePicker: () => null }));

beforeEach(() => { mockLanguage = 'fa'; });

describe('Persian editable date picker', () => {
  test('commits typed Jalali date-time in local civil time on blur', () => {
    const onChange = jest.fn();
    render(<DatePicker aria-label="Date" allowInput showTimeSelect onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '۱۴۰۳/۱۲/۳۰ ۲۳:۵۹:۵۹' } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(new Date(2025, 2, 20, 23, 59, 59));
  });
  test('rejects invalid leap date and invalid hours without emitting a new date', () => {
    const onChange = jest.fn();
    render(<DatePicker allowInput showTimeSelect onChange={onChange} />);
    const input = screen.getByRole('textbox');
    for (const value of ['۱۴۰۴/۱۲/۳۰ ۱۲:۰۰', '۱۴۰۴/۰۱/۰۱ ۲۴:۰۰']) {
      fireEvent.change(input, { target: { value } });
      expect(input).toHaveAttribute('aria-invalid', 'true');
      fireEvent.blur(input);
    }
    expect(onChange).not.toHaveBeenCalled();
  });
  test('preserves selected time on date-only edits', () => {
    const onChange = jest.fn();
    render(<DatePicker allowInput value={new Date(2025, 2, 20, 13, 30, 45, 123)} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '۱۴۰۴/۰۱/۰۱' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(new Date(2025, 2, 21, 13, 30, 45, 123));
  });
  test('respects Gregorian year bounds while displaying Jalali dates', () => {
    const onChange = jest.fn();
    render(<DatePicker allowInput minYear={2026} maxYear={2027} onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '۱۴۰۴/۰۱/۰۱' } });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    fireEvent.blur(input);
    expect(onChange).not.toHaveBeenCalled();
  });
  test('keeps English date-time format intact', () => {
    mockLanguage = 'en';
    render(<DatePicker allowInput showTimeSelect value={new Date(2025, 2, 20, 13, 30, 45)} />);
    expect(screen.getByRole('textbox')).toHaveValue('2025-03-20 13:30:45');
  });
});

describe('Opt-in Jalali month and year fields', () => {
  test('accepts a Persian year and returns the first day of that year', () => {
    const onChange = jest.fn();
    render(<DatePicker picker="year" calendarSystem="persian" allowInput onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '۱۴۰۴' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(new Date(2025, 2, 21));
  });
  test('accepts a month and returns the first day of that month', () => {
    const onChange = jest.fn();
    render(<DatePicker picker="month" calendarSystem="persian" allowInput onChange={onChange} />);
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: '۱۴۰۳/۱۲' } });
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith(new Date(2025, 1, 19));
  });
  test('keeps existing Gregorian year-only inputs unchanged by default', () => {
    render(<DatePicker picker="year" value={2025} />);
    expect(screen.getByRole('textbox')).toHaveValue('2025');
  });
  test('displays the selected month using Jalali values', () => {
    render(<DatePicker picker="month" calendarSystem="persian" value={new Date(2025, 2, 20)} />);
    expect(screen.getByRole('textbox')).toHaveValue('۱۴۰۳/۱۲');
  });
});
