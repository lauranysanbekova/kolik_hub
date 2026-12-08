// KölikHub · клиент REST API (РК-2).
// Тонкая обёртка над fetch: базовый адрес, JWT в заголовке, таймаут, единый формат ошибок.
// Если сервер недоступен, app.js переключается в демо-режим на localStorage (как в РК-1).
window.KolikAPI = (() => {
  // Сайт открыт с нашего же Express-сервера (или через туннель) → адрес относительный.
  // Открыт как файл (file://) → стучимся на локальный сервер. Можно переопределить
  // до подключения скрипта: <script>window.KOLIK_API_BASE='https://...'</script>
  const ORIGIN = window.KOLIK_API_BASE ?? (location.protocol.startsWith('http') ? '' : 'http://localhost:3000');
  const BASE = ORIGIN.replace(/\/$/, '') + '/api';
  const TOKEN_KEY = 'kolikhub-token';

  let token = null;
  try { token = localStorage.getItem(TOKEN_KEY); } catch (e) { /* приватный режим браузера */ }

  class ApiError extends Error {
    constructor(status, data) {
      super((data && data.message) || (status ? `Ошибка ${status}` : 'Сервер недоступен'));
      this.status = status;   // 0 — сеть/таймаут, иначе HTTP-код
      this.code = data && data.error;
    }
  }

  const api = {
    ApiError,
    onUnauthorized: null, // app.js подставит реакцию на «протухший» токен
    hasToken: () => Boolean(token),
    setToken(t) {
      token = t || null;
      try { t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ }
    },
  };

  async function request(method, url, body, timeout = 8000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    let res;
    try {
      res = await fetch(BASE + url, {
        method,
        signal: ctrl.signal,
        headers: {
          ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
          ...(token ? { Authorization: 'Bearer ' + token } : {}),
        },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      throw new ApiError(0, null); // сервер выключен, нет сети или вышел таймаут
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 204) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      if (res.status === 401 && token) {
        api.setToken(null);
        if (api.onUnauthorized) api.onUnauthorized();
      }
      throw new ApiError(res.status, data);
    }
    return data;
  }

  // Собираем строку запроса, пропуская пустые фильтры
  const qs = obj => {
    const p = new URLSearchParams();
    Object.entries(obj).forEach(([k, v]) => { if (v !== '' && v != null) p.set(k, v); });
    const s = p.toString();
    return s ? '?' + s : '';
  };

  // Проверка связи: короткий таймаут, чтобы страница не «висела» при выключенном сервере
  api.ping = () => request('GET', '/health', undefined, 2500).then(d => d.status === 'ok').catch(() => false);

  api.auth = {
    register: d => request('POST', '/auth/register', d),
    login: (email, password) => request('POST', '/auth/login', { email, password }),
    me: () => request('GET', '/auth/me'),
    update: d => request('PATCH', '/auth/me', d),
    password: (oldPassword, password) => request('PATCH', '/auth/password', { oldPassword, password }),
    remove: () => request('DELETE', '/auth/me'),
  };

  api.catalog = {
    products: (f = {}) => request('GET', '/products' + qs({ cat: f.cat, min: f.min, max: f.max, comp: f.comp, q: (f.q || '').trim(), sort: f.sort })),
    product: id => request('GET', '/products/' + encodeURIComponent(id)),
    categories: () => request('GET', '/categories'),
    parts: () => request('GET', '/parts'),
  };

  api.cart = {
    get: () => request('GET', '/cart'),
    add: (productId, qty = 1) => request('POST', '/cart', { productId, qty }),
    set: (productId, qty) => request('PATCH', '/cart/' + encodeURIComponent(productId), { qty }),
    remove: productId => request('DELETE', '/cart/' + encodeURIComponent(productId)),
    clear: () => request('DELETE', '/cart'),
  };

  api.fav = {
    list: () => request('GET', '/favorites'),
    add: productId => request('POST', '/favorites', { productId }),
    remove: productId => request('DELETE', '/favorites/' + encodeURIComponent(productId)),
  };

  api.orders = {
    create: d => request('POST', '/orders', d),
    list: () => request('GET', '/orders'),
    get: no => request('GET', '/orders/' + encodeURIComponent(no)),
    cancel: no => request('PATCH', '/orders/' + encodeURIComponent(no) + '/cancel'),
    advance: no => request('PATCH', '/orders/' + encodeURIComponent(no) + '/advance'),
  };

  return api;
})();
