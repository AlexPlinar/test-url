import { create } from 'zustand';
import type { Job, JobSummary } from '../types';
import * as api from '../api/jobsApi';

interface JobStore {
  jobs: JobSummary[];           // список заданий для сайдбара
  activeJob: Job | null;        // детали выбранного задания
  activeJobId: string | null;   // ID выбранного задания
  loading: boolean;             // флаг загрузки (для кнопки)
  error: string | null;         // текст ошибки

  fetchJobs: () => Promise<void>;
  fetchJobDetails: (id: string) => Promise<void>;
  createJob: (urls: string[]) => Promise<void>;
  cancelJob: (id: string) => Promise<void>;
  setActiveJobId: (id: string | null) => void;
  clearError: () => void;
}

export const useJobStore = create<JobStore>((set, get) => ({
  jobs: [],
  activeJob: null,
  activeJobId: null,
  loading: false,
  error: null,

  // Загрузить список заданий
  fetchJobs: async () => {
    try {
      const jobs = await api.fetchJobs();
      set({ jobs });
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Ошибка загрузки' });
    }
  },

  // Загрузить детали задания
  fetchJobDetails: async (id: string) => {
    try {
      const job = await api.fetchJobDetails(id);
      // Важно: проверяем, что пользователь не переключился на другое задание,
      // пока шёл запрос — иначе старые данные перезатрут новые
      if (get().activeJobId === id) {
        set({ activeJob: job });
      }
    } catch (err) {
      if (get().activeJobId === id) {
        set({ error: err instanceof Error ? err.message : 'Ошибка загрузки' });
      }
    }
  },

  // Создать задание и сделать его активным
  createJob: async (urls: string[]) => {
    set({ loading: true, error: null });
    try {
      const { jobId } = await api.createJob(urls);
      set({ activeJobId: jobId, loading: false });
      // Загружаем детали и обновляем список
      get().fetchJobDetails(jobId);
      get().fetchJobs();
    } catch (err) {
      set({ loading: false, error: err instanceof Error ? err.message : 'Ошибка создания' });
    }
  },

  // Отменить задание
  cancelJob: async (id: string) => {
    try {
      await api.cancelJob(id);
      get().fetchJobDetails(id);
      get().fetchJobs();
    } catch (err) {
      set({ error: err instanceof Error ? err.message : 'Ошибка отмены' });
    }
  },

  // Переключить активное задание
  setActiveJobId: (id: string | null) => {
    set({ activeJobId: id, activeJob: null });
    if (id) {
      get().fetchJobDetails(id);
    }
  },

  clearError: () => set({ error: null }),
}));
