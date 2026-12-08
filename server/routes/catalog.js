const { Router } = require('express');
const c = require('../controllers/catalogController');
const { validate } = require('../middleware/validate');

const r = Router();
const id = { type: 'string', required: true, max: 40 };

r.get('/products', validate({ query: {
  cat: { type: 'string', max: 40 },
  sub: { type: 'string', max: 40 },
  min: { type: 'int', min: 0 },
  max: { type: 'int', min: 0 },
  comp: { type: 'enum', values: ['2.0', '2.5', '3.5'] },
  q: { type: 'string', max: 100 },
  sort: { type: 'enum', values: ['pop', 'asc', 'desc', 'name'] },
} }), c.listProducts);

r.get('/products/:id', validate({ params: { id } }), c.getProduct);
r.get('/categories', c.listCategories);
r.get('/parts', c.listParts);
r.get('/parts/:id', validate({ params: { id } }), c.getPart);

module.exports = r;
