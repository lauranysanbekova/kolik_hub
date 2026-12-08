// Каталог: товары, категории, детали автомобиля. Все маршруты публичные (без JWT).
const { all, get } = require('../db');
const { PRODUCT_SELECT, toProduct, toPart } = require('./mappers');
const { notFound, badRequest } = require('../middleware/errors');

const SORTS = {
  pop: 'p.popularity DESC, p.name',
  asc: 'p.price ASC, p.name',
  desc: 'p.price DESC, p.name',
  name: 'p.name',
};

// GET /api/products?cat=&sub=&min=&max=&comp=&q=&sort=
// WHERE собирается из кусочков; значения идут отдельным массивом параметров (никакой конкатенации!)
function listProducts(req, res) {
  const { cat, sub, min, max, comp, q, sort = 'pop' } = req.valid.query;
  if (min !== undefined && max !== undefined && min > max) {
    throw badRequest('Минимальная цена больше максимальной');
  }

  const where = ['p.is_active = 1'];
  const params = [];
  if (cat) { where.push('s.part_id = ?'); params.push(cat); }
  if (sub) { where.push('s.code = ?'); params.push(sub); }
  if (min !== undefined) { where.push('p.price >= ?'); params.push(min); }
  if (max !== undefined) { where.push('p.price <= ?'); params.push(max); }
  if (comp) {
    // Подзапрос EXISTS: товар подходит, если в product_compat есть строка с нужным двигателем
    where.push('EXISTS (SELECT 1 FROM product_compat c WHERE c.product_id = p.id AND c.engine = ?)');
    params.push(comp);
  }
  if (q) {
    // lower_ru — наша функция (см. db.js), корректно работает с кириллицей
    where.push(`lower_ru(p.name || ' ' || p.brand || ' ' || p.description || ' ' || pt.name || ' ' || s.name) LIKE ?`);
    params.push(`%${q.toLowerCase()}%`);
  }

  const rows = all(`${PRODUCT_SELECT} WHERE ${where.join(' AND ')} ORDER BY ${SORTS[sort]}`, ...params);
  res.json({ count: rows.length, items: rows.map(toProduct) });
}

// GET /api/products/:id
function getProduct(req, res) {
  const row = get(`${PRODUCT_SELECT} WHERE p.id = ? AND p.is_active = 1`, req.params.id);
  if (!row) throw notFound('Товар не найден');
  res.json(toProduct(row));
}

// GET /api/categories — группы → детали → количество товаров (пример JOIN + GROUP BY)
function listCategories(req, res) {
  const rows = all(`
    SELECT c.id AS cat_id, c.name AS cat_name, pt.id AS part_id, pt.name AS part_name,
           COUNT(p.id) AS products
      FROM categories c
      JOIN parts pt      ON pt.category_id = c.id
      JOIN subparts s    ON s.part_id = pt.id
      LEFT JOIN products p ON p.subpart_id = s.id AND p.is_active = 1
     GROUP BY c.id, pt.id
     ORDER BY c.sort_order, pt.sort_order`);

  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.cat_id)) map.set(r.cat_id, { id: r.cat_id, name: r.cat_name, products: 0, parts: [] });
    const cat = map.get(r.cat_id);
    cat.parts.push({ id: r.part_id, name: r.part_name, products: r.products });
    cat.products += r.products;
  }
  res.json([...map.values()]);
}

// Все составные части одним запросом, затем раскладываем по деталям (без N+1 запросов)
function partsWithSubs(whereSql = '', ...params) {
  const parts = all(`SELECT * FROM parts ${whereSql} ORDER BY sort_order`, ...params);
  if (!parts.length) return [];
  const subs = all(`SELECT * FROM subparts WHERE part_id IN (${parts.map(() => '?').join(',')}) ORDER BY part_id, sort_order`,
    ...parts.map(p => p.id));
  return parts.map(p => toPart(p, subs.filter(s => s.part_id === p.id)));
}

// GET /api/parts — полный список деталей для энциклопедии (хотспоты на машине)
function listParts(req, res) {
  res.json(partsWithSubs());
}

// GET /api/parts/:id — деталь + её составные части + количество товаров
function getPart(req, res) {
  const [part] = partsWithSubs('WHERE id = ?', req.params.id);
  if (!part) throw notFound('Деталь не найдена');
  const { n } = get(`SELECT COUNT(*) AS n FROM products p JOIN subparts s ON s.id = p.subpart_id
                      WHERE s.part_id = ? AND p.is_active = 1`, part.id);
  res.json({ ...part, productCount: n });
}

module.exports = { listProducts, getProduct, listCategories, listParts, getPart };
