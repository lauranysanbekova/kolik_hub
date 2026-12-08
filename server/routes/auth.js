const { Router } = require('express');
const c = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const r = Router();

// bcrypt учитывает только первые 72 байта пароля — длиннее не принимаем
const password = { type: 'string', required: true, min: 6, max: 72, trim: false };

r.post('/register', validate({ body: {
  name: { type: 'string', required: true, max: 80 },
  email: { type: 'email', required: true, max: 120 },
  phone: { type: 'string', max: 30 },
  password,
} }), c.register);

r.post('/login', validate({ body: {
  email: { type: 'email', required: true },
  password: { type: 'string', required: true, trim: false, max: 72 },
} }), c.login);

r.get('/me', requireAuth, c.me);

r.patch('/me', requireAuth, validate({ body: {
  name: { type: 'string', min: 1, max: 80 },
  email: { type: 'email', max: 120 },
  phone: { type: 'string', max: 30 },
  city: { type: 'string', max: 80 },
  address: { type: 'string', max: 200 },
} }), c.updateMe);

r.patch('/password', requireAuth, validate({ body: {
  oldPassword: { type: 'string', required: true, trim: false, max: 72 },
  password,
} }), c.changePassword);

r.delete('/me', requireAuth, c.deleteMe);

module.exports = r;
