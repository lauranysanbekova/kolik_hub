// KölikHub · точка входа сервера.
// Порядок подключения middleware важен: запрос проходит их сверху вниз.
const express = require('express');
const cors = require('cors');
const config = require('./config');
const { ensureReady, get } = require('./db');
const { apiNotFound, errorHandler } = require('./middleware/errors');

ensureReady(); // таблицы + каталог, если база пустая

const app = express();
app.disable('x-powered-by');       // не сообщаем наружу, на чём написан сервер
app.set('trust proxy', 1);         // за туннелем (cloudflared/ngrok) реальный IP в X-Forwarded-For

// 1. Простой лог запросов: метод, адрес, код ответа, время
app.use((req, res, next) => {
  const t = process.hrtime.bigint();
  res.on('finish', () => {
    if (!req.originalUrl.startsWith('/api')) return;
    const ms = Number(process.hrtime.bigint() - t) / 1e6;
    console.log(`${req.method.padEnd(6)} ${req.originalUrl} → ${res.statusCode} (${ms.toFixed(1)} мс)`);
  });
  next();
});

// 2. CORS — нужен, когда фронтенд открыт с другого адреса (например, Live Server :5500)
app.use('/api', cors({
  origin: config.corsOrigin.includes('*') ? true : config.corsOrigin,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// 3. Разбор JSON-тела с ограничением размера
app.use(express.json({ limit: '50kb' }));

// 4. Служебный маршрут: жив ли сервер и база
app.get('/api/health', (req, res) => {
  const { n } = get('SELECT COUNT(*) AS n FROM products');
  res.json({ status: 'ok', db: 'ok', products: n, uptime: Math.round(process.uptime()), time: new Date().toISOString() });
});

// 5. Маршруты API
app.use('/api/auth', require('./routes/auth'));
app.use('/api', require('./routes/catalog'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api', apiNotFound);

// 6. Статика: тот же сервер отдаёт фронтенд — одна ссылка туннеля открывает весь сайт
app.use(express.static(config.paths.client, { extensions: ['html'] }));

// 7. Обработчик ошибок — строго последним
app.use(errorHandler);

const server = app.listen(config.port, () => {
  if (config.weakSecret) console.warn('[config] JWT_SECRET не задан или короче 16 символов — используется временный. Заполните .env!');
  console.log(`KölikHub запущен: http://localhost:${config.port}  (API: /api/health)`);
});

// Аккуратное завершение по Ctrl+C
process.on('SIGINT', () => server.close(() => process.exit(0)));

module.exports = app;
