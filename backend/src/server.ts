import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import routes from './routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Разрешаем кросс-доменные запросы (фронтенд на другом порту)
app.use(cors());

// Парсим JSON в теле запросов
app.use(express.json());

// Все API-роуты живут под /api
app.use('/api', routes);

// Простой хелсчек для проверки, что сервер жив
app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
