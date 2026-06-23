// Возможные статусы задания в целом
export type JobStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled' | 'failed';

// Возможные статусы отдельного URL внутри задания
export type UrlStatus = 'pending' | 'in_progress' | 'success' | 'error' | 'cancelled';

// Результат проверки одного URL
export interface UrlResult {
  url: string;
  status: UrlStatus;
  httpCode: number | null;    // HTTP-код ответа (null, пока не получен)
  error: string | null;       // текст ошибки, если запрос упал
  startedAt: string | null;   // время начала проверки (ISO строка)
  finishedAt: string | null;  // время окончания проверки (ISO строка)
  duration: number | null;    // длительность проверки в мс
}

// Полная модель задания (хранится в памяти)
export interface Job {
  id: string;
  createdAt: string;
  status: JobStatus;
  urls: UrlResult[];
}

// Краткая сводка по заданию для списка (без деталей по каждому URL)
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
