// Заказы. Ключевое место — createOrder: всё оформление идёт в ОДНОЙ транзакции.
const crypto = require('node:crypto');
const { all, get, run, transaction, db } = require('../db');
const { toOrder, STATUSES } = require('./mappers');
const { badRequest, notFound, forbidden, conflict } = require('../middleware/errors');

// Стоимость доставки считает сервер, а не браузер: клиенту доверять нельзя.
const DELIVERY = { pickup: 0, courier: 2000, kz: 4500 };

// Номер вида KH + ГГММДД + 4 цифры, например KH2612081234
function makeOrderNo() {
  const d = new Date();
  const ymd = String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  for (let i = 0; i < 20; i += 1) {
    const no = `KH${ymd}${crypto.randomInt(1000, 10000)}`;
    if (!get('SELECT 1 AS ok FROM orders WHERE order_no = ?', no)) return no;
  }
  throw new Error('Не удалось подобрать свободный номер заказа');
}

const itemsOf = orderId => all('SELECT * FROM order_items WHERE order_id = ? ORDER BY id', orderId);

// Заказ по номеру + проверка владельца: чужой заказ → 403
function findOwnOrder(no, userId) {
  const order = get('SELECT * FROM orders WHERE order_no = ?', no);
  if (!order) throw notFound('Заказ не найден');
  if (order.user_id !== userId) throw forbidden('Это заказ другого пользователя');
  return order;
}

// POST /api/orders — оформить заказ из текущей корзины
function createOrder(req, res) {
  const v = req.valid.body;
  if (v.phone.replace(/\D/g, '').length < 10) throw badRequest('Укажите телефон полностью');
  if (v.deliv !== 'pickup' && !v.addr) throw badRequest('Укажите адрес доставки');

  const userId = req.user.id;
  const order = transaction(() => {
    // 1. Берём корзину с АКТУАЛЬНЫМИ ценами из каталога
    const cart = all(`SELECT ci.product_id, ci.qty, p.name, p.price
                        FROM cart_items ci JOIN products p ON p.id = ci.product_id
                       WHERE ci.user_id = ? AND p.is_active = 1`, userId);
    if (!cart.length) throw badRequest('Корзина пуста — нечего оформлять');

    const itemsSum = cart.reduce((a, r) => a + r.price * r.qty, 0);
    const dcost = DELIVERY[v.deliv];
    const no = makeOrderNo();

    // 2. Шапка заказа
    const { lastInsertRowid } = run(`
      INSERT INTO orders (order_no, user_id, delivery, delivery_cost, items_sum, total,
                          contact_name, contact_phone, contact_email, city, address, comment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      no, userId, v.deliv, dcost, itemsSum, itemsSum + dcost,
      v.name, v.phone, v.email, v.city, v.deliv === 'pickup' ? '' : v.addr, v.comment || '');
    const orderId = Number(lastInsertRowid);

    // 3. Позиции — один prepared statement, много выполнений
    const insertItem = db.prepare(`INSERT INTO order_items (order_id, product_id, product_name, unit_price, qty)
                                   VALUES (?, ?, ?, ?, ?)`);
    for (const r of cart) insertItem.run(orderId, r.product_id, r.name, r.price, r.qty);

    // 4. Очищаем корзину
    run('DELETE FROM cart_items WHERE user_id = ?', userId);

    // 5. Запоминаем контакты в профиле, если там было пусто (как в РК-1)
    run(`UPDATE users SET city = CASE WHEN city = '' THEN ? ELSE city END,
                          address = CASE WHEN address = '' THEN ? ELSE address END,
                          phone = CASE WHEN phone = '' THEN ? ELSE phone END
          WHERE id = ?`, v.city, v.deliv === 'pickup' ? '' : v.addr, v.phone, userId);

    // Если на любом шаге случится ошибка — transaction() сделает ROLLBACK,
    // и в базе не останется «половины заказа».
    return get('SELECT * FROM orders WHERE id = ?', orderId);
  });

  res.status(201).location(`/api/orders/${order.order_no}`).json(toOrder(order, itemsOf(order.id)));
}

// GET /api/orders — история заказов, новые сверху
function listOrders(req, res) {
  const orders = all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC', req.user.id);
  // Все позиции одним запросом вместо запроса на каждый заказ (проблема N+1)
  const items = orders.length
    ? all(`SELECT * FROM order_items WHERE order_id IN (${orders.map(() => '?').join(',')}) ORDER BY id`, ...orders.map(o => o.id))
    : [];
  res.json(orders.map(o => toOrder(o, items.filter(i => i.order_id === o.id))));
}

// GET /api/orders/:no
function getOrder(req, res) {
  const order = findOwnOrder(req.params.no, req.user.id);
  res.json(toOrder(order, itemsOf(order.id)));
}

// PATCH /api/orders/:no/cancel — отменить можно только пока заказ не отправлен
function cancelOrder(req, res) {
  const order = findOwnOrder(req.params.no, req.user.id);
  if (!['new', 'processing'].includes(order.status)) {
    throw conflict(`Заказ в статусе «${order.status}» отменить нельзя`);
  }
  run(`UPDATE orders SET status = 'cancelled' WHERE id = ?`, order.id);
  res.json(toOrder({ ...order, status: 'cancelled' }, itemsOf(order.id)));
}

// PATCH /api/orders/:no/advance — ДЕМО: перевести заказ в следующий статус.
// Нужен только для показа шкалы статусов на защите (вместо панели администратора).
function advanceOrder(req, res) {
  const order = findOwnOrder(req.params.no, req.user.id);
  const i = STATUSES.indexOf(order.status);
  if (order.status === 'cancelled' || i >= 3) throw conflict('Заказ уже в финальном статусе');
  const next = STATUSES[i + 1];
  run('UPDATE orders SET status = ? WHERE id = ?', next, order.id);
  res.json(toOrder({ ...order, status: next }, itemsOf(order.id)));
}

module.exports = { createOrder, listOrders, getOrder, cancelOrder, advanceOrder, DELIVERY };
