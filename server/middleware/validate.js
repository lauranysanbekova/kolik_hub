// Минимальный валидатор без сторонних библиотек.
// Описываем правила для body / query / params, middleware проверяет и
// кладёт очищенные значения в req.valid.body (req.valid.query …).
//
//   validate({ body: { email: { type: 'email', required: true } } })
//
// Поддерживаемые правила: type ('string'|'email'|'int'|'enum'), required,
// min/max (длина строки или значение числа), values (для enum), trim (по умолчанию true).
const { badRequest } = require('./errors');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function checkField(name, raw, rule) {
  // Поле не передано вовсе → значение по умолчанию (или ошибка, если обязательное)
  if (raw === undefined || raw === null) {
    return rule.required ? { error: 'обязательное поле' } : { value: rule.default };
  }
  // Пустая строка: для обычных строк это осознанное «очистить поле»
  if (raw === '') {
    if (rule.required || rule.min > 0) return { error: 'обязательное поле' };
    return { value: (rule.type || 'string') === 'string' ? '' : rule.default };
  }

  switch (rule.type) {
    case 'int': {
      const n = Number(raw);
      if (!Number.isInteger(n)) return { error: 'должно быть целым числом' };
      if (rule.min !== undefined && n < rule.min) return { error: `минимум ${rule.min}` };
      if (rule.max !== undefined && n > rule.max) return { error: `максимум ${rule.max}` };
      return { value: n };
    }
    case 'enum':
      if (!rule.values.includes(String(raw))) return { error: `допустимо: ${rule.values.join(', ')}` };
      return { value: String(raw) };
    case 'email':
    case 'string':
    default: {
      if (typeof raw !== 'string' && typeof raw !== 'number') return { error: 'должно быть строкой' };
      let s = String(raw);
      if (rule.trim !== false) s = s.trim();
      if (rule.type === 'email') {
        s = s.toLowerCase();
        if (!EMAIL_RE.test(s)) return { error: 'некорректный email' };
      }
      if (rule.required && !s) return { error: 'обязательное поле' };
      if (rule.min !== undefined && s.length < rule.min) return { error: `минимум ${rule.min} символов` };
      if (rule.max !== undefined && s.length > rule.max) return { error: `максимум ${rule.max} символов` };
      return { value: s };
    }
  }
}

function validate(schema) {
  return (req, res, next) => {
    const fields = {};
    req.valid = {};
    for (const source of ['params', 'query', 'body']) {
      if (!schema[source]) continue;
      const input = req[source] || {};
      const clean = {};
      for (const [name, rule] of Object.entries(schema[source])) {
        const { value, error } = checkField(name, input[name], rule);
        if (error) fields[name] = error;
        else if (value !== undefined) clean[name] = value;
      }
      req.valid[source] = clean;
    }
    if (Object.keys(fields).length) {
      const first = Object.entries(fields)[0];
      return next(badRequest(`Поле «${first[0]}»: ${first[1]}`, { fields }));
    }
    next();
  };
}

module.exports = { validate };
