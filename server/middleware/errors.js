// Единый формат ошибок API: { error: 'КОД', message: 'Текст для человека', details? }
// Контроллеры просто бросают HttpError — ответ формирует errorHandler в одном месте.

class HttpError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

// Готовые «конструкторы» для частых случаев — чтобы в контроллерах было коротко.
const badRequest = (msg, details) => new HttpError(400, 'BAD_REQUEST', msg, details);
const unauthorized = (msg = 'Требуется вход в аккаунт') => new HttpError(401, 'UNAUTHORIZED', msg);
const forbidden = (msg = 'Недостаточно прав') => new HttpError(403, 'FORBIDDEN', msg);
const notFound = (msg = 'Не найдено') => new HttpError(404, 'NOT_FOUND', msg);
const conflict = (msg) => new HttpError(409, 'CONFLICT', msg);

// 404 для неизвестных адресов внутри /api
function apiNotFound(req, res, next) {
  next(new HttpError(404, 'ROUTE_NOT_FOUND', `Маршрут ${req.method} ${req.originalUrl} не существует`));
}

// Централизованный обработчик. Express узнаёт его по четырём аргументам.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // Битый JSON в теле запроса (ошибка express.json)
  if (err.type === 'entity.parse.failed') {
    err = badRequest('Тело запроса не является корректным JSON');
  }
  // Нарушение ограничений SQLite превращаем в понятные коды
  if (err.code === 'ERR_SQLITE_ERROR' && typeof err.message === 'string') {
    if (err.message.includes('UNIQUE')) err = conflict('Такая запись уже существует');
    else if (err.message.includes('CHECK') || err.message.includes('FOREIGN KEY')) {
      err = badRequest('Данные не прошли проверку базы данных');
    }
  }

  const status = err.status || 500;
  if (status >= 500) console.error('[error]', req.method, req.originalUrl, err);

  res.status(status).json({
    error: err.code && status < 500 ? err.code : 'INTERNAL_ERROR',
    // Текст внутренней ошибки наружу не отдаём — только общее сообщение
    message: status < 500 ? err.message : 'Внутренняя ошибка сервера',
    ...(err.details ? { details: err.details } : {}),
  });
}

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict, apiNotFound, errorHandler };
