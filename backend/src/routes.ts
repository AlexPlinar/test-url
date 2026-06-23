import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { Job, JobSummary, UrlResult } from './types';
import { getJob, getAllJobs, setJob } from './store';
import { runWorker } from './worker';

const router = Router();

// Считает статистику по URL для краткого отображения задания в списке
function buildJobSummary(job: Job): JobSummary {
  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    totalUrls: job.urls.length,
    successCount: job.urls.filter((u) => u.status === 'success').length,
    errorCount: job.urls.filter((u) => u.status === 'error').length,
    cancelledCount: job.urls.filter((u) => u.status === 'cancelled').length,
    pendingCount: job.urls.filter((u) => u.status === 'pending').length,
    inProgressCount: job.urls.filter((u) => u.status === 'in_progress').length,
  };
}

// POST /api/jobs — создать новое задание
router.post('/jobs', (req: Request, res: Response) => {
  const { urls } = req.body as { urls?: string[] };

  if (!urls || !Array.isArray(urls) || urls.length === 0) {
    res.status(400).json({ error: 'Поле "urls" должно быть непустым массивом строк' });
    return;
  }

  // Чистим пустые строки и пробелы
  const cleaned = urls.map((u) => u.trim()).filter((u) => u.length > 0);

  if (cleaned.length === 0) {
    res.status(400).json({ error: 'Нет валидных URL' });
    return;
  }

  // Формируем задание
  const jobId = crypto.randomUUID();
  const urlResults: UrlResult[] = cleaned.map((url) => ({
    url,
    status: 'pending' as const,
    httpCode: null,
    error: null,
    startedAt: null,
    finishedAt: null,
    duration: null,
  }));

  const job: Job = {
    id: jobId,
    createdAt: new Date().toISOString(),
    status: 'pending',
    urls: urlResults,
  };

  setJob(job);

  // Запускаем обработку в фоне (не ждём, сразу отдаём ответ)
  runWorker(jobId).catch((err) => {
    console.error(`Ошибка воркера для задания ${jobId}:`, err);
    const j = getJob(jobId);
    if (j && j.status !== 'cancelled') {
      j.status = 'failed';
    }
  });

  res.status(201).json({ jobId });
});

// GET /api/jobs — список всех заданий
router.get('/jobs', (_req: Request, res: Response) => {
  const summaries = getAllJobs().map(buildJobSummary);
  res.json(summaries);
});

// GET /api/jobs/:id — детали конкретного задания
router.get('/jobs/:id', (req: Request, res: Response) => {
  const job = getJob(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: 'Задание не найдено' });
    return;
  }
  res.json(job);
});

// DELETE /api/jobs/:id — отменить задание
router.delete('/jobs/:id', (req: Request, res: Response) => {
  const job = getJob(req.params.id as string);
  if (!job) {
    res.status(404).json({ error: 'Задание не найдено' });
    return;
  }

  // Отменять можно только активные задания
  if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
    res.status(400).json({ error: `Нельзя отменить задание со статусом "${job.status}"` });
    return;
  }

  job.status = 'cancelled';

  // Все URL, которые ещё не начались — сразу помечаем отменёнными
  for (const u of job.urls) {
    if (u.status === 'pending') {
      u.status = 'cancelled';
    }
  }

  res.json({ message: 'Задание отменено', job: buildJobSummary(job) });
});

export default router;
