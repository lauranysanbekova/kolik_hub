# KölikHub · диаграммы (Mermaid)

Исходники схем из отчёта. GitHub и VS Code (с расширением Markdown Preview Mermaid) рисуют их сами;
картинку можно получить на https://mermaid.live.

## Компонентная схема (Client → REST API → DB)

```mermaid
flowchart TB
  subgraph Browser["Браузер (client/)"]
    UI["Интерфейс РК-1<br/>index.html · app.js · shop.css"] --> API["api.js<br/>fetch · JWT"]
    LS[("localStorage<br/>токен · офлайн-демо")]
    API -.-> LS
  end
  API -- "HTTPS · JSON · Bearer" --> T["Cloudflare Quick Tunnel<br/>(на защите)"]
  T --> MW
  subgraph Server["Node.js · Express 5 (server/)"]
    MW["middleware<br/>лог · cors · express.json"] --> R["routes/<br/>validate · requireAuth"] --> C["controllers/<br/>логика · SQL"]
    ST["express.static(client/)"]
    EH["errorHandler"]
  end
  C --> DBJS["db.js (node:sqlite)"] --> DB[("db/kolikhub.db<br/>SQLite · 10 таблиц")]
```

## ER-диаграмма

```mermaid
erDiagram
  categories ||--o{ parts : "category_id"
  parts ||--o{ subparts : "part_id"
  subparts ||--o{ products : "subpart_id"
  products ||--o{ product_compat : "product_id"
  users ||--o{ cart_items : "user_id"
  products ||--o{ cart_items : "product_id"
  users ||--o{ favorites : "user_id"
  products ||--o{ favorites : "product_id"
  users ||--o{ orders : "user_id"
  orders ||--o{ order_items : "order_id"
  products |o--o{ order_items : "product_id (SET NULL)"

  categories { TEXT id PK
    TEXT name UK
    INTEGER sort_order }
  parts { TEXT id PK
    TEXT category_id FK
    TEXT name
    TEXT specs_json }
  subparts { INTEGER id PK
    TEXT part_id FK
    TEXT code }
  products { TEXT id PK
    INTEGER subpart_id FK
    TEXT name
    INTEGER price "CHECK > 0" }
  product_compat { TEXT product_id PK,FK
    TEXT engine PK "2.0 | 2.5 | 3.5" }
  users { INTEGER id PK
    TEXT email UK
    TEXT password_hash }
  cart_items { INTEGER id PK
    INTEGER user_id FK
    TEXT product_id FK
    INTEGER qty "1..99" }
  favorites { INTEGER user_id PK,FK
    TEXT product_id PK,FK }
  orders { INTEGER id PK
    TEXT order_no UK
    INTEGER user_id FK
    TEXT status
    INTEGER total }
  order_items { INTEGER id PK
    INTEGER order_id FK
    TEXT product_id FK
    TEXT product_name
    INTEGER unit_price }
```

## Последовательность: вход

```mermaid
sequenceDiagram
  actor U as Пользователь
  participant A as app.js
  participant J as api.js
  participant S as Express
  participant D as SQLite
  U->>A: форма входа
  A->>J: auth.login(email, pass)
  J->>S: POST /api/auth/login
  S->>S: validate(body)
  S->>D: SELECT * FROM users WHERE email = ?
  D-->>S: password_hash
  S->>S: bcrypt.compare → jwt.sign
  alt пароль верный
    S-->>J: 200 {token, user, fav}
    J->>J: токен → localStorage
    J->>S: GET /auth/me, /cart, /orders
    S-->>J: 200 данные сессии
    A-->>U: личный кабинет
  else неверный
    S-->>J: 401 «Неверный email или пароль»
    A-->>U: ошибка под формой
  end
```

## Последовательность: оформление заказа

```mermaid
sequenceDiagram
  actor U as Пользователь
  participant F as app.js + api.js
  participant S as Express
  participant D as SQLite
  U->>F: «Подтвердить заказ»
  F->>F: проверка формы, await queue
  F->>S: POST /api/orders (Bearer)
  S->>S: requireAuth → validate
  rect rgba(47,140,255,0.08)
    S->>D: BEGIN IMMEDIATE
    S->>D: SELECT корзина JOIN products
    S->>D: INSERT orders
    S->>D: INSERT order_items × N
    S->>D: DELETE cart_items
    S->>D: COMMIT (ошибка → ROLLBACK)
  end
  S-->>F: 201 {no, total, items}
  F-->>U: «Заказ № KH… оформлен»
```
