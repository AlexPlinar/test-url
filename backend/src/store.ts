import { Job } from './types';

/**
 * In-memory хранилище заданий.
 * Используем обычный Map вместо БД — данные живут только пока работает сервер.
 */
const jobs: Map<string, Job> = new Map();

// Получить задание по ID
export function getJob(id: string): Job | undefined {
  return jobs.get(id);
}

// Получить все задания (для списка)
export function getAllJobs(): Job[] {
  return Array.from(jobs.values());
}

// Сохранить или обновить задание
export function setJob(job: Job): void {
  jobs.set(job.id, job);
}

// Удалить задание из хранилища
export function deleteJob(id: string): boolean {
  return jobs.delete(id);
}
