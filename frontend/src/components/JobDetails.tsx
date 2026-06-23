import { useEffect } from 'react';
import { useJobStore } from '../store/useJobStore';
import type { UrlStatus } from '../types';

// Интервал опроса бэкенда (1.5 секунды)
const POLL_INTERVAL = 1500;

// Подписи для статусов URL
const urlStatusLabels: Record<UrlStatus, string> = {
  pending: 'Ожидание',
  in_progress: 'Проверка...',
  success: 'OK',
  error: 'Ошибка',
  cancelled: 'Отменён',
};

// Цвета текста для статусов URL
const urlStatusColors: Record<UrlStatus, string> = {
  pending: 'text-yellow-400',
  in_progress: 'text-blue-400',
  success: 'text-green-400',
  error: 'text-red-400',
  cancelled: 'text-gray-500',
};

/**
 * Панель деталей задания — прогресс, кнопка отмены и таблица URL.
 * Автоматически опрашивает бэкенд каждые 1.5 сек, пока задание активно.
 */
export function JobDetails() {
  const { activeJob, activeJobId, fetchJobDetails, cancelJob } = useJobStore();

  // Polling — запрашиваем обновления с бэкенда по интервалу
  useEffect(() => {
    if (!activeJobId) return;

    fetchJobDetails(activeJobId);

    const interval = setInterval(() => {
      fetchJobDetails(activeJobId);
    }, POLL_INTERVAL);

    // При смене задания или размонтировании — чистим интервал
    return () => clearInterval(interval);
  }, [activeJobId, fetchJobDetails]);

  // Ничего не выбрано
  if (!activeJobId) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        Выберите задание из списка или создайте новое
      </div>
    );
  }

  // Ждём данные с бэкенда
  if (!activeJob) {
    return (
      <div className="flex items-center justify-center h-full text-gray-500 text-sm">
        Загрузка...
      </div>
    );
  }

  const total = activeJob.urls.length;
  const done = activeJob.urls.filter(
    (u) => u.status === 'success' || u.status === 'error' || u.status === 'cancelled',
  ).length;
  const canCancel = activeJob.status === 'pending' || activeJob.status === 'in_progress';
  const progressPercent = total > 0 ? Math.round((done / total) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-100">
            Задание <span className="font-mono text-blue-400">{activeJob.id.slice(0, 8)}</span>
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">
            {new Date(activeJob.createdAt).toLocaleString('ru-RU')}
          </p>
        </div>
        {canCancel && (
          <button
            onClick={() => cancelJob(activeJob.id)}
            className="rounded-lg border border-red-600 px-4 py-1.5 text-sm text-red-400
                       hover:bg-red-900/30 transition-colors"
          >
            Отменить
          </button>
        )}
      </div>

      {/* Прогресс */}
      <div>
        <div className="flex justify-between text-sm text-gray-400 mb-1">
          <span>Прогресс</span>
          <span>{done} из {total} ({progressPercent}%)</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="h-2 rounded-full bg-blue-500 transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Таблица URL */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-700 text-left text-xs text-gray-400 uppercase tracking-wider">
              <th className="py-2 pr-4">URL</th>
              <th className="py-2 pr-4 w-24">Статус</th>
              <th className="py-2 pr-4 w-16">Код</th>
              <th className="py-2 pr-4 w-20">Время</th>
              <th className="py-2 w-48">Ошибка</th>
            </tr>
          </thead>
          <tbody>
            {activeJob.urls.map((u, i) => (
              <tr key={i} className="border-b border-gray-800">
                <td className="py-2 pr-4 font-mono text-xs text-gray-300 max-w-xs truncate" title={u.url}>
                  {u.url}
                </td>
                <td className={`py-2 pr-4 text-xs font-medium ${urlStatusColors[u.status]}`}>
                  {u.status === 'in_progress' && (
                    <span className="inline-block w-3 h-3 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mr-1 align-middle" />
                  )}
                  {urlStatusLabels[u.status]}
                </td>
                <td className="py-2 pr-4 text-xs text-gray-300 font-mono">
                  {u.httpCode ?? '—'}
                </td>
                <td className="py-2 pr-4 text-xs text-gray-400">
                  {u.duration !== null ? `${(u.duration / 1000).toFixed(1)}s` : '—'}
                </td>
                <td className="py-2 text-xs text-red-400 max-w-[12rem] truncate" title={u.error ?? undefined}>
                  {u.error ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
