// Преобразование строк БД (snake_case) в объекты API (camelCase).
// Формат товара и детали совпадает со структурами РК-1 (shop-data.js / wiki-data.js),
// поэтому функции отрисовки на фронтенде менять не пришлось.
const { parseJson } = require('../db');

const ALL_ENGINES = 3;

// Базовый SELECT товара — переиспользуется в каталоге, корзине и избранном.
// Совместимость собираем подзапросом с group_concat: '2.0,2.5,3.5'.
const PRODUCT_SELECT = `
  SELECT p.id, p.name, p.brand, p.price, p.popularity, p.icon, p.description, p.specs_json,
         s.code AS sub_code, s.part_id, pt.category_id,
         (SELECT group_concat(c.engine, ',') FROM product_compat c WHERE c.product_id = p.id) AS engines
    FROM products p
    JOIN subparts s ON s.id = p.subpart_id
    JOIN parts pt   ON pt.id = s.part_id`;

function toProduct(r) {
  const engines = r.engines ? r.engines.split(',').sort() : [];
  return {
    id: r.id,
    part: r.part_id,
    sub: r.sub_code,
    category: r.category_id,
    name: r.name,
    brand: r.brand,
    price: r.price,
    pop: r.popularity,
    icon: r.icon,
    comp: engines.length === ALL_ENGINES ? 'all' : engines,
    desc: r.description,
    specs: parseJson(r.specs_json),
  };
}

const toSubpart = r => ({
  id: r.code,
  name: r.name,
  icon: r.icon,
  short: r.short_text,
  long: r.long_text,
  facts: parseJson(r.facts_json),
});

const toPart = (r, subs = []) => ({
  id: r.id,
  category: r.category_id,
  name: r.name,
  x: r.x, y: r.y, lx: r.lx, ly: r.ly,
  crop: r.crop,
  photo: r.photo,
  specs: parseJson(r.specs_json),
  desc: r.description,
  funcs: parseJson(r.funcs_json),
  subs: subs.map(toSubpart),
});

const toUser = r => ({
  id: r.id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  city: r.city,
  address: r.address,
  createdAt: r.created_at,
});

// Статусы: в БД — слова (читаемо в SQL), во фронтенде РК-1 — индекс шкалы прогресса.
const STATUSES = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];

const toOrder = (r, items) => ({
  no: r.order_no,
  date: Date.parse(r.created_at),
  status: r.status,
  st: STATUSES.indexOf(r.status),
  items: items.map(i => ({ id: i.product_id, name: i.product_name, price: i.unit_price, q: i.qty })),
  sum: r.items_sum,
  dcost: r.delivery_cost,
  total: r.total,
  deliv: r.delivery,
  name: r.contact_name,
  phone: r.contact_phone,
  email: r.contact_email,
  city: r.city,
  addr: r.address,
  comment: r.comment,
});

module.exports = { PRODUCT_SELECT, toProduct, toPart, toSubpart, toUser, toOrder, STATUSES };
