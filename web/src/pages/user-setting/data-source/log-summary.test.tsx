import i18n from 'i18next';
import { RunningStatus } from '@/constants/knowledge';
import en from '@/locales/en';
import fa from '@/locales/fa';
import type { IDataSourceLog } from './interface';
import { formatDuration, getSummary, getTaskCountdownSeconds } from './log-summary';

const row: IDataSourceLog = {
  id: 'log-1', connector_id: 'connector', kb_id: 'dataset', kb_name: 'Sample',
  error_count: 2, error_msg: '', new_docs_indexed: 3, total_docs_indexed: 10,
  docs_removed_from_index: 4, status: RunningStatus.DONE,
  update_date: '2025-03-20T08:30:00Z', task_type: 'sync',
};

beforeAll(async () => {
  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en, fa } });
});

afterEach(async () => {
  await i18n.changeLanguage('en');
});

describe('localized connector summaries', () => {
  test('preserves the original English counts and raw duration helper', () => {
    expect(getSummary(row, 0)).toBe('total=10, added=3, updated=7, error=2');
    expect(formatDuration(3661)).toBe('1h 1m 1s');
  });

  test('renders Persian counts and labels without changing the source record', async () => {
    await i18n.changeLanguage('fa');
    expect(getSummary(row, 0)).toBe('مجموع: ۱۰، افزوده: ۳، به‌روز‌شده: ۷، خطا: ۲');
    expect(row.total_docs_indexed).toBe(10);
    expect(row.task_type).toBe('sync');
  });

  test('translates prune results', async () => {
    await i18n.changeLanguage('fa');
    expect(getSummary({ ...row, task_type: 'prune' }, 0)).toBe('حذف‌شده: ۴، خطا: ۲');
  });

  test('keeps explicit backend errors intact and handles legacy status values', async () => {
    await i18n.changeLanguage('fa');
    expect(getSummary({ ...row, status: '1' as RunningStatus }, 0)).toBe('در حال همگام‌سازی');
    expect(getSummary({ ...row, status: RunningStatus.FAIL, error_msg: 'HTTP 503' }, 0)).toBe('HTTP 503');
    expect(getSummary({ ...row, status: '4' as RunningStatus }, 0)).toBe('اجرای وظیفه ناموفق بود');
  });

  test('countdown arithmetic is independent of the display locale', async () => {
    const scheduled = { ...row, refresh_freq: 2, time_started: '2025-03-20T08:30:00Z' };
    const now = Date.parse('2025-03-20T08:31:00Z');
    expect(getTaskCountdownSeconds(scheduled, now)).toBe(60);
    await i18n.changeLanguage('fa');
    expect(getTaskCountdownSeconds(scheduled, now)).toBe(60);
  });
});
