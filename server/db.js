// Слой доступа к SQLite. Используем встроенный модуль node:sqlite (Node.js ≥ 22.13):
// ничего не компилируется при npm install, файл БД — один .db в папке db/.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const config = require('./config');

fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
const db = new DatabaseSync(config.dbPath);

// PRAGMA выполняются на каждое подключение:
//  foreign_keys — в SQLite внешние ключи по умолчанию ВЫКЛЮЧЕНЫ;
//  journal_mode=WAL — чтение не блокируется во время записи;
//  busy_timeout — подождать 3 с, если файл занят другим процессом.
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;
  PRAGMA busy_timeout = 3000;
`);

// Встроенный LOWER() в SQLite понимает только латиницу, а каталог у нас на русском.
// Регистрируем свою функцию на JS — поиск «колодки» найдёт «Колодки».
db.function('lower_ru', { deterministic: true }, s => (s == null ? null : String(s).toLowerCase()));

// ---------- Короткие хелперы над prepared statements ----------
// Параметры передаются отдельно от SQL — это защищает от SQL-инъекций.
const all = (sql, ...params) => db.prepare(sql).all(...params);
const get = (sql, ...params) => db.prepare(sql).get(...params);
const run = (sql, ...params) => db.prepare(sql).run(...params);

// Транзакция: либо выполняется всё, либо ничего (атомарность из ACID).
// Вложенные вызовы не открывают новую транзакцию.
let depth = 0;
function transaction(fn) {
  if (depth > 0) return fn();
  depth += 1;
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  } finally {
    depth -= 1;
  }
}

const applySchema = () => db.exec(fs.readFileSync(config.paths.schema, 'utf8'));
const applySeed = () => db.exec(fs.readFileSync(config.paths.seed, 'utf8'));

// Если сервер запускают на «чистой» машине без npm run migrate/seed —
// создаём таблицы и заливаем каталог автоматически.
function ensureReady() {
  applySchema();
  const { n } = get('SELECT COUNT(*) AS n FROM products');
  if (n === 0) {
    applySeed();
    console.log('[db] Каталог был пуст — загружены начальные данные из db/seed.sql');
  }
}

// Разбор JSON-колонок (specs_json и т.п.) без падения на битых данных.
const parseJson = (s, fallback = []) => { try { return JSON.parse(s); } catch { return fallback; } };

module.exports = { db, all, get, run, transaction, applySchema, applySeed, ensureReady, parseJson };
