# KölikHub — Camry 70: энциклопедия и магазин запчастей

Учебный проект по дисциплине «Full Stack Development», РК-2.
Фронтенд РК-1 (HTML5 + CSS3 + чистый JS) получил сервер на **Node.js + Express 5**, базу **SQLite**
и REST API. Если сервер выключен, сайт работает в офлайн-демо на `localStorage`, как в РК-1.

## Что нужно

- **Node.js 22.13 или новее** (проверка: `node -v`). В этой версии встроен модуль `node:sqlite` —
  отдельная СУБД и компиляция пакетов не нужны.
- Для публикации в интернет — `cloudflared` (см. ниже).

## Запуск

```bash
npm install
cp .env.example .env          # Windows: copy .env.example .env
#   откройте .env и впишите JWT_SECRET (любая длинная случайная строка)
npm run setup                 # = npm run migrate + npm run seed
npm run dev                   # http://localhost:3000
```

Если пропустить `setup`, сервер при первом старте сам создаст таблицы и зальёт каталог.
Без `.env` сервер тоже запустится, но с временным секретом — после перезапуска все придётся войти заново.

Секрет можно сгенерировать так:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Скрипты

| Команда | Что делает |
| --- | --- |
| `npm run dev` | сервер с автоперезапуском при правках (`node --watch`) |
| `npm start` | сервер без автоперезапуска |
| `npm run migrate` | создать недостающие таблицы и индексы из `db/schema.sql` |
| `npm run migrate:fresh` | удалить базу и создать заново (пропадут пользователи и заказы!) |
| `npm run seed` | залить каталог из `db/seed.sql` (повторно — безопасно) |
| `npm run setup` | migrate + seed |
| `npm run build:seed` | пересобрать `db/seed.sql` из `client/js/shop-data.js` и `wiki-data.js` |
| `npm run smoke` | автотест API (сервер должен быть запущен) |

## Структура

```
client/        фронтенд: index.html, css/, js/ (api.js — клиент REST API)
server/        index.js, config.js, db.js, middleware/, routes/, controllers/
db/            schema.sql, seed.sql, migrate.js, seed.js, kolikhub.db (создаётся)
scripts/       build-seed.js, smoke-test.js
docs/          diagrams.md — схемы на Mermaid
```

## REST API (кратко)

| Метод | URL | JWT |
| --- | --- | --- |
| GET | `/api/health` | — |
| POST | `/api/auth/register`, `/api/auth/login` | — |
| GET / PATCH / DELETE | `/api/auth/me` | да |
| PATCH | `/api/auth/password` | да |
| GET | `/api/products?cat=&min=&max=&comp=&q=&sort=` | — |
| GET | `/api/products/:id`, `/api/categories`, `/api/parts`, `/api/parts/:id` | — |
| GET / POST / DELETE | `/api/cart` | да |
| PATCH / DELETE | `/api/cart/:productId` | да |
| GET / POST | `/api/favorites` | да |
| DELETE | `/api/favorites/:productId` | да |
| GET / POST | `/api/orders` | да |
| GET | `/api/orders/:no` | да |
| PATCH | `/api/orders/:no/cancel`, `/api/orders/:no/advance` (демо) | да |

Ошибки всегда приходят в виде `{ "error": "КОД", "message": "текст" }`.

## Публикация через временный туннель (cloudflared)

1. Установить: Windows — `winget install --id Cloudflare.cloudflared`, macOS — `brew install cloudflared`.
2. Терминал 1: `npm run dev`.
3. Терминал 2: `cloudflared tunnel --url http://localhost:3000`.
4. В выводе появится ссылка `https://<слова>.trycloudflare.com` — по ней открывается весь сайт.
5. Проверка: `curl https://<слова>.trycloudflare.com/api/health`
   или `BASE=https://<слова>.trycloudflare.com npm run smoke`
   (PowerShell: `$env:BASE="https://..."; npm run smoke`).

Ссылка работает, пока открыт терминал с `cloudflared`; при новом запуске адрес другой.

## Частые проблемы

| Симптом | Решение |
| --- | --- |
| `No such built-in module: node:sqlite` | обновите Node.js до 22.13+ |
| `EADDRINUSE :3000` | порт занят — закройте старый сервер или поменяйте `PORT` в `.env` |
| В шапке «Офлайн-демо» | сервер не запущен или сайт открыт как файл/через Live Server на другом порту — открывайте `http://localhost:3000` |
| После перезапуска «Сессия истекла» | не задан `JWT_SECRET` в `.env` |
| Хочу посмотреть таблицы | откройте `db/kolikhub.db` в DB Browser for SQLite (бесплатно) |
