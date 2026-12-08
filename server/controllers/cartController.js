// Корзина авторизованного пользователя. После каждого изменения
// возвращаем всю корзину целиком — клиенту не нужно ничего пересчитывать.
const { all, get, run } = require('../db');
const { notFound } = require('../middleware/errors');

function readCart(userId) {
  const rows = all(`
    SELECT ci.product_id, ci.qty, p.name, p.price, p.brand, p.icon
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
     WHERE ci.user_id = ?
     ORDER BY ci.added_at, ci.id`, userId);
  const items = rows.map(r => ({
    id: r.product_id, q: r.qty, name: r.name, brand: r.brand, icon: r.icon,
    price: r.price, lineTotal: r.price * r.qty,
  }));
  return {
    items,
    count: items.reduce((a, i) => a + i.q, 0),
    sum: items.reduce((a, i) => a + i.lineTotal, 0),
  };
}

const productExists = id => get('SELECT 1 AS ok FROM products WHERE id = ? AND is_active = 1', id);

// GET /api/cart
function getCart(req, res) {
  res.json(readCart(req.user.id));
}

// POST /api/cart  { productId, qty? } — если товар уже в корзине, количество суммируется (UPSERT)
function addItem(req, res) {
  const { productId, qty = 1 } = req.valid.body;
  if (!productExists(productId)) throw notFound('Товар не найден');
  run(`INSERT INTO cart_items (user_id, product_id, qty) VALUES (?, ?, ?)
       ON CONFLICT(user_id, product_id) DO UPDATE SET qty = MIN(99, cart_items.qty + excluded.qty)`,
    req.user.id, productId, qty);
  res.status(201).json(readCart(req.user.id));
}

// PATCH /api/cart/:id  { qty } — :id это артикул товара (productId)
function setQty(req, res) {
  const { changes } = run('UPDATE cart_items SET qty = ? WHERE user_id = ? AND product_id = ?',
    req.valid.body.qty, req.user.id, req.params.id);
  if (!changes) throw notFound('Этого товара нет в корзине');
  res.json(readCart(req.user.id));
}

// DELETE /api/cart/:id
function removeItem(req, res) {
  const { changes } = run('DELETE FROM cart_items WHERE user_id = ? AND product_id = ?', req.user.id, req.params.id);
  if (!changes) throw notFound('Этого товара нет в корзине');
  res.json(readCart(req.user.id));
}

// DELETE /api/cart — очистить корзину
function clearCart(req, res) {
  run('DELETE FROM cart_items WHERE user_id = ?', req.user.id);
  res.json(readCart(req.user.id));
}

module.exports = { getCart, addItem, setQty, removeItem, clearCart, readCart };
