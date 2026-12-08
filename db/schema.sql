-- =====================================================================
--  KölikHub · схема базы данных (SQLite 3)
--  Стиль: snake_case, одна таблица = одна сущность, связи через FOREIGN KEY.
--  Файл идемпотентен: повторный запуск ничего не ломает (IF NOT EXISTS).
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------- Справочник: группы деталей (верхний уровень каталога) ----------
CREATE TABLE IF NOT EXISTS categories (
    id          TEXT    PRIMARY KEY,                 -- 'powertrain', 'body' ...
    name        TEXT    NOT NULL UNIQUE,
    sort_order  INTEGER NOT NULL DEFAULT 0
);

-- ---------- Детали автомобиля (хотспоты энциклопедии) ----------
-- Координаты x/y/lx/ly и crop — параметры отрисовки точки на SVG-машине.
-- specs_json / funcs_json — сознательная денормализация (см. отчёт, раздел «БД»).
CREATE TABLE IF NOT EXISTS parts (
    id           TEXT    PRIMARY KEY,                -- 'engine', 'lights' ...
    category_id  TEXT    NOT NULL REFERENCES categories(id) ON UPDATE CASCADE ON DELETE RESTRICT,
    name         TEXT    NOT NULL,
    description  TEXT    NOT NULL,
    x            INTEGER NOT NULL,
    y            INTEGER NOT NULL,
    lx           INTEGER NOT NULL,
    ly           INTEGER NOT NULL,
    crop         TEXT    NOT NULL,
    photo        TEXT    NOT NULL DEFAULT '',
    specs_json   TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(specs_json)),
    funcs_json   TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(funcs_json)),
    sort_order   INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_parts_category ON parts(category_id);

-- ---------- Составные части детали (например, «Двигатель» → «Аккумулятор») ----------
CREATE TABLE IF NOT EXISTS subparts (
    id          INTEGER PRIMARY KEY,
    part_id     TEXT    NOT NULL REFERENCES parts(id) ON UPDATE CASCADE ON DELETE CASCADE,
    code        TEXT    NOT NULL,                    -- 'battery' — код внутри детали
    name        TEXT    NOT NULL,
    icon        TEXT    NOT NULL,
    short_text  TEXT    NOT NULL,
    long_text   TEXT    NOT NULL,
    facts_json  TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(facts_json)),
    sort_order  INTEGER NOT NULL DEFAULT 0,
    UNIQUE (part_id, code)
);

-- ---------- Товары магазина ----------
-- Деталь товара НЕ хранится отдельно: она выводится через subparts.part_id.
-- Иначе part_id зависел бы от subpart_id транзитивно — нарушение 3НФ.
CREATE TABLE IF NOT EXISTS products (
    id           TEXT    PRIMARY KEY,                -- 'oil0w20' — человекочитаемый артикул
    subpart_id   INTEGER NOT NULL REFERENCES subparts(id) ON DELETE RESTRICT,
    name         TEXT    NOT NULL,
    brand        TEXT    NOT NULL,
    price        INTEGER NOT NULL CHECK (price > 0), -- тенге, целое число
    popularity   INTEGER NOT NULL DEFAULT 0 CHECK (popularity BETWEEN 0 AND 100),
    icon         TEXT    NOT NULL,
    description  TEXT    NOT NULL,
    specs_json   TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(specs_json)),
    is_active    INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1))
);
CREATE INDEX IF NOT EXISTS idx_products_subpart ON products(subpart_id);
CREATE INDEX IF NOT EXISTS idx_products_price   ON products(price);

-- ---------- Совместимость товара с версиями двигателя (связь M:N) ----------
-- В РК-1 было поле comp: 'all' | ['2.0','2.5'] — список в одной ячейке нарушал 1НФ.
CREATE TABLE IF NOT EXISTS product_compat (
    product_id  TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    engine      TEXT NOT NULL CHECK (engine IN ('2.0', '2.5', '3.5')),
    PRIMARY KEY (product_id, engine)
);
CREATE INDEX IF NOT EXISTS idx_compat_engine ON product_compat(engine);

-- ---------- Пользователи ----------
CREATE TABLE IF NOT EXISTS users (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT    NOT NULL CHECK (length(trim(name)) > 0),
    email          TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    phone          TEXT    NOT NULL DEFAULT '',
    city           TEXT    NOT NULL DEFAULT '',
    address        TEXT    NOT NULL DEFAULT '',
    password_hash  TEXT    NOT NULL,                 -- bcrypt, ~60 символов
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- ---------- Корзина (у каждого пользователя своя) ----------
CREATE TABLE IF NOT EXISTS cart_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    product_id  TEXT    NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    qty         INTEGER NOT NULL CHECK (qty BETWEEN 1 AND 99),
    added_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    UNIQUE (user_id, product_id)                     -- один товар = одна строка
);
CREATE INDEX IF NOT EXISTS idx_cart_user    ON cart_items(user_id);
CREATE INDEX IF NOT EXISTS idx_cart_product ON cart_items(product_id);

-- ---------- Избранное (связь M:N пользователь ↔ товар) ----------
CREATE TABLE IF NOT EXISTS favorites (
    user_id     INTEGER NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    product_id  TEXT    NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    added_at    TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
    PRIMARY KEY (user_id, product_id)
);
CREATE INDEX IF NOT EXISTS idx_fav_product ON favorites(product_id);

-- ---------- Заказы ----------
-- items_sum / total хранятся явно: это «снимок» на момент покупки,
-- цены в каталоге потом могут измениться.
CREATE TABLE IF NOT EXISTS orders (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no       TEXT    NOT NULL UNIQUE,          -- 'KH2612081234'
    user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status         TEXT    NOT NULL DEFAULT 'new'
                   CHECK (status IN ('new', 'processing', 'shipped', 'delivered', 'cancelled')),
    delivery       TEXT    NOT NULL CHECK (delivery IN ('pickup', 'courier', 'kz')),
    delivery_cost  INTEGER NOT NULL DEFAULT 0 CHECK (delivery_cost >= 0),
    items_sum      INTEGER NOT NULL CHECK (items_sum > 0),
    total          INTEGER NOT NULL CHECK (total = items_sum + delivery_cost),
    contact_name   TEXT    NOT NULL,
    contact_phone  TEXT    NOT NULL,
    contact_email  TEXT    NOT NULL,
    city           TEXT    NOT NULL,
    address        TEXT    NOT NULL DEFAULT '',
    comment        TEXT    NOT NULL DEFAULT '',
    created_at     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at);

-- ---------- Позиции заказа ----------
-- product_name / unit_price — копия на момент покупки (историческая цена).
-- product_id может стать NULL, если товар когда-нибудь удалят из каталога.
CREATE TABLE IF NOT EXISTS order_items (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id      INTEGER NOT NULL REFERENCES orders(id)   ON DELETE CASCADE,
    product_id    TEXT             REFERENCES products(id) ON DELETE SET NULL,
    product_name  TEXT    NOT NULL,
    unit_price    INTEGER NOT NULL CHECK (unit_price > 0),
    qty           INTEGER NOT NULL CHECK (qty BETWEEN 1 AND 99)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order   ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON order_items(product_id);
