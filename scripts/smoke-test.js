// Быстрая проверка API «от и до». Сервер должен быть запущен (npm run dev).
//   npm run smoke                                   — проверить localhost:3000
//   BASE=https://xxx.trycloudflare.com npm run smoke — проверить через туннель
// Создаёт двух тестовых пользователей со случайными email и проверяет коды ответов.
const BASE = (process.env.BASE || 'http://localhost:3000').replace(/\/$/, '') + '/api';

let passed = 0;
let failed = 0;

async function call(method, url, { body, token, raw } = {}) {
  const res = await fetch(BASE + url, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { status: res.status, data };
}

function check(title, cond, extra = '') {
  if (cond) { passed += 1; console.log(`  ✓ ${title}`); }
  else { failed += 1; console.log(`  ✗ ${title} ${extra}`); }
}

(async () => {
  console.log(`Проверяем ${BASE}\n`);
  const stamp = Date.now();

  console.log('Служебное и каталог');
  let r = await call('GET', '/health');
  check('GET /health → 200', r.status === 200 && r.data.status === 'ok');
  r = await call('GET', '/products');
  check('GET /products → 200, есть товары', r.status === 200 && r.data.count > 0);
  const firstId = r.data.items?.[0]?.id;
  r = await call('GET', '/products?cat=wheel&sort=asc');
  check('фильтр cat=wheel и сортировка по цене', r.data.items.every(p => p.part === 'wheel')
    && r.data.items.every((p, i, a) => i === 0 || a[i - 1].price <= p.price));
  r = await call('GET', '/products?q=' + encodeURIComponent('КОЛОДКИ'));
  check('поиск без учёта регистра (кириллица)', r.status === 200 && r.data.count > 0);
  r = await call('GET', '/products?comp=3.5&max=20000');
  check('фильтр comp + max', r.status === 200 && r.data.items.every(p => p.price <= 20000 && (p.comp === 'all' || p.comp.includes('3.5'))));
  r = await call('GET', '/products?min=abc');
  check('GET /products?min=abc → 400', r.status === 400);
  r = await call('GET', '/products/net-takogo');
  check('GET /products/:id несуществующий → 404', r.status === 404);
  r = await call('GET', '/categories');
  check('GET /categories → группы с деталями', r.status === 200 && r.data[0].parts.length > 0);
  r = await call('GET', '/parts/engine');
  check('GET /parts/engine → деталь с составными частями', r.status === 200 && r.data.subs.length > 0);
  r = await call('GET', '/unknown');
  check('неизвестный маршрут → 404', r.status === 404);

  console.log('\nАутентификация');
  const email = `test${stamp}@kolikhub.kz`;
  r = await call('POST', '/auth/register', { body: { name: 'Тест', email, password: '123' } });
  check('короткий пароль → 400', r.status === 400);
  r = await call('POST', '/auth/register', { body: { name: 'Тест Тестов', email, password: 'secret123' } });
  check('POST /auth/register → 201 + token', r.status === 201 && Boolean(r.data.token));
  const token = r.data.token;
  r = await call('POST', '/auth/register', { body: { name: 'Дубль', email: email.toUpperCase(), password: 'secret123' } });
  check('повторный email → 409', r.status === 409);
  r = await call('POST', '/auth/login', { body: { email, password: 'wrong-pass' } });
  check('неверный пароль → 401', r.status === 401);
  r = await call('POST', '/auth/login', { body: { email, password: 'secret123' } });
  check('POST /auth/login → 200', r.status === 200 && Boolean(r.data.token));
  r = await call('GET', '/auth/me');
  check('GET /auth/me без токена → 401', r.status === 401);
  r = await call('GET', '/auth/me', { token: 'abc.def.ghi' });
  check('GET /auth/me с поддельным токеном → 401', r.status === 401);
  r = await call('GET', '/auth/me', { token });
  check('GET /auth/me → 200', r.status === 200 && r.data.user.email === email);
  r = await call('POST', '/auth/login', { raw: '{bad json', body: undefined });
  check('битый JSON → 400', r.status === 400);

  console.log('\nКорзина и избранное');
  r = await call('POST', '/cart', { token, body: { productId: firstId, qty: 2 } });
  check('POST /cart → 201', r.status === 201 && r.data.count === 2);
  r = await call('POST', '/cart', { token, body: { productId: firstId, qty: 1 } });
  check('повторное добавление суммирует количество', r.data.count === 3);
  r = await call('POST', '/cart', { token, body: { productId: 'oilfilter' } });
  r = await call('PATCH', `/cart/${firstId}`, { token, body: { qty: 0 } });
  check('PATCH qty=0 → 400', r.status === 400);
  r = await call('PATCH', `/cart/${firstId}`, { token, body: { qty: 5 } });
  check('PATCH /cart/:id → 200', r.status === 200 && r.data.items.find(i => i.id === firstId).q === 5);
  r = await call('DELETE', '/cart/oilfilter', { token });
  check('DELETE /cart/:id → 200', r.status === 200 && r.data.items.length === 1);
  r = await call('DELETE', '/cart/oilfilter', { token });
  check('повторное удаление → 404', r.status === 404);
  r = await call('POST', '/favorites', { token, body: { productId: firstId } });
  check('POST /favorites → 201', r.status === 201);
  r = await call('POST', '/favorites', { token, body: { productId: firstId } });
  check('повторно в избранное → 200 (без дубля)', r.status === 200);
  r = await call('GET', '/favorites', { token });
  check('GET /favorites → 1 товар', r.status === 200 && r.data.ids.length === 1);

  console.log('\nЗаказы');
  const contact = { name: 'Тест Тестов', phone: '+7 701 123 45 67', email, city: 'Алматы', addr: 'ул. Абая, 1' };
  r = await call('POST', '/orders', { token, body: { ...contact, deliv: 'courier', phone: '123' } });
  check('короткий телефон → 400', r.status === 400);
  r = await call('POST', '/orders', { token, body: { ...contact, deliv: 'courier' } });
  check('POST /orders → 201', r.status === 201 && r.data.total === r.data.sum + 2000);
  const no = r.data.no;
  r = await call('GET', '/cart', { token });
  check('после заказа корзина пуста (транзакция)', r.data.items.length === 0);
  r = await call('POST', '/orders', { token, body: { ...contact, deliv: 'pickup' } });
  check('заказ из пустой корзины → 400', r.status === 400);
  r = await call('GET', '/orders', { token });
  check('GET /orders → 1 заказ', r.status === 200 && r.data.length === 1);
  r = await call('GET', `/orders/${no}`, { token });
  check('GET /orders/:no → 200', r.status === 200 && r.data.items.length === 1);

  const other = await call('POST', '/auth/register', { body: { name: 'Другой', email: `other${stamp}@kolikhub.kz`, password: 'secret123' } });
  r = await call('GET', `/orders/${no}`, { token: other.data.token });
  check('чужой заказ → 403', r.status === 403);
  r = await call('GET', '/orders/KH000000000', { token });
  check('несуществующий заказ → 404', r.status === 404);
  r = await call('PATCH', `/orders/${no}/cancel`, { token });
  check('PATCH /orders/:no/cancel → 200', r.status === 200 && r.data.status === 'cancelled');
  r = await call('PATCH', `/orders/${no}/cancel`, { token });
  check('повторная отмена → 409', r.status === 409);

  console.log('\nУборка');
  r = await call('DELETE', '/auth/me', { token });
  check('DELETE /auth/me → 204', r.status === 204);
  await call('DELETE', '/auth/me', { token: other.data.token });
  r = await call('GET', '/auth/me', { token });
  check('токен удалённого пользователя → 401', r.status === 401);

  console.log(`\nИтого: ${passed} пройдено, ${failed} с ошибкой`);
  process.exit(failed ? 1 : 0);
})().catch(e => {
  console.error('Сервер недоступен или упал:', e.message);
  process.exit(1);
});
