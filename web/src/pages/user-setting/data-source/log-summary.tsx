import { RunningStatus } from '@/pages/dataset/dataset/constant';
import { IDataSourceLog } from './interface';
import i18n, { t } from 'i18next';
import { useTranslation } from 'react-i18next';
import { isPersianLocale } from '@/utils/persian-locale';

export const formatDuration = (seconds: number) => {
  const safeSeconds = Math.max(0, seconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const remainingSeconds = safeSeconds % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${remainingSeconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${remainingSeconds}s`;
};

const displayCount = (value: number) => isPersianLocale(i18n.language)
  ? new Intl.NumberFormat('fa-IR', { useGrouping: false }).format(value)
  : value;

const localizedDuration = (seconds: number) => {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const rest = safe % 60;
  const unit = (key: 'hours' | 'minutes' | 'seconds', n: number, fallback: string) =>
    t('setting.syncLog.' + key, { defaultValue: fallback, count: n, interpolation: { escapeValue: false } });
  // Use strings for visible digits, while keeping numeric countdown logic unchanged.
  const part = (key: 'hours' | 'minutes' | 'seconds', n: number, fallback: string) => {
    if (!isPersianLocale(i18n.language)) return unit(key, n, fallback);
    return t('setting.syncLog.' + key, { defaultValue: fallback, count: n }).replace(String(n), String(displayCount(n)));
  };
  return [
    ...(hours > 0 ? [part('hours', hours, '{{count}}h')] : []),
    ...(hours > 0 || minutes > 0 ? [part('minutes', minutes, '{{count}}m')] : []),
    part('seconds', rest, '{{count}}s'),
  ].join(' ');
};

export const getTaskCountdownSeconds = (row: IDataSourceLog, now: number) => {
  const freqMinutes =
    row.task_type === 'prune'
      ? Number(row.prune_freq || 0)
      : Number(row.refresh_freq || 0);
  const scheduledAt = row.time_started
    ? new Date(row.time_started).getTime()
    : 0;

  if (!freqMinutes || !scheduledAt) {
    return null;
  }

  const nextRunAt = scheduledAt + freqMinutes * 60 * 1000;
  return Math.ceil((nextRunAt - now) / 1000);
};

export const TaskCountdown = ({
  row,
  now,
}: {
  row: IDataSourceLog;
  now: number;
}) => {
  const { t } = useTranslation();
  const remainingSeconds = getTaskCountdownSeconds(row, now);

  if (remainingSeconds === null) {
    return '';
  }

  return (
    <span className="tabular-nums">
      {t('setting.syncLog.startsIn', { defaultValue: 'Task starts in {{duration}}', duration: localizedDuration(remainingSeconds) })}
    </span>
  );
};

export const getSummary = (row: IDataSourceLog, now: number) => {
  const status = String(row.status);
  if (status === String(RunningStatus.SCHEDULE) || status === '5') {
    return <TaskCountdown row={row} now={now} />;
  }

  if (status === String(RunningStatus.RUNNING) || status === '1') {
    return row.task_type === 'prune' ? t('setting.syncLog.pruneRunning', 'Prune in progress') : t('setting.syncLog.syncRunning', 'Sync in progress');
  }

  if (status === String(RunningStatus.FAIL) || status === '4') {
    return row.error_msg || t('setting.syncLog.taskFailed', 'Task failed');
  }

  if (status === String(RunningStatus.CANCEL) || status === '2') {
    return '';
  }

  if (row.task_type === 'prune') {
    return t('setting.syncLog.pruneSummary', { defaultValue: 'deleted={{deleted}}, error={{error}}', deleted: displayCount(row.docs_removed_from_index || 0), error: displayCount(row.error_count || 0) });
  }

  return t('setting.syncLog.syncSummary', { defaultValue: 'total={{total}}, added={{added}}, updated={{updated}}, error={{error}}', total: displayCount(row.total_docs_indexed || 0), added: displayCount(row.new_docs_indexed || 0), updated: displayCount(Math.max(0, (row.total_docs_indexed || 0) - (row.new_docs_indexed || 0))), error: displayCount(row.error_count || 0) });
};
