// npm run seed — залить каталог (категории, детали, составные части, товары) из db/seed.sql.
// Повторный запуск безопасен: используется UPSERT, пользовательские данные не удаляются.
const { applySchema, applySeed, get, db } = require('../server/db');

applySchema();   // на случай, если migrate забыли запустить
applySeed();

const count = t => get(`SELECT COUNT(*) AS n FROM ${t}`).n;
console.log('[seed] Загружено:',
  ['categories', 'parts', 'subparts', 'products', 'product_compat']
    .map(t => `${t}=${count(t)}`).join(', '));
db.close();
