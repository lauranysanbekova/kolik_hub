// Генератор db/seed.sql из фронтенд-данных РК-1 (client/js/shop-data.js и wiki-data.js).
// Запуск: npm run build:seed. Нужен один раз (или после правок каталога) —
// готовый seed.sql уже лежит в репозитории, и его можно читать глазами.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, 'client/js', f), 'utf8');

// Файлы данных — обычные браузерные скрипты с const-массивами.
// Выполняем их в изолированном контексте и забираем массивы.
const box = {};
vm.createContext(box);
vm.runInContext(read('wiki-data.js') + '\n;this.PARTS = PARTS;', box);
vm.runInContext(read('shop-data.js') + '\n;this.PRODUCTS = PRODUCTS;', box);
const { PARTS, PRODUCTS } = box;

// Группы верхнего уровня — новая сущность РК-2 (в РК-1 их не было).
const CATEGORIES = [
  ['powertrain', 'Двигатель и подкапотное', ['engine']],
  ['optics',     'Оптика и остекление',    ['lights', 'windshield']],
  ['body',       'Кузов',                  ['bumper', 'roof', 'door', 'trunk']],
  ['chassis',    'Колёса и тормоза',       ['wheel']],
  ['fuel',       'Топливная система',      ['fuel']],
];
const ENGINES = ['2.0', '2.5', '3.5'];

// Экранирование строки для SQL: одинарная кавычка удваивается.
const q = v => (v === null || v === undefined) ? 'NULL'
  : typeof v === 'number' ? String(v)
  : `'${String(v).replace(/'/g, "''")}'`;
const json = v => q(JSON.stringify(v));

const out = [];
const line = s => out.push(s);

line('-- =====================================================================');
line('--  KölikHub · начальные данные (сгенерировано scripts/build-seed.js)');
line(`--  Источник: client/js/wiki-data.js (${PARTS.length} деталей) и shop-data.js (${PRODUCTS.length} товаров)`);
line('--  Используется UPSERT, поэтому seed можно запускать повторно:');
line('--  корзины, избранное и заказы пользователей не затрагиваются.');
line('-- =====================================================================');
line('PRAGMA foreign_keys = ON;');
line('BEGIN;');
line('');

line('-- ---------- categories ----------');
CATEGORIES.forEach(([id, name], i) => {
  line(`INSERT INTO categories (id, name, sort_order) VALUES (${q(id)}, ${q(name)}, ${i + 1})`);
  line(`  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;`);
});
line('');

const catOf = partId => {
  const c = CATEGORIES.find(([, , parts]) => parts.includes(partId));
  if (!c) throw new Error(`Деталь ${partId} не отнесена ни к одной категории`);
  return c[0];
};

line('-- ---------- parts ----------');
PARTS.forEach((p, i) => {
  line(`INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)`);
  line(`VALUES (${[p.id, catOf(p.id), p.name, p.desc, p.x, p.y, p.lx, p.ly, p.crop, p.photo || ''].map(q).join(', ')}, ${json(p.specs)}, ${json(p.funcs)}, ${i + 1})`);
  line(`  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,`);
  line(`  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,`);
  line(`  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;`);
});
line('');

// Составным частям выдаём стабильные числовые id (1, 2, 3 …) в порядке файла.
line('-- ---------- subparts ----------');
const subId = new Map();
let n = 0;
PARTS.forEach(p => p.subs.forEach((s, i) => {
  n += 1;
  subId.set(`${p.id}/${s.id}`, n);
  line(`INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)`);
  line(`VALUES (${n}, ${[p.id, s.id, s.name, s.icon, s.short, s.long].map(q).join(', ')}, ${json(s.facts)}, ${i + 1})`);
  line(`  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,`);
  line(`  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;`);
}));
line('');

line('-- ---------- products ----------');
PRODUCTS.forEach(p => {
  const sid = subId.get(`${p.part}/${p.sub}`);
  if (!sid) throw new Error(`Товар ${p.id}: не найдена составная часть ${p.part}/${p.sub}`);
  line(`INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)`);
  line(`VALUES (${q(p.id)}, ${sid}, ${[p.name, p.brand, p.price, p.pop, p.icon, p.desc].map(q).join(', ')}, ${json(p.specs)})`);
  line(`  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,`);
  line(`  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,`);
  line(`  description = excluded.description, specs_json = excluded.specs_json;`);
});
line('');

line('-- ---------- product_compat ----------');
line('-- Таблица полностью пересобирается: на неё не ссылается ни одна пользовательская таблица.');
line('DELETE FROM product_compat;');
PRODUCTS.forEach(p => {
  const list = p.comp === 'all' ? ENGINES : p.comp;
  line(`INSERT INTO product_compat (product_id, engine) VALUES ${list.map(e => `(${q(p.id)}, ${q(e)})`).join(', ')};`);
});
line('');
line('COMMIT;');

fs.writeFileSync(path.join(root, 'db/seed.sql'), out.join('\n') + '\n');
console.log(`seed.sql готов: ${CATEGORIES.length} категорий, ${PARTS.length} деталей, ${n} составных частей, ${PRODUCTS.length} товаров`);
