import { useJobStore } from './store/useJobStore';
import { JobForm } from './components/JobForm';
import { JobList } from './components/JobList';
import { JobDetails } from './components/JobDetails';

/**
 * Корневой компонент приложения.
 * Двухколоночная раскладка: слева форма + список заданий, справа — детали выбранного.
 */
export default function App() {
  const { error, clearError } = useJobStore();

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Шапка с логотипом и названием */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold text-sm">
            U
          </div>
          <h1 className="text-lg font-semibold tracking-tight">URL Checker</h1>
          <span className="text-xs text-gray-500">Асинхронная проверка списка URL</span>
        </div>
      </header>

      {/* Глобальная ошибка — показываем баннер, если что-то пошло не так */}
      {error && (
        <div className="max-w-7xl mx-auto px-4 mt-4">
          <div className="flex items-center justify-between rounded-lg border border-red-800 bg-red-950/50 px-4 py-2 text-sm text-red-300">
            <span>{error}</span>
            <button onClick={clearError} className="ml-4 text-red-400 hover:text-red-300">
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Основной контент — сетка из двух колонок */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Левая колонка — форма создания и список заданий */}
          <aside className="lg:col-span-4 space-y-6">
            <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
              <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
                Новое задание
              </h2>
              <JobForm />
            </section>

            <section className="rounded-xl border border-gray-800 bg-gray-900 p-4">
              <h2 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">
                История заданий
              </h2>
              <JobList />
            </section>
          </aside>

          {/* Правая колонка — детали выбранного задания */}
          <section className="lg:col-span-8 rounded-xl border border-gray-800 bg-gray-900 p-6 min-h-[400px]">
            <JobDetails />
          </section>
        </div>
      </main>
    </div>
  );
}
