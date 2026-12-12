'use client';

import { Calendar as PersianCalendar } from '@/components/originui/calendar';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { formatPersianDate, isPersianLocale } from '@/utils/persian-locale';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import type { PropsRangeRequired } from 'react-day-picker';
import { useTranslation } from 'react-i18next';

type DatePickerWithRangeProps = Omit<PropsRangeRequired, 'mode'> & {
  calendarSystem?: 'auto' | 'gregorian';
  locale?: ComponentProps<typeof Calendar>['locale'];
};

export function DatePickerWithRange({
  selected,
  calendarSystem = 'auto',
  locale,
  ...props
}: DatePickerWithRangeProps) {
  const { t, i18n } = useTranslation();
  // Explicit locale/calendar choices retain the existing Gregorian behavior.
  const persian = calendarSystem === 'auto' && isPersianLocale(i18n?.language) && !locale;
  const displayDate = (date: Date) => persian
    ? formatPersianDate(date).slice(0, 10)
    : format(date, 'yyyy-MM-dd');

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          id="date-picker-range"
          className="justify-start px-2.5 font-normal"
        >
          <CalendarIcon />
          {selected?.from ? (
            <span className="inline-flex items-center gap-1">
              <bdi>{displayDate(selected.from)}</bdi>
              {selected.to && (
                <>
                  <span aria-hidden="true">–</span>
                  <bdi>{displayDate(selected.to)}</bdi>
                </>
              )}
            </span>
          ) : (
            <span>{t('common.pickDate', 'Pick a date')}</span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] overflow-auto p-0" align="start">
        {persian ? (
          <PersianCalendar
            persian
            defaultMonth={selected?.from}
            mode="range"
            selected={selected}
            numberOfMonths={2}
            {...props}
          />
        ) : (
          <Calendar
            locale={locale}
            mode="range"
            selected={selected}
            numberOfMonths={2}
            {...props}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
