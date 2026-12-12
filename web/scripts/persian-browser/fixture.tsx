import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import { changeLanguageAsync, initLanguage } from '@/locales/config';
import { DatePicker } from '@/components/ui/date-picker';
import { DatePickerWithRange } from '@/components/ui/range-picker';
import type { DateRange } from 'react-day-picker';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { InputSelect } from '@/components/ui/input-select';
import { Calendar } from '@/components/originui/calendar';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbSeparator, BreadcrumbPage } from '@/components/ui/breadcrumb';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ThemeProvider, useTheme } from '@/components/theme-provider';
import { ThemeEnum } from '@/constants/common';
import { formatStandardDate } from '@/utils/date';
import { isPersianLocale } from '@/utils/persian-locale';
import '../../tailwind.css';
import '@/global.less';

const sample = new Date(2025, 2, 20, 13, 30, 45);

function Fixture() {
  const { t, i18n } = useTranslation();
  const fa = isPersianLocale(i18n.language);
  const { setTheme } = useTheme();
  const [value, setValue] = useState<Date | undefined>(sample);
  const [range, setRange] = useState<DateRange>({ from: sample });
  const [selection, setSelection] = useState<string>('');
  const [ambiguous, setAmbiguous] = useState<string>('');
  return (
    <main id="smoke-fixture" className="bg-bg-base text-text-primary" style={{ maxWidth: 720, margin: '0 auto', padding: 16, boxSizing: 'border-box', height: '100%', overflowY: 'auto', fontFamily: 'var(--font-sans)' }}>
      <h1 id="font-sample" style={{ fontSize: 24, marginBottom: 16 }}>{fa ? 'رگ‌فلو — آزمون رابط فارسی' : 'RAGFlow browser fixture'}</h1>
      <Breadcrumb><BreadcrumbList><BreadcrumbItem>{t('common.home', 'Home')}</BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{t('common.language', 'Language')}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, margin: '16px 0' }}>
        <button id="lang-fa" onClick={() => void changeLanguageAsync('fa-IR')}>فارسی</button>
        <button id="lang-en" onClick={() => void changeLanguageAsync('en')}>English</button>
        <button id="theme-light" onClick={() => setTheme(ThemeEnum.Light)}>Light</button>
        <button id="theme-dark" onClick={() => setTheme(ThemeEnum.Dark)}>Dark</button>
      </div>
      <Tabs defaultValue="one" data-testid="smoke-tabs"><TabsList><TabsTrigger value="one">{t('common.language', 'Language')}</TabsTrigger><TabsTrigger value="two">{t('common.configuration', 'Configuration')}</TabsTrigger></TabsList></Tabs>
      <section style={{ marginTop: 16 }}>
        <DatePicker id="smoke-date" aria-label="Smoke date" allowInput showTimeSelect value={value} onChange={setValue} />
        <output id="raw-date">{formatStandardDate(value)}</output>
        <button id="blur-target" style={{ display: 'block' }}>OK</button>
      </section>
      <section id="range-fixture" style={{ marginTop: 16 }}>
        <DatePickerWithRange required selected={range} onSelect={setRange} />
        <output id="raw-range">{formatStandardDate(range.from)}|{formatStandardDate(range.to)}</output>
      </section>
      <section id="table-fixture" style={{ marginTop: 16 }}>
        <Table><TableHeader><TableRow><TableHead>{t('common.name')}</TableHead><TableHead>{t('common.createdAt')}</TableHead></TableRow></TableHeader>
          <TableBody><TableRow><TableCell>نمونه</TableCell><TableCell>2025-03-20</TableCell></TableRow></TableBody>
        </Table>
      </section>
      <section id="calendar-fixture" style={{ marginTop: 16, maxWidth: '100%' }}><Calendar persian={fa} mode="single" month={sample} selected={sample} /></section>
      <section id="persian-input-select" style={{ marginTop: 16 }}>
        <InputSelect value={selection} options={[{ value: 'catalog-42', label: 'کتاب فارسی' }]} onChange={(next) => { if (typeof next === 'string') setSelection(next); }} />
        <output id="selected-option-id">{selection}</output>
      </section>
      <section id="ambiguous-input-select" style={{ marginTop: 16 }}>
        <InputSelect value={ambiguous} options={[{ value: 'duplicate-a', label: 'کتاب' }, { value: 'duplicate-b', label: 'کتاب' }]} onChange={(next) => { if (typeof next === 'string') setAmbiguous(next); }} />
        <output id="ambiguous-option-id">{ambiguous}</output>
      </section>
      <input id="technical-input" type="email" defaultValue="developer@example.test" style={{ width: '100%', marginTop: 12 }} />
    </main>
  );
}

async function start() {
  if (!localStorage.getItem('lng')) localStorage.setItem('lng', 'fa');
  await initLanguage();
  createRoot(document.getElementById('root')!).render(<ThemeProvider storageKey="persian-smoke-theme"><Fixture /></ThemeProvider>);
}
void start();
