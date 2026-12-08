// Регистрация, вход, профиль. Пароли хранятся только в виде bcrypt-хеша.
const bcrypt = require('bcryptjs');
const config = require('../config');
const { all, get, run } = require('../db');
const { signToken } = require('../middleware/auth');
const { toUser } = require('./mappers');
const { conflict, unauthorized, notFound, badRequest } = require('../middleware/errors');

const findByEmail = email => get('SELECT * FROM users WHERE email = ?', email);
const findById = id => get('SELECT * FROM users WHERE id = ?', id);
const favIds = userId => all('SELECT product_id FROM favorites WHERE user_id = ? ORDER BY added_at', userId)
  .map(r => r.product_id);

// POST /api/auth/register
async function register(req, res) {
  const { name, email, phone = '', password } = req.valid.body;
  if (findByEmail(email)) throw conflict('Аккаунт с таким email уже есть — войдите');

  // bcrypt сам генерирует соль и встраивает её в строку хеша ($2b$10$<соль><хеш>)
  const hash = await bcrypt.hash(password, config.bcryptRounds);
  const { lastInsertRowid } = run(
    'INSERT INTO users (name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
    name, email, phone, hash);

  const user = findById(Number(lastInsertRowid));
  res.status(201).json({ token: signToken(user), user: toUser(user), fav: [] });
}

// POST /api/auth/login
async function login(req, res) {
  const { email, password } = req.valid.body;
  const user = findByEmail(email);
  // Одинаковый ответ для «нет такого email» и «неверный пароль» —
  // так нельзя перебором выяснить, какие email зарегистрированы.
  const ok = user && await bcrypt.compare(password, user.password_hash);
  if (!ok) throw unauthorized('Неверный email или пароль');
  res.json({ token: signToken(user), user: toUser(user), fav: favIds(user.id) });
}

// GET /api/auth/me
function me(req, res) {
  const user = findById(req.user.id);
  res.json({ user: toUser(user), fav: favIds(user.id) });
}

// PATCH /api/auth/me — изменить имя, email, телефон, адрес
function updateMe(req, res) {
  const cur = findById(req.user.id);
  const next = { ...toUser(cur), ...req.valid.body };
  if (next.email !== cur.email) {
    const other = findByEmail(next.email);
    if (other && other.id !== cur.id) throw conflict('Этот email уже занят');
  }
  run('UPDATE users SET name = ?, email = ?, phone = ?, city = ?, address = ? WHERE id = ?',
    next.name, next.email, next.phone, next.city, next.address, cur.id);
  res.json({ user: toUser(findById(cur.id)) });
}

// PATCH /api/auth/password — смена пароля с проверкой текущего
async function changePassword(req, res) {
  const { oldPassword, password } = req.valid.body;
  const user = findById(req.user.id);
  if (!await bcrypt.compare(oldPassword, user.password_hash)) {
    throw badRequest('Текущий пароль указан неверно');
  }
  run('UPDATE users SET password_hash = ? WHERE id = ?', await bcrypt.hash(password, config.bcryptRounds), user.id);
  res.json({ ok: true });
}

// DELETE /api/auth/me — удалить аккаунт. Корзина, избранное и заказы
// удаляются каскадно (ON DELETE CASCADE в schema.sql).
function deleteMe(req, res) {
  const { changes } = run('DELETE FROM users WHERE id = ?', req.user.id);
  if (!changes) throw notFound('Аккаунт не найден');
  res.status(204).end();
}

module.exports = { register, login, me, updateMe, changePassword, deleteMe };
