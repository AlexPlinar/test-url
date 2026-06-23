import { useState } from 'react';
import { useJobStore } from '../store/useJobStore';

/**
 * Форма ввода URL для создания нового задания.
 * Пользователь вводит URL по одному на строку, нажимает кнопку — создаётся задание.
 */
export function JobForm() {
  const [input, setInput] = useState('');
  const { createJob, loading } = useJobStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Разбиваем текст на строки, убираем пустые
    const urls = input
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    if (urls.length === 0) return;

    await createJob(urls);
    setInput(''); // очищаем поле после отправки
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="url-input" className="block text-sm font-medium text-gray-300">
        Введите URL (каждый с новой строки)
      </label>
      <textarea
        id="url-input"
        rows={6}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder={"https://example.com\nhttps://google.com\nhttps://github.com"}
        className="w-full rounded-lg border border-gray-600 bg-gray-800 px-4 py-3 text-sm text-gray-100
                   placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500
                   resize-y font-mono"
        disabled={loading}
      />
      <button
        type="submit"
        disabled={loading || input.trim().length === 0}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white
                   hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                   focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed
                   transition-colors"
      >
        {loading ? 'Создание...' : 'Запустить проверку'}
      </button>
    </form>
  );
}
