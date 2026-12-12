import { fireEvent, render, screen } from '@testing-library/react';
import { DatePicker } from './date-picker';
import { DatePickerWithRange } from './range-picker';
import { enUS } from 'date-fns/locale';

let mockLanguage = 'fa';
jest.mock('react-i18next', () => ({
  useTranslation: () => ({ i18n: { language: mockLanguage }, t: (key: string, fallback?: string) => mockLanguage === 'fa' && key === 'common.pickDate' ? 'انتخاب تاریخ' : fallback ?? key }),
}));
// Exercise actual editable input and callback logic; calendar and time popup
// rendering are separate browser acceptance checks.
jest.mock('@/components/originui/calendar', () => ({
  Calendar: ({ persian, mode, onSelect }: { persian?: boolean; mode?: string; onSelect?: (range: { from: Date; to: Date }) => void }) =>
    mode === 'range' ? (
      <button data-testid="range-calendar" data-persian={String(persian)}
        onClick={() => onSelect?.({ from: new Date(2025, 2, 20), to: new Date(2025, 2, 21) })}>
        Select range
      </button>
    ) : null,
}));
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

describe('Persian date range picker', () => {
  const selected = { from: new Date(2025, 2, 20), to: new Date(2025, 2, 21) };
  test('shows both Jalali endpoints and emits unchanged Gregorian Date objects', async () => {
    const onSelect = jest.fn();
    render(<DatePickerWithRange required selected={selected} onSelect={onSelect} />);
    expect(screen.getByText('۱۴۰۳/۱۲/۳۰')).toBeInTheDocument();
    expect(screen.getByText('۱۴۰۴/۰۱/۰۱')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button'));
    const calendar = await screen.findByTestId('range-calendar');
    expect(calendar).toHaveAttribute('data-persian', 'true');
    fireEvent.click(calendar);
    expect(onSelect).toHaveBeenCalledWith(selected);
  });
  test('shows an incomplete range and a localized empty placeholder', () => {
    const { rerender } = render(<DatePickerWithRange required selected={{ from: selected.from }} />);
    expect(screen.getByText('۱۴۰۳/۱۲/۳۰')).toBeInTheDocument();
    expect(screen.queryByText('۱۴۰۴/۰۱/۰۱')).not.toBeInTheDocument();
    rerender(<DatePickerWithRange required selected={undefined} />);
    expect(screen.getByText('انتخاب تاریخ')).toBeInTheDocument();
  });
  test('preserves an explicitly supplied Gregorian locale in Persian UI', () => {
    render(<DatePickerWithRange required selected={selected} locale={enUS} />);
    expect(screen.getByText('2025-03-20')).toBeInTheDocument();
    expect(screen.getByText('2025-03-21')).toBeInTheDocument();
  });
  test('preserves Gregorian dates with an explicit override and after language changes', () => {
    const { rerender } = render(<DatePickerWithRange required selected={selected} calendarSystem="gregorian" />);
    expect(screen.getByText('2025-03-20')).toBeInTheDocument();
    rerender(<DatePickerWithRange required selected={selected} />);
    expect(screen.getByText('۱۴۰۳/۱۲/۳۰')).toBeInTheDocument();
    mockLanguage = 'en';
    rerender(<DatePickerWithRange required selected={selected} />);
    expect(screen.getByText('2025-03-20')).toBeInTheDocument();
    expect(screen.getByText('2025-03-21')).toBeInTheDocument();
  });
});
