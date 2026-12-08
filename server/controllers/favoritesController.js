// Избранное: связь «пользователь ↔ товар» без дублей (составной PRIMARY KEY).
const { all, get, run } = require('../db');
const { PRODUCT_SELECT, toProduct } = require('./mappers');
const { notFound } = require('../middleware/errors');

// GET /api/favorites — артикулы + полные карточки товаров
function list(req, res) {
  const rows = all(`${PRODUCT_SELECT}
      JOIN favorites f ON f.product_id = p.id
     WHERE f.user_id = ?
     ORDER BY f.added_at`, req.user.id);
  res.json({ ids: rows.map(r => r.id), items: rows.map(toProduct) });
}

// POST /api/favorites { productId } — 201, если добавили; 200, если уже было (идемпотентно)
function add(req, res) {
  const { productId } = req.valid.body;
  if (!get('SELECT 1 AS ok FROM products WHERE id = ?', productId)) throw notFound('Товар не найден');
  const { changes } = run('INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)', req.user.id, productId);
  res.status(changes ? 201 : 200).json({ productId, added: Boolean(changes) });
}

// DELETE /api/favorites/:productId
function remove(req, res) {
  const { changes } = run('DELETE FROM favorites WHERE user_id = ? AND product_id = ?', req.user.id, req.params.productId);
  if (!changes) throw notFound('Товара нет в избранном');
  res.status(204).end();
}

module.exports = { list, add, remove };
