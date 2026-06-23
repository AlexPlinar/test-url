import { useEffect } from 'react';
import { useJobStore } from '../store/useJobStore';
import type { JobStatus } from '../types';

// Человекочитаемые названия статусов
const statusLabels: Record<JobStatus, string> = {
  pending: 'Ожидание',
  in_progress: 'В процессе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Ошибка',
};

// Цвета бейджей для каждого статуса
const statusColors: Record<JobStatus, string> = {
  pending: 'bg-yellow-900/50 text-yellow-300',
  in_progress: 'bg-blue-900/50 text-blue-300',
  completed: 'bg-green-900/50 text-green-300',
  cancelled: 'bg-gray-700/50 text-gray-400',
  failed: 'bg-red-900/50 text-red-300',
};

/**
 * Список всех заданий в сайдбаре.
 * Показывает краткую инфу: ID, дату, статус и прогресс бар.
 * Клик по заданию делает его активным — детали показываются справа.
 * Список обновляется автоматически каждые 3 секунды.
 */
export function JobList() {
  const { jobs, fetchJobs, activeJobId, setActiveJobId } = useJobStore();

  // Загружаем список при монтировании и обновляем каждые 3 сек
  useEffect(() => {
    fetchJobs();
    const interval = setInterval(fetchJobs, 3000);
    return () => clearInterval(interval);
  }, [fetchJobs]);

  if (jobs.length === 0) {
    return (
      <p className="text-sm text-gray-500 text-center py-8">
        Заданий пока нет. Создайте первое выше.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {jobs.map((job) => {
        const isActive = job.id === activeJobId;
        // Считаем обработанные URL (успешные + ошибочные + отменённые)
        const processed = job.successCount + job.errorCount + job.cancelledCount;
        const progressPct = job.totalUrls > 0 ? Math.round((processed / job.totalUrls) * 100) : 0;

        return (
          <button
            key={job.id}
            onClick={() => setActiveJobId(job.id)}
            className={`w-full text-left rounded-lg border p-3 transition-colors ${
              isActive
                ? 'border-blue-500 bg-blue-950/30'
                : 'border-gray-700 bg-gray-800/50 hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              {/* Короткий ID задания (первые 8 символов) */}
              <span className="text-xs font-mono text-gray-400" title={job.id}>
                {job.id.slice(0, 8)}...
              </span>
              {/* Бейдж статуса */}
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[job.status]}`}>
                {statusLabels[job.status]}
              </span>
            </div>

            {/* Прогресс бар */}
            <div className="w-full bg-gray-700 rounded-full h-1.5 mb-2">
              <div
                className="h-1.5 rounded-full bg-blue-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>{new Date(job.createdAt).toLocaleString('ru-RU')}</span>
              <span>
                {processed}/{job.totalUrls} ({progressPct}%)
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
