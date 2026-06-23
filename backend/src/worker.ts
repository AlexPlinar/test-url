import http from 'http';
import https from 'https';
import { URL } from 'url';
import { Job, UrlResult } from './types';
import { getJob } from './store';

// Максимум параллельных запросов на одно задание
const CONCURRENCY_LIMIT = 5;

// Максимальная искусственная задержка в мс (по условию задачи: 0–10 сек)
const MAX_DELAY = 10000;

// Случайная задержка — имитирует долгую обработку (требование ТЗ)
function randomDelay(): Promise<void> {
  const ms = Math.floor(Math.random() * MAX_DELAY);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Проверяет, было ли задание отменено (вынесено в функцию для читаемости)
function isCancelled(job: Job): boolean {
  return job.status === 'cancelled';
}

/**
 * HEAD-запрос к URL.
 * Используем HEAD, а не GET — нам не нужно тело ответа, только статус-код.
 */
function headRequest(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    // Парсим URL, чтобы понять http или https
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      reject(new Error(`Невалидный URL: ${url}`));
      return;
    }

    const client = parsed.protocol === 'https:' ? https : http;

    const req = client.request(parsed, { method: 'HEAD', timeout: 15000 }, (res) => {
      res.resume(); // обязательно читаем поток, иначе утечка памяти
      resolve(res.statusCode || 0);
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Таймаут запроса'));
    });

    req.on('error', (err) => reject(err));
    req.end();
  });
}

/**
 * Обрабатывает один URL: запрос + задержка + сохранение результата.
 */
async function processUrl(urlResult: UrlResult, job: Job): Promise<void> {
  // Перед запросом проверяем — может задание уже отменили
  if (isCancelled(job)) {
    urlResult.status = 'cancelled';
    return;
  }

  urlResult.status = 'in_progress';
  urlResult.startedAt = new Date().toISOString();
  const startTime = Date.now();

  try {
    const statusCode = await headRequest(urlResult.url);
    await randomDelay();

    // После задержки снова проверяем — могли отменить, пока ждали
    if (isCancelled(job)) {
      urlResult.status = 'cancelled';
    } else {
      urlResult.httpCode = statusCode;
      urlResult.status = 'success';
    }
  } catch (err) {
    await randomDelay();

    if (isCancelled(job)) {
      urlResult.status = 'cancelled';
    } else {
      urlResult.status = 'error';
      urlResult.error = err instanceof Error ? err.message : String(err);
    }
  }

  urlResult.finishedAt = new Date().toISOString();
  urlResult.duration = Date.now() - startTime;
}

/**
 * Главная функция — запускает проверку всех URL в задании.
 *
 * Как работает ограничение параллельности:
 * Запускаем N воркеров (по умолчанию 5). Каждый воркер в цикле берёт
 * следующий URL из общей очереди по индексу. Когда URL закончились — воркер выходит.
 * Это простой аналог библиотеки p-limit.
 */
export async function runWorker(jobId: string): Promise<void> {
  const job = getJob(jobId);
  if (!job) return;

  job.status = 'in_progress';

  // Общий индекс — каждый воркер берёт следующий и сдвигает
  let nextIndex = 0;

  // Функция одного воркера — берёт URL по очереди, пока есть что обрабатывать
  const worker = async () => {
    while (nextIndex < job.urls.length) {
      const i = nextIndex;
      nextIndex++;

      if (isCancelled(job)) {
        job.urls[i]!.status = 'cancelled';
        continue;
      }

      await processUrl(job.urls[i]!, job);
    }
  };

  // Запускаем несколько воркеров параллельно и ждём всех
  const workerCount = Math.min(CONCURRENCY_LIMIT, job.urls.length);
  const workers = Array.from({ length: workerCount }, () => worker());
  await Promise.all(workers);

  // Выставляем итоговый статус (если задание не отменено)
  if (!isCancelled(job)) {
    const allFailed = job.urls.every((u) => u.status === 'error');
    job.status = allFailed ? 'failed' : 'completed';
  }
}
