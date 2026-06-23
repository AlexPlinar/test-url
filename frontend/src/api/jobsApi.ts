import type { Job, JobSummary } from '../types';

/**
 * Слой API — чистые функции для запросов к бэкенду.
 * Вся работа с fetch вынесена сюда, чтобы стор и компоненты не знали про HTTP.
 */

// Базовый путь к API (в dev-режиме Vite проксирует на бэкенд)
const API_BASE = '/api';

// Получить список всех заданий (краткая информация)
export async function fetchJobs(): Promise<JobSummary[]> {
  const res = await fetch(`${API_BASE}/jobs`);
  if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.statusText}`);
  return res.json();
}

// Получить полные детали задания по ID
export async function fetchJobDetails(id: string): Promise<Job> {
  const res = await fetch(`${API_BASE}/jobs/${id}`);
  if (!res.ok) throw new Error(`Failed to fetch job: ${res.statusText}`);
  return res.json();
}

// Создать новое задание (отправить массив URL на проверку)
export async function createJob(urls: string[]): Promise<{ jobId: string }> {
  const res = await fetch(`${API_BASE}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ urls }),
  });
  if (!res.ok) {
    // Пытаемся вытащить сообщение об ошибке из тела ответа
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || `Failed to create job: ${res.statusText}`);
  }
  return res.json();
}

// Отменить задание (DELETE-запрос)
export async function cancelJob(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/jobs/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error((err as { error?: string }).error || `Failed to cancel job: ${res.statusText}`);
  }
}
