const { Router } = require('express');
const c = require('../controllers/cartController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const r = Router();
r.use(requireAuth); // вся корзина — только для вошедших пользователей

const qty = { type: 'int', min: 1, max: 99 };

r.get('/', c.getCart);
r.post('/', validate({ body: { productId: { type: 'string', required: true, max: 40 }, qty } }), c.addItem);
r.patch('/:id', validate({ body: { qty: { ...qty, required: true } } }), c.setQty);
r.delete('/:id', c.removeItem);
r.delete('/', c.clearCart);

module.exports = r;
