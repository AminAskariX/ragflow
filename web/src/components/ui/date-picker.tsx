import { Calendar } from '@/components/originui/calendar';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { formatPersianDate, isPersianLocale, parsePersianDateInput, parsePersianDateTimeInput, parsePersianPeriodInput, formatPersianPeriod, normalizePersianDigits, persianMonthNames } from '@/utils/persian-locale';
import { Locale } from 'date-fns';
import dayjs from 'dayjs';
import {
  Calendar as CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from 'lucide-react';
import {
  ChangeEvent,
  FocusEvent,
  KeyboardEvent,
  forwardRef,
  InputHTMLAttributes,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './button';
import { TimePicker } from './time-picker';

type PickerType = 'date' | 'month' | 'year';

interface DatePickerProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange'
> {
  value?: Date | number;
  onChange?: (date: Date | undefined) => void;
  showTimeSelect?: boolean;
  dateFormat?: string;
  timeFormat?: string;
  showTimeSelectOnly?: boolean;
  locale?: Locale;
  openChange?: (open: boolean) => void;
  picker?: PickerType;
  allowInput?: boolean;
  minYear?: number;
  maxYear?: number;
  /** Explicit opt-in for Jalali month/year periods; numeric legacy values remain Gregorian. */
  calendarSystem?: 'auto' | 'gregorian' | 'persian';
}

const DatePicker = forwardRef<HTMLInputElement, DatePickerProps>(
  (
    {
      className,
      value,
      onChange,
      dateFormat = 'YYYY-MM-DD',
      timeFormat = 'HH:mm:ss',
      showTimeSelect = false,
      showTimeSelectOnly = false,
      openChange,
      picker = 'date',
      allowInput = false,
      minYear = 1900,
      maxYear = 2100,
      calendarSystem = 'auto',
      placeholder,
      onBlur,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const { t, i18n } = useTranslation();
    // Month/year filters may encode Gregorian periods; opt in explicitly.
    const persianPeriod = picker !== 'date' && calendarSystem === 'persian' && isPersianLocale(i18n?.language) && !props.locale;
    const persian = persianPeriod || (calendarSystem !== 'gregorian' && isPersianLocale(i18n?.language) && picker === 'date' && !showTimeSelectOnly && dateFormat === 'YYYY-MM-DD' && timeFormat === 'HH:mm:ss' && !props.locale);
    const persianEditable = persian && allowInput;
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const [periodYear, setPeriodYear] = useState(() => Number(normalizePersianDigits(formatPersianPeriod(value instanceof Date ? value : typeof value === 'number' ? new Date(value, 0, 1) : new Date(), 'year'))));
    const [currentYear, setCurrentYear] = useState(() => {
      const year = value
        ? value instanceof Date
          ? value.getFullYear()
          : value
        : new Date().getFullYear();
      return year;
    });
    const [currentMonth, setCurrentMonth] = useState(() => {
      if (value instanceof Date) {
        return value.getMonth();
      }
      return new Date().getMonth();
    });

    const selectedDate = useMemo(() => {
      if (!value) return undefined;
      if (value instanceof Date) return value;
      return new Date(value, 0, 1);
    }, [value]);

    const displayFormat = useMemo(() => {
      if (picker === 'year') return 'YYYY';
      if (picker === 'month') return 'MM/YYYY';
      if (showTimeSelect) return `${dateFormat} ${timeFormat}`;
      if (showTimeSelectOnly) return timeFormat;
      return dateFormat;
    }, [picker, dateFormat, timeFormat, showTimeSelect, showTimeSelectOnly]);

    const formatSelected = (date: Date) => persianPeriod ? formatPersianPeriod(date, picker) : persian ? formatPersianDate(date).slice(0, showTimeSelect ? undefined : 10) : dayjs(date).format(displayFormat);

    const formattedValue = useMemo(() => {
      if (persianEditable) return inputValue;
      if (selectedDate && !isNaN(selectedDate.getTime())) {
        return formatSelected(selectedDate);
      }
      return persian ? '' : inputValue || '';
    }, [selectedDate, displayFormat, inputValue, persian, persianEditable, showTimeSelect, persianPeriod, picker]);

    useEffect(() => {
      if (selectedDate && !isNaN(selectedDate.getTime())) {
        setInputValue(formatSelected(selectedDate));
      } else if (persian) {
        setInputValue('');
      }
    }, [selectedDate, displayFormat, persian, showTimeSelect, persianPeriod, picker]);

    const handleDateSelect = (date: Date | undefined) => {
      if (!date) { onChange?.(undefined); return; }
      if (date.getFullYear() < minYear || date.getFullYear() > maxYear) return;
      const next = new Date(date);
      if (selectedDate) {
        next.setHours(selectedDate.getHours(), selectedDate.getMinutes(), selectedDate.getSeconds(), selectedDate.getMilliseconds());
      }
      onChange?.(next);
    };

    const handleTimeSelect = (date: Date | undefined) => {
      const next = new Date(selectedDate ?? date ?? new Date());
      next.setHours(date?.getHours() ?? 0, date?.getMinutes() ?? 0, date?.getSeconds() ?? 0, 0);
      if (next.getFullYear() < minYear || next.getFullYear() > maxYear) return;
      onChange?.(next);
    };

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;
      setInputValue(newValue);

      if (allowInput && !persianEditable) {
        const parsed = dayjs(newValue, displayFormat, true);
        if (parsed.isValid()) {
          onChange?.(parsed.toDate());
        }
      }
    };

    const parsedPersianInput = useMemo(() => {
      if (!persianEditable || !inputValue.trim()) return undefined;
      const date = persianPeriod ? parsePersianPeriodInput(inputValue, picker) : showTimeSelect ? parsePersianDateTimeInput(inputValue) : parsePersianDateInput(inputValue);
      if (!date || date.getFullYear() < minYear || date.getFullYear() > maxYear) return undefined;
      return date;
    }, [persianEditable, inputValue, minYear, maxYear, showTimeSelect, persianPeriod, picker]);

    const handleInputBlur = (event: FocusEvent<HTMLInputElement>) => {
      if (persianEditable) {
        if (!event.currentTarget.value.trim()) {
          onChange?.(undefined);
        } else if (parsedPersianInput) {
          const next = new Date(parsedPersianInput);
          if (!persianPeriod && !showTimeSelect && selectedDate) {
            next.setHours(selectedDate.getHours(), selectedDate.getMinutes(), selectedDate.getSeconds(), selectedDate.getMilliseconds());
          }
          setInputValue(formatSelected(next));
          if (!selectedDate || next.getTime() !== selectedDate.getTime()) {
            onChange?.(next);
          }
        }
      }
      onBlur?.(event);
    };

    const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (persianEditable && event.key === 'Enter' && !event.defaultPrevented) {
        event.preventDefault();
        event.currentTarget.blur();
      }
    };

    const handleOpenChange = (open: boolean) => {
      if (open && persianPeriod) {
        const year = Number(normalizePersianDigits(formatPersianPeriod(selectedDate ?? new Date(), 'year')));
        if (year > 0) setPeriodYear(Math.max(minYear - 622, Math.min(maxYear - 621, year)));
      }
      setOpen(open);
      openChange?.(open);
    };

    const handleYearSelect = (year: number) => {
      if (picker === 'year') {
        onChange?.(new Date(year, 0, 1));
        setOpen(false);
      } else {
        setCurrentYear(year);
      }
    };

    const handleMonthSelect = (month: number) => {
      if (picker === 'month') {
        onChange?.(new Date(currentYear, month, 1));
        setOpen(false);
      } else {
        setCurrentMonth(month);
      }
    };

    const years = useMemo(() => {
      const result: number[] = [];
      const startYear = Math.floor(currentYear / 10) * 10 - 1;
      for (let i = startYear; i <= startYear + 12; i++) {
        result.push(i);
      }
      return result;
    }, [currentYear]);

    const months = useMemo(() => {
      return [
        { value: 0, label: t('common.january', 'Jan') },
        { value: 1, label: t('common.february', 'Feb') },
        { value: 2, label: t('common.march', 'Mar') },
        { value: 3, label: t('common.april', 'Apr') },
        { value: 4, label: t('common.may', 'May') },
        { value: 5, label: t('common.june', 'Jun') },
        { value: 6, label: t('common.july', 'Jul') },
        { value: 7, label: t('common.august', 'Aug') },
        { value: 8, label: t('common.september', 'Sep') },
        { value: 9, label: t('common.october', 'Oct') },
        { value: 10, label: t('common.november', 'Nov') },
        { value: 11, label: t('common.december', 'Dec') },
      ];
    }, [t]);

    const [view, setView] = useState<'date' | 'month' | 'year'>(
      picker === 'year' ? 'year' : picker === 'month' ? 'month' : 'date',
    );

    useEffect(() => {
      setView(
        picker === 'year' ? 'year' : picker === 'month' ? 'month' : 'date',
      );
    }, [picker]);

    const handlePrev = () => {
      if (view === 'year') {
        setCurrentYear((prev) => prev - 10);
      } else if (view === 'month') {
        setCurrentYear((prev) => prev - 1);
      } else {
        const newMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const newYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        setCurrentMonth(newMonth);
        setCurrentYear(newYear);
      }
    };

    const handleNext = () => {
      if (view === 'year') {
        setCurrentYear((prev) => prev + 10);
      } else if (view === 'month') {
        setCurrentYear((prev) => prev + 1);
      } else {
        const newMonth = currentMonth === 11 ? 0 : currentMonth + 1;
        const newYear = currentMonth === 11 ? currentYear + 1 : currentYear;
        setCurrentMonth(newMonth);
        setCurrentYear(newYear);
      }
    };

    const renderYearPicker = () => (
      <div className="p-0">
        <div className="flex items-center justify-between mb-3">
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={handlePrev}
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <span className="text-sm font-medium">
            {years[1]} - {years[10]}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={handleNext}
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {years.map((year) => {
            const isSelected = year === (selectedDate?.getFullYear() || 0);
            const isCurrentDecade = year >= years[1] && year <= years[10];
            const isDisabled = year < minYear || year > maxYear;

            return (
              <Button
                key={year}
                variant={isSelected ? 'default' : 'ghost'}
                size="lg"
                disabled={isDisabled}
                className={cn(
                  'text-sm ',
                  isSelected && 'bg-primary text-primary-foreground',
                  !isCurrentDecade && 'text-muted-foreground opacity-50',
                  !isSelected && isCurrentDecade && 'hover:bg-accent',
                )}
                onClick={() => handleYearSelect(year)}
              >
                {year}
              </Button>
            );
          })}
        </div>
      </div>
    );

    const renderMonthPicker = () => (
      <div className="p-3">
        <div className="flex items-center justify-between mb-3">
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={handlePrev}
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <span
            className="text-sm font-medium cursor-pointer hover:text-primary"
            onClick={() => picker !== 'month' && setView('year')}
          >
            {currentYear}
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={handleNext}
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {months.map((month) => {
            const isSelected =
              month.value === (selectedDate?.getMonth() ?? -1) &&
              currentYear === (selectedDate?.getFullYear() ?? 0);

            return (
              <Button
                key={month.value}
                variant={isSelected ? 'default' : 'ghost'}
                size="lg"
                className={cn(
                  'text-sm',
                  isSelected && 'bg-primary text-primary-foreground',
                )}
                onClick={() => handleMonthSelect(month.value)}
              >
                {month.label}
              </Button>
            );
          })}
        </div>
      </div>
    );

    const renderDatePicker = () => persian ? (
      <Calendar persian mode="single" selected={selectedDate} defaultMonth={selectedDate} disabled={[{ before: new Date(minYear, 0, 1) }, { after: new Date(maxYear, 11, 31) }]} onSelect={handleDateSelect} onDayClick={() => { if (!showTimeSelect) setOpen(false); }} />
    ) : (
      <>
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={handleDateSelect}
          month={new Date(currentYear, currentMonth)}
          onMonthChange={(date) => {
            setCurrentYear(date.getFullYear());
            setCurrentMonth(date.getMonth());
          }}
          onDayClick={() => {
            if (!showTimeSelect) {
              setOpen(false);
            }
          }}
          classNames={{
            month_caption:
              'relative mx-10 mb-1 flex h-9 items-center justify-center z-20 [&>span]:cursor-pointer',
          }}
          components={{
            Chevron: (props) => {
              if (props.orientation === 'left') {
                return (
                  <ChevronLeftIcon
                    size={16}
                    {...props}
                    aria-hidden="true"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrev();
                    }}
                  />
                );
              }
              return (
                <ChevronRightIcon
                  size={16}
                  {...props}
                  aria-hidden="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                />
              );
            },
          }}
        />
        {/* <div
          className="text-center py-1 text-sm cursor-pointer hover:text-primary"
          onClick={() => setView('month')}
        >
          {dayjs(new Date(currentYear, currentMonth)).format('MMMM YYYY')}
        </div> */}
      </>
    );

    const renderPersianPeriod = () => {
      const min = minYear - 622, max = maxYear - 621;
      const step = picker === 'year' ? 10 : 1;
      const start = Math.floor(periodYear / 10) * 10;
      const years = Array.from({ length: 12 }, (_, i) => start - 1 + i);
      const digits = (number: number) => new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(number);
      const select = (year: number, month?: number) => {
        const date = parsePersianPeriodInput(month === undefined ? String(year) : year + '/' + month, month === undefined ? 'year' : 'month');
        if (!date || date.getFullYear() < minYear || date.getFullYear() > maxYear) return;
        onChange?.(date);
        setInputValue(formatSelected(date));
        handleOpenChange(false);
      };
      const valid = (year: number, month?: number) => {
        const date = parsePersianPeriodInput(month === undefined ? String(year) : year + '/' + month, month === undefined ? 'year' : 'month');
        return !!date && date.getFullYear() >= minYear && date.getFullYear() <= maxYear;
      };
      const selected = selectedDate ? normalizePersianDigits(formatPersianPeriod(selectedDate, picker === 'year' ? 'year' : 'month')) : '';
      return (
        <div dir="rtl" className="p-2 min-w-56">
          <div className="flex items-center justify-between mb-3">
            <Button type="button" variant="ghost" size="icon" aria-label={t('common.previous', 'Previous')} disabled={periodYear <= min} onClick={() => setPeriodYear(y => Math.max(min, y - step))}><ChevronRightIcon className="size-4" /></Button>
            <span className="text-sm font-medium">{picker === 'year' ? digits(start) + ' – ' + digits(start + 9) : digits(periodYear)}</span>
            <Button type="button" variant="ghost" size="icon" aria-label={t('common.next', 'Next')} disabled={periodYear >= max} onClick={() => setPeriodYear(y => Math.min(max, y + step))}><ChevronLeftIcon className="size-4" /></Button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {picker === 'year' ? years.map(year => <Button type="button" key={year} variant={selected === String(year) ? 'default' : 'ghost'} disabled={!valid(year)} aria-pressed={selected === String(year)} onClick={() => select(year)}>{digits(year)}</Button>) : persianMonthNames.map((name, i) => {
              const active = selected === periodYear + '/' + String(i + 1).padStart(2, '0');
              return <Button type="button" key={name} variant={active ? 'default' : 'ghost'} disabled={!valid(periodYear, i + 1)} aria-pressed={active} onClick={() => select(periodYear, i + 1)}>{name}</Button>;
            })}
          </div>
        </div>
      );
    };

    const renderPicker = () => {
      if (persianPeriod) return renderPersianPeriod();
      if (view === 'year') return renderYearPicker();
      if (view === 'month') return renderMonthPicker();
      return renderDatePicker();
    };

    return (
      <div className="grid gap-2">
        <Popover open={open} onOpenChange={handleOpenChange}>
          <PopoverTrigger asChild>
            <div className="relative">
              <Input
                ref={ref}
                dir="ltr"
                value={formattedValue}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
                onKeyDown={handleInputKeyDown}
                aria-invalid={persianEditable && !!inputValue.trim() && !parsedPersianInput ? true : undefined}
                readOnly={!allowInput}
                placeholder={placeholder ?? (persianEditable ? (persianPeriod ? (picker === 'year' ? '۱۴۰۴' : '۱۴۰۴/۰۱') : showTimeSelect ? '۱۴۰۴/۰۱/۰۱ ۱۲:۰۰:۰۰' : '۱۴۰۴/۰۱/۰۱') : undefined)}
                className={cn(
                  'bg-bg-card hover:text-text-primary border-border-button w-full justify-between pl-3 pr-10 font-normal outline-offset-0 outline-none focus-visible:outline-[3px]',
                  isPersianLocale(i18n?.language) && 'pl-10 pr-3',
                  allowInput ? 'cursor-text' : 'cursor-pointer',
                  persianEditable && 'aria-invalid:border-red-500',
                  className,
                )}
                {...props}
              />
              <CalendarIcon
                className="absolute end-3 top-1/2 transform -translate-y-1/2 text-muted-foreground/80 group-hover:text-foreground shrink-0 transition-colors pointer-events-none"
                size={16}
              />
            </div>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-2" align="start">
            {renderPicker()}
            {showTimeSelect && picker === 'date' && (
              <TimePicker
                value={selectedDate}
                onChange={(value: Date | undefined) => {
                  handleTimeSelect(value);
                }}
                showNow
              />
            )}
            <div className="w-full flex justify-end mt-2">
              <Button
                variant="ghost"
                type="button"
                className="text-sm me-2"
                onClick={() => {
                  onChange?.(undefined);
                  setInputValue('');
                  handleOpenChange(false);
                }}
              >
                {t('common.clear', 'Clear')}
              </Button>
              <Button
                type="button"
                className="text-sm text-text-primary-inverse"
                onClick={() => {
                  handleOpenChange(false);
                }}
              >
                {t('common.confirm', 'OK')}
              </Button>
            </div>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);

DatePicker.displayName = 'DatePicker';

export { DatePicker };
