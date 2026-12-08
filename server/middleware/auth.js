// Проверка JWT. Клиент присылает заголовок:  Authorization: Bearer <токен>
const jwt = require('jsonwebtoken');
const config = require('../config');
const { get } = require('../db');
const { unauthorized } = require('./errors');

// Выдача токена: в payload кладём только id пользователя (sub) — без пароля и личных данных,
// потому что payload JWT не шифруется, а лишь кодируется в base64url.
const signToken = user => jwt.sign({ sub: String(user.id) }, config.jwtSecret, { expiresIn: config.jwtExpires });

function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return next(unauthorized());

  let payload;
  try {
    // verify проверяет подпись HMAC-SHA256 и срок действия (exp)
    payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
  } catch (e) {
    return next(unauthorized(e.name === 'TokenExpiredError'
      ? 'Сессия истекла — войдите снова'
      : 'Недействительный токен'));
  }

  // Пользователь мог удалить аккаунт, а токен ещё «живой» — проверяем по БД.
  const user = get('SELECT id, email FROM users WHERE id = ?', Number(payload.sub));
  if (!user) return next(unauthorized('Аккаунт не найден'));

  req.user = { id: user.id, email: user.email };
  next();
}

module.exports = { requireAuth, signToken };
