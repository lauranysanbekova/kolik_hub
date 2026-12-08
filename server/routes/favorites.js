const { Router } = require('express');
const c = require('../controllers/favoritesController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const r = Router();
r.use(requireAuth);

r.get('/', c.list);
r.post('/', validate({ body: { productId: { type: 'string', required: true, max: 40 } } }), c.add);
r.delete('/:productId', c.remove);

module.exports = r;
