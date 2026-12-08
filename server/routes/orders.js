const { Router } = require('express');
const c = require('../controllers/ordersController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const r = Router();
r.use(requireAuth);

r.post('/', validate({ body: {
  deliv: { type: 'enum', required: true, values: Object.keys(c.DELIVERY) },
  name: { type: 'string', required: true, max: 80 },
  phone: { type: 'string', required: true, max: 30 },
  email: { type: 'email', required: true, max: 120 },
  city: { type: 'string', required: true, max: 80 },
  addr: { type: 'string', max: 200 },
  comment: { type: 'string', max: 500 },
} }), c.createOrder);

r.get('/', c.listOrders);
r.get('/:no', c.getOrder);
r.patch('/:no/cancel', c.cancelOrder);
r.patch('/:no/advance', c.advanceOrder); // демо-смена статуса

module.exports = r;
