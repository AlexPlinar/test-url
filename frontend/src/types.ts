// Возможные статусы задания
export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

// Возможные статусы отдельного URL
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

// Результат проверки одного URL (приходит с бэкенда)
export interface UrlResult {
  url: string;
  status: UrlStatus;
  httpCode: number | null;
  error: string | null;
  startedAt: string | null;
  finishedAt: string | null;  // время окончания проверки
  duration: number | null;    // длительность в мс
}

// Полная модель задания (для страницы деталей)
export interface Job {
  id: string;
  createdAt: string;
  status: JobStatus;
  urls: UrlResult[];
}

// Краткая сводка (для списка заданий)
export interface JobSummary {
  id: string;
  createdAt: string;
  status: JobStatus;
  totalUrls: number;
  successCount: number;
  errorCount: number;
  cancelledCount: number;
  pendingCount: number;
  inProgressCount: number;
}
