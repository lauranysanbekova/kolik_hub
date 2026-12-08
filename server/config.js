// Настройки приложения из переменных окружения (.env подхватывает сам Node: --env-file-if-exists).
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.join(__dirname, '..');

// Без секрета сервер всё равно стартует (удобно на защите), но токены
// станут недействительны после перезапуска. Предупреждение печатает server/index.js.
const envSecret = process.env.JWT_SECRET || '';
const weakSecret = envSecret.length < 16;

module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: weakSecret ? crypto.randomBytes(32).toString('hex') : envSecret,
  weakSecret,
  jwtExpires: process.env.JWT_EXPIRES || '7d',
  // Путь к файлу БД считается от корня проекта, а не от папки запуска.
  dbPath: path.resolve(root, process.env.DB_PATH || 'db/kolikhub.db'),
  // Список разрешённых источников через запятую; '*' — разрешить всем (только для разработки).
  corsOrigin: (process.env.CORS_ORIGIN || '*').split(',').map(s => s.trim()).filter(Boolean),
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 10,
  paths: {
    root,
    client: path.join(root, 'client'),
    schema: path.join(root, 'db/schema.sql'),
    seed: path.join(root, 'db/seed.sql'),
  },
};
