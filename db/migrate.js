// npm run migrate          — создать недостающие таблицы и индексы (данные не трогает)
// npm run migrate -- --fresh — удалить файл БД и создать всё заново (осторожно: пропадут пользователи и заказы)
const fs = require('node:fs');
const config = require('../server/config');

if (process.argv.includes('--fresh')) {
  for (const suffix of ['', '-wal', '-shm']) fs.rmSync(config.dbPath + suffix, { force: true });
  console.log('[migrate] Старая база удалена');
}

const { applySchema, all, db } = require('../server/db');
applySchema();
const tables = all(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`);
console.log(`[migrate] Готово: ${config.dbPath}`);
console.log('[migrate] Таблицы:', tables.map(t => t.name).join(', '));
db.close();
