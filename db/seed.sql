-- =====================================================================
--  KölikHub · начальные данные (сгенерировано scripts/build-seed.js)
--  Источник: client/js/wiki-data.js (9 деталей) и shop-data.js (42 товаров)
--  Используется UPSERT, поэтому seed можно запускать повторно:
--  корзины, избранное и заказы пользователей не затрагиваются.
-- =====================================================================
PRAGMA foreign_keys = ON;
BEGIN;

-- ---------- categories ----------
INSERT INTO categories (id, name, sort_order) VALUES ('powertrain', 'Двигатель и подкапотное', 1)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;
INSERT INTO categories (id, name, sort_order) VALUES ('optics', 'Оптика и остекление', 2)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;
INSERT INTO categories (id, name, sort_order) VALUES ('body', 'Кузов', 3)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;
INSERT INTO categories (id, name, sort_order) VALUES ('chassis', 'Колёса и тормоза', 4)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;
INSERT INTO categories (id, name, sort_order) VALUES ('fuel', 'Топливная система', 5)
  ON CONFLICT(id) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order;

-- ---------- parts ----------
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('engine', 'powertrain', 'Капот / Двигатель', 'Под капотом Camry 70 находится моторный отсек: двигатель, аккумулятор, система впуска и охлаждения. Капот закрывает узлы от грязи и влаги и при ударе сминается, снижая травмы пешехода.', 232, 198, 190, 95, '90 120 380 240', '', '[["Объём","2.0 / 2.5 / 3.5 л"],["Мощность","150–249 л.с."],["Впрыск 2.5","D-4S"]]', '["Защищает узлы моторного отсека","Даёт доступ для обслуживания","Участвует в пассивной безопасности"]', 1)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('lights', 'optics', 'Фары', 'Передняя оптика освещает дорогу и делает автомобиль заметным. У Camry 70 фары узкие, вытянутые к крыльям; в богатых комплектациях — полностью светодиодные.', 110, 224, 70, 150, '20 160 260 160', '', '[["Источник света","LED (по комплектации)"],["ДХО","светодиодные"],["Корректор","есть"]]', '["Освещение дороги ночью","Заметность днём (ДХО)","Сигнализация манёвров"]', 2)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('bumper', 'body', 'Бампер', 'Передний бампер — пластиковая облицовка с энергопоглотителем и усилителем. Он гасит лёгкие удары, направляет воздух к радиатору и задаёт облик передка.', 72, 286, 50, 385, '20 190 280 170', '', '[["Облицовка","пластик"],["Усилитель","сталь"],["Рестайлинг","2021"]]', '["Поглощает энергию лёгких ударов","Подводит воздух к радиатору","Формирует аэродинамику"]', 3)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('windshield', 'optics', 'Лобовое стекло', 'Многослойное стекло (триплекс) обеспечивает обзор, защищает от ветра и камней и является частью силовой структуры кузова. На нём закреплены датчики систем помощи.', 402, 146, 330, 45, '300 70 280 170', '', '[["Тип","триплекс"],["Камера TSS","в части версий"]]', '["Обзор и защита от потока","Жёсткость кузова","Место установки датчиков"]', 4)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('roof', 'body', 'Крыша', 'Крыша — стальная панель, связывающая стойки кузова. В зависимости от комплектации она может иметь электролюк или панорамное стекло.', 560, 102, 600, 35, '380 60 420 180', '', '[["Материал","сталь"],["Люк","опция"]]', '["Защита салона сверху","Жёсткость при опрокидывании","Место для люка и антенны"]', 5)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('door', 'body', 'Дверь', 'Передняя и задняя двери — стальные каркасы с усилителями от боковых ударов. Внутри скрыты стеклоподъёмник, замок, динамики и проводка.', 470, 240, 470, 398, '320 100 460 230', '', '[["Дверей","4"],["Стеклоподъёмники","электрические"]]', '["Вход и выход из салона","Защита от боковых ударов","Шумоизоляция"]', 6)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('wheel', 'chassis', 'Колесо', 'Колесо состоит из шины и диска и передаёт на дорогу тягу, торможение и усилия на руле. За спицами виден тормозной механизм.', 235, 300, 300, 410, '130 200 210 150', '', '[["Диски","R17–R18"],["Крепление","5 гаек"],["Тормоза","дисковые"]]', '["Сцепление с дорогой","Передача тяги и торможения","Комфорт хода"]', 7)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('fuel', 'fuel', 'Топливный бак', 'Бак расположен под задним сиденьем, а заправочный лючок — на заднем крыле. Топливная система подаёт бензин к двигателю и удерживает пары внутри.', 810, 205, 860, 110, '690 130 240 150', '', '[["Объём бака","≈60 л"],["Топливо","бензин"]]', '["Хранение топлива","Подача бензина к мотору","Контроль паров"]', 8)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;
INSERT INTO parts (id, category_id, name, description, x, y, lx, ly, crop, photo, specs_json, funcs_json, sort_order)
VALUES ('trunk', 'body', 'Багажник', 'Багажник Camry 70 — один из самых вместительных в классе. Крышка открывается кнопкой, ключом или, в некоторых версиях, электроприводом.', 908, 172, 935, 65, '760 110 230 170', '', '[["Объём","≈490 л"],["Запаска","по комплектации"]]', '["Перевозка груза","Хранение запасного колеса","Задняя светотехника"]', 9)
  ON CONFLICT(id) DO UPDATE SET category_id = excluded.category_id, name = excluded.name, description = excluded.description,
  x = excluded.x, y = excluded.y, lx = excluded.lx, ly = excluded.ly, crop = excluded.crop, photo = excluded.photo,
  specs_json = excluded.specs_json, funcs_json = excluded.funcs_json, sort_order = excluded.sort_order;

-- ---------- subparts ----------
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (1, 'engine', 'motor', 'Двигатель', 'engine', 'Сердце автомобиля', 'На XV70 ставили бензиновые атмосферные моторы: 2.0 л, 2.5 л (A25A-FKS семейства Dynamic Force) и V6 3.5 л. Двигатель 2.5 использует комбинированный впрыск D-4S — во впускной коллектор и прямо в цилиндры, что сочетает тягу и экономичность.', '[["2.5 л","самая массовая версия"],["4 цилиндра","рядная схема (2.0/2.5)"],["V6","у версии 3.5"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (2, 'engine', 'battery', 'Аккумулятор', 'battery', 'Питание электросистемы', 'Свинцово-кислотная батарея 12 В запускает стартер и питает электронику при заглушенном двигателе. После запуска её подзаряжает генератор. В мороз ёмкость падает, поэтому перед зимой заряд стоит проверить.', '[["12 В","напряжение бортсети"],["3–5 лет","типичный срок службы"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (3, 'engine', 'airfilter', 'Воздушный фильтр', 'filter', 'Чистый воздух для мотора', 'Фильтрующий элемент в корпусе над двигателем задерживает пыль и песок до того, как воздух попадёт в цилиндры. Забитый фильтр снижает мощность и повышает расход, поэтому его меняют по регламенту ТО.', '[["Бумажный","фильтрующий элемент"],["Каждое ТО","рекомендуется осмотр"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (4, 'engine', 'cooling', 'Система охлаждения', 'cool', 'Поддерживает рабочую температуру', 'Радиатор, помпа, термостат и вентилятор отводят лишнее тепло от двигателя. Антифриз циркулирует по рубашке блока; термостат открывает большой круг, когда мотор прогрелся. Уровень жидкости видно по расширительному бачку.', '[["Антифриз","рабочая жидкость"],["Термостат","регулирует температуру"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (5, 'lights', 'led', 'LED-фары', 'led', 'Ближний и дальний свет', 'Светодиодные модули дают яркий белый свет и служат дольше ламп. Ближний свет формируется линзой или отражателем с чёткой светотеневой границей, чтобы не слепить встречных.', '[["LED","источник света"],["Линза","формирует пучок"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (6, 'lights', 'drl', 'Дневные ходовые огни', 'drl', 'Видимость днём', 'Светодиодная полоса ДХО включается автоматически при запуске двигателя. Она делает машину заметнее в светлое время суток и задаёт узнаваемый «взгляд» Camry.', '[["Авто","включаются с мотором"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (7, 'lights', 'turn', 'Указатели поворота', 'turn', 'Сигнал о манёвре', 'Янтарные секции в фаре предупреждают других участников движения о повороте или перестроении. Дублирующие повторители расположены в корпусах боковых зеркал.', '[["Янтарный","цвет сигнала"],["Зеркала","повторители"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (8, 'lights', 'optics', 'Элементы оптики', 'lens', 'Корпус, линзы, отражатели', 'Корпус фары закрыт поликарбонатным стеклом с защитным лаком. Внутри — отражатели, линзы, проводка и корректор угла наклона луча. Регулировка нужна после замены фары или подвески.', '[["Поликарбонат","рассеиватель"],["Корректор","наклон луча"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (9, 'bumper', 'front', 'Передний бампер', 'bumper', 'Облицовка и усилитель', 'Снаружи — окрашенная пластиковая накладка, за ней пенный энергопоглотитель и металлический усилитель, закреплённый на лонжеронах.', '[["Пластик","облицовка"],["Сталь","усилитель"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (10, 'bumper', 'grille', 'Решётка радиатора', 'grille', 'Пропускает воздух', 'Решётка пропускает поток к радиатору и кондиционеру и защищает их от крупного мусора. На версиях после рестайлинга изменили её рисунок.', '[["2021","новый дизайн"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (11, 'bumper', 'intake', 'Нижний воздухозаборник', 'intake', 'Дополнительное охлаждение', 'Широкий нижний проём — фирменная черта Camry 70. Через него воздух идёт к радиатору и интеркулеру/конденсатору, а сетка задерживает камни.', '[["Сетка","защита от камней"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (12, 'bumper', 'protect', 'Элементы защиты', 'shield', 'Пыльники и кронштейны', 'Нижний пыльник, подкрылки и крепёжные кронштейны защищают моторный отсек от воды и грязи и удерживают бампер в правильном положении.', '[["Пыльник","защита снизу"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (13, 'windshield', 'glass', 'Стекло', 'glass', 'Триплекс', 'Два слоя стекла склеены плёнкой: при ударе осколки остаются на месте. Стекло вклеено в проём и добавляет кузову жёсткости.', '[["Триплекс","многослойное"],["Вклеено","в проём кузова"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (14, 'windshield', 'wipers', 'Стеклоочистители', 'wiper', 'Дворники', 'Два бескаркасных щётки очищают стекло в нескольких режимах скорости; на ряде комплектаций режим автоматически подстраивается под интенсивность дождя.', '[["2","щётки"],["Сезон","частота замены"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (15, 'windshield', 'washers', 'Омыватели', 'spray', 'Форсунки и бачок', 'Насос подаёт жидкость из бачка в моторном отсеке к форсункам под капотом. Зимой нужна незамерзающая жидкость.', '[["Бачок","в моторном отсеке"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (16, 'windshield', 'sensors', 'Датчики и крепления', 'sensor', 'Камера, дождь, свет', 'В верхней части стекла — блок с камерой системы Toyota Safety Sense (в комплектациях, где она есть), датчиками дождя и света и креплением зеркала заднего вида.', '[["TSS","камера помощи водителю"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (17, 'roof', 'panel', 'Крыша кузова', 'roof', 'Стальная панель', 'Наружная панель крыши опирается на поперечины и стойки. Вместе они образуют каркас, который сохраняет пространство салона при опрокидывании.', '[["Сталь","материал"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (18, 'roof', 'sunroof', 'Люк / панорама', 'hatch', 'Если есть в комплектации', 'Электрический люк открывается сдвигом или подъёмом стекла; панорамная крыша увеличивает освещённость салона. Опция доступна не во всех комплектациях.', '[["Опция","зависит от версии"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (19, 'roof', 'antenna', 'Антенна «акулий плавник»', 'sensor', 'Радио и связь', 'Обтекаемый корпус в задней части крыши скрывает антенны радио и, в некоторых версиях, навигации и телематики.', '[["Сзади","на крыше"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (20, 'roof', 'seals', 'Водостоки и уплотнители', 'trim', 'Отвод воды', 'Желоба по краям крыши и уплотнители дверей отводят дождевую воду от проёмов и не дают ей попасть в салон.', '[["Резина","уплотнители"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (21, 'door', 'handle', 'Дверная ручка', 'handle', 'Наружная и внутренняя', 'Наружная ручка тянет тягу замка. В комплектациях с бесключевым доступом в ней есть сенсор: достаточно коснуться ручки с ключом в кармане.', '[["Smart Entry","в части версий"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (22, 'door', 'regulator', 'Стеклоподъёмник', 'window', 'Опускает стекло', 'Электромотор с тросовым механизмом поднимает и опускает стекло. У водителя обычно есть автоматический режим и защита от защемления.', '[["Электро","привод"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (23, 'door', 'speaker', 'Динамик', 'speaker', 'Аудиосистема', 'В нижней части двери установлен динамик аудиосистемы; в премиальных версиях — акустика JBL с отдельными твитерами.', '[["JBL","в топ-версиях"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (24, 'door', 'trim', 'Обшивка двери', 'trim', 'Внутренняя отделка', 'Панель из пластика и мягких материалов закрывает механизмы, содержит подлокотник, кнопки стеклоподъёмников и карманы.', '[["Клипсы","крепление"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (25, 'wheel', 'tire', 'Шина', 'tire', 'Контакт с дорогой', 'Шина отвечает за сцепление, тормозной путь и шум. Типичные размеры для Camry 70 — 215/55 R17 и 235/45 R18; точный размер указан на табличке в проёме водительской двери.', '[["R17–R18","типичные размеры"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (26, 'wheel', 'rim', 'Колёсный диск', 'rim', 'Литой алюминий', 'Лёгкосплавный диск держит шину и влияет на неподрессоренную массу. Крепится пятью гайками к ступице.', '[["5","крепёжных гаек"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (27, 'wheel', 'brakes', 'Тормозной механизм', 'brake', 'Диск и суппорт', 'Спереди — вентилируемые дисковые тормоза, сзади — дисковые. Суппорт прижимает колодки к диску; работу контролируют ABS и система стабилизации.', '[["Диски","на обеих осях"],["ABS","антиблокировка"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (28, 'wheel', 'bolts', 'Элементы крепления', 'bolt', 'Гайки и ступица', 'Колесо крепится к ступице гайками с конической посадкой. Затягивать их нужно крест-накрест и с моментом, указанным в руководстве.', '[["Крест-накрест","порядок затяжки"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (29, 'fuel', 'flap', 'Лючок бензобака', 'flap', 'На заднем крыле', 'Лючок закрывает горловину снаружи и отпирается вместе с центральным замком или рычагом в салоне — в зависимости от версии.', '[["Справа/слева","сторона по модели"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (30, 'fuel', 'cap', 'Крышка горловины', 'cap', 'Герметизация', 'Резьбовая крышка с клапаном держит давление в баке и не выпускает пары бензина. Плохо закрученная крышка может вызвать ошибку системы улавливания паров.', '[["Клапан","в крышке"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (31, 'fuel', 'neck', 'Топливная горловина', 'pipe', 'Канал заправки', 'Изогнутая трубка соединяет лючок с баком. Внутри есть дыхательная магистраль для выхода воздуха при заправке.', '[["Металл/пластик","материал"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (32, 'fuel', 'system', 'Топливная система', 'pump', 'Насос, фильтр, магистрали', 'Погружной электронасос в баке подаёт бензин по магистралям к двигателю; на моторах с непосредственным впрыском давление дополнительно повышает ТНВД. Объём бака — около 60 литров.', '[["≈60 л","объём бака"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (33, 'trunk', 'lid', 'Крышка багажника', 'lid', 'С интегрированным спойлером', 'Стальная крышка с аккуратным утиным изгибом-спойлером. На ней располагаются подсветка номера и часть задних фонарей.', '[["≈490 л","объём багажника"]]', 1)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (34, 'trunk', 'lock', 'Замок', 'lock', 'Электрический привод', 'Замок открывается кнопкой на крышке, с брелока или из салона. Внутри есть аварийная ручка для открывания изнутри.', '[["Кнопка","на крышке"]]', 2)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (35, 'trunk', 'hinges', 'Петли', 'hinge', 'Механизм открывания', 'Петли поворачивают крышку вверх; торсионы или пружины удерживают её открытой без упоров.', '[["2","петли"]]', 3)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (36, 'trunk', 'light', 'Подсветка', 'bulb', 'Освещение отсека', 'Плафон включается при открытии крышки и помогает ориентироваться в темноте.', '[["Авто","при открытии"]]', 4)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;
INSERT INTO subparts (id, part_id, code, name, icon, short_text, long_text, facts_json, sort_order)
VALUES (37, 'trunk', 'spare', 'Запасное колесо', 'tire', 'Если предусмотрено', 'Под полом багажника — ниша для запасного колеса (докатки или полноразмерного) и инструмента. Наличие зависит от комплектации.', '[["Под полом","место хранения"]]', 5)
  ON CONFLICT(id) DO UPDATE SET part_id = excluded.part_id, code = excluded.code, name = excluded.name, icon = excluded.icon,
  short_text = excluded.short_text, long_text = excluded.long_text, facts_json = excluded.facts_json, sort_order = excluded.sort_order;

-- ---------- products ----------
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('oil0w20', 1, 'Моторное масло 0W-20, 4 л', 'Toyota Genuine', 24900, 98, 'engine', 'Синтетическое масло низкой вязкости, рекомендованное для двигателей Dynamic Force и V6. Обеспечивает быстрый прогрев и защиту при холодном пуске.', '[["Вязкость","0W-20"],["Объём","4 л"],["Тип","синтетика"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('oilfilter', 1, 'Масляный фильтр', 'Toyota Genuine', 6500, 95, 'filter', 'Оригинальный фильтр очистки масла. Меняется при каждой замене масла.', '[["Тип","картриджный"],["Замена","каждое ТО"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('plugs', 1, 'Свечи зажигания, комплект 4 шт', 'Denso', 28000, 80, 'bolt', 'Иридиевые свечи с долгим ресурсом для четырёхцилиндровых двигателей.', '[["Количество","4 шт"],["Электрод","иридий"],["Ресурс","до 100 000 км"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('belt', 1, 'Ремень привода навесного оборудования', 'Gates', 14500, 52, 'pipe', 'Поликлиновой ремень привода генератора и компрессора кондиционера.', '[["Тип","поликлиновой"],["Материал","EPDM"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('batt70', 2, 'Аккумулятор 12 В, 70 А·ч', 'Varta', 62000, 88, 'battery', 'Необслуживаемая батарея с высоким пусковым током — хороший запас для холодной зимы.', '[["Ёмкость","70 А·ч"],["Пусковой ток","760 А"],["Полярность","обратная"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('batt65', 2, 'Аккумулятор 12 В, 65 А·ч', 'Bosch S4', 55000, 70, 'battery', 'Батарея для ежедневной эксплуатации в городе.', '[["Ёмкость","65 А·ч"],["Пусковой ток","650 А"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('airflt', 3, 'Воздушный фильтр двигателя', 'Mann-Filter', 7900, 90, 'filter', 'Панельный фильтр очистки воздуха на впуске. Чистый фильтр сохраняет мощность и расход.', '[["Тип","панельный"],["Замена","каждые 15–20 тыс. км"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('cabinflt', 3, 'Салонный фильтр угольный', 'Bosch', 6900, 84, 'filter', 'Задерживает пыль, пыльцу и неприятные запахи в салоне.', '[["Слой","активированный уголь"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('coolant', 4, 'Антифриз Super Long Life, 5 л', 'Toyota Genuine', 18500, 76, 'cool', 'Готовый к использованию розовый антифриз для системы охлаждения Toyota.', '[["Объём","5 л"],["Цвет","розовый"],["Тип","готовый"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('thermo', 4, 'Термостат', 'Aisin', 16000, 40, 'cool', 'Регулирует температуру двигателя, открывая большой круг охлаждения.', '[["Температура открытия","≈82 °C"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('radiator', 4, 'Радиатор охлаждения', 'Koyo', 98000, 35, 'cool', 'Алюминиевый радиатор с пластиковыми бачками.', '[["Материал","алюминий"],["КПП","АКПП"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('headl', 5, 'Фара передняя LED, левая', 'Toyota Genuine', 385000, 45, 'led', 'Светодиодная фара в сборе с ДХО и указателем поворота.', '[["Сторона","левая"],["Тип","LED"],["Корректор","электрический"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('headr', 5, 'Фара передняя LED, правая', 'Toyota Genuine', 385000, 44, 'led', 'Светодиодная фара в сборе с ДХО и указателем поворота.', '[["Сторона","правая"],["Тип","LED"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('mirrturn', 7, 'Повторитель поворота в зеркало', 'Depo', 18000, 38, 'turn', 'Светодиодный повторитель указателя поворота в корпус бокового зеркала.', '[["Тип","LED"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('polish', 8, 'Набор для восстановления фар', '3M', 9500, 60, 'lens', 'Абразивы, полироль и защитное покрытие для помутневших рассеивателей.', '[["Комплект","на 2 фары"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('bumperf', 9, 'Бампер передний под покраску', 'TYG', 145000, 42, 'bumper', 'Облицовка переднего бампера, поставляется в грунте.', '[["Поверхность","грунт"],["Кузов","до рестайлинга"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('grille', 10, 'Решётка радиатора', 'Toyota Genuine', 68000, 39, 'grille', 'Верхняя решётка радиатора с местом под эмблему.', '[["Цвет","чёрный глянец"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('mesh', 11, 'Сетка нижнего воздухозаборника', 'TYG', 32000, 33, 'intake', 'Пластиковая сетка нижнего проёма бампера.', '[["Материал","ABS-пластик"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('splash', 12, 'Пыльник двигателя нижний', 'Toyota Genuine', 21000, 47, 'shield', 'Защищает моторный отсек снизу от воды и грязи.', '[["Материал","пластик"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('wshield', 13, 'Лобовое стекло с местом под камеру', 'Fuyao', 165000, 41, 'glass', 'Триплекс с акустическим слоем и площадкой под камеру и датчик дождя.', '[["Тип","триплекс"],["Датчики","камера, дождь"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('wipers', 14, 'Щётки стеклоочистителя, комплект', 'Bosch Aerotwin', 16500, 92, 'wiper', 'Бескаркасные щётки с равномерным прижимом.', '[["Размеры","650 + 400 мм"],["Тип","бескаркасные"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('washfl', 15, 'Омывающая жидкость зимняя, 4 л', 'Liqui Moly', 3900, 86, 'spray', 'Незамерзающая жидкость для бачка омывателя.', '[["Температура","до −25 °C"],["Объём","4 л"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('washpump', 15, 'Насос омывателя', 'Denso', 12000, 30, 'pump', 'Электронасос подачи жидкости к форсункам.', '[["Напряжение","12 В"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('antenna', 19, 'Антенна «акулий плавник»', 'Toyota Genuine', 24000, 28, 'sensor', 'Корпус антенны в цвет кузова.', '[["Цвет","чёрный (218)"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('sunseal', 18, 'Уплотнитель люка', 'Toyota Genuine', 19000, 18, 'hatch', 'Резиновый уплотнитель стекла электролюка.', '[["Для","версий с люком"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('dhandle', 21, 'Ручка двери наружная', 'Toyota Genuine', 22000, 31, 'handle', 'Наружная ручка под покраску, без сенсора Smart Entry.', '[["Позиция","передняя/задняя"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('regul', 22, 'Стеклоподъёмник передний левый', 'Aisin', 54000, 27, 'window', 'Механизм с электромотором и функцией автоподъёма.', '[["Привод","электро"],["Сторона","передняя левая"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('spk', 23, 'Динамики дверные 6.5", пара', 'JBL', 38000, 55, 'speaker', 'Коаксиальные динамики на штатные места в дверях.', '[["Диаметр","16,5 см"],["Мощность","2 × 45 Вт RMS"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('clips', 24, 'Клипсы обшивки, 50 шт', 'Toyota Genuine', 3500, 49, 'trim', 'Пистоны крепления обшивки двери и багажника.', '[["Количество","50 шт"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('tirew', 25, 'Шина зимняя 215/55 R17', 'Nokian Hakkapeliitta R5', 58000, 97, 'tire', 'Нешипованная зимняя шина. Цена за 1 шт.', '[["Размер","215/55 R17"],["Сезон","зима"],["Шипы","нет"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('tires', 25, 'Шина летняя 235/45 R18', 'Michelin Primacy 4', 72000, 83, 'tire', 'Тихая летняя шина с коротким тормозным путём по мокрому. Цена за 1 шт.', '[["Размер","235/45 R18"],["Сезон","лето"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('rim18', 26, 'Литой диск R18', 'Toyota Genuine', 120000, 46, 'rim', 'Оригинальный лёгкосплавный диск 8J×18.', '[["Размер","8J × 18"],["Разболтовка","5 × 114,3"],["ET","50"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('pads', 27, 'Колодки тормозные передние', 'Akebono', 28000, 89, 'brake', 'Керамические колодки с низким пылением.', '[["Ось","передняя"],["Состав","керамика"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('disc', 27, 'Тормозной диск передний', 'Brembo', 36000, 64, 'brake', 'Вентилируемый диск. Цена за 1 шт.', '[["Тип","вентилируемый"],["Ось","передняя"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('nuts', 28, 'Колёсные гайки, 20 шт', 'Toyota Genuine', 9000, 37, 'bolt', 'Гайки с конической посадкой для литых дисков.', '[["Резьба","M12 × 1,5"],["Количество","20 шт"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('fcap', 30, 'Крышка топливного бака', 'Toyota Genuine', 8500, 34, 'cap', 'Крышка горловины с клапаном и тросиком.', '[["Клапан","двусторонний"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('flapact', 29, 'Привод лючка бензобака', 'Toyota Genuine', 15000, 20, 'flap', 'Электропривод замка лючка.', '[["Напряжение","12 В"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('fpump', 32, 'Модуль топливного насоса', 'Denso', 145000, 26, 'pump', 'Погружной насос в сборе с датчиком уровня.', '[["Тип","погружной"],["В комплекте","датчик уровня"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('tmat', 33, 'Коврик в багажник', 'Norplast', 14500, 78, 'lid', 'Полиуретановый коврик с бортиком по форме багажника седана.', '[["Материал","полиуретан"],["Борт","есть"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('tlock', 34, 'Замок крышки багажника', 'Toyota Genuine', 42000, 19, 'lock', 'Замок с электроприводом открывания.', '[["Привод","электро"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('tlamp', 36, 'Лампа подсветки багажника LED', 'Philips', 3000, 43, 'bulb', 'Светодиодная лампа вместо штатной.', '[["Цоколь","T10"],["Цвет","6000 K"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;
INSERT INTO products (id, subpart_id, name, brand, price, popularity, icon, description, specs_json)
VALUES ('spare', 37, 'Докатка T155/70 R17 в сборе', 'Toyota Genuine', 39000, 50, 'tire', 'Временное запасное колесо с диском.', '[["Размер","T155/70 R17"],["Скорость","до 80 км/ч"]]')
  ON CONFLICT(id) DO UPDATE SET subpart_id = excluded.subpart_id, name = excluded.name, brand = excluded.brand,
  price = excluded.price, popularity = excluded.popularity, icon = excluded.icon,
  description = excluded.description, specs_json = excluded.specs_json;

-- ---------- product_compat ----------
-- Таблица полностью пересобирается: на неё не ссылается ни одна пользовательская таблица.
DELETE FROM product_compat;
INSERT INTO product_compat (product_id, engine) VALUES ('oil0w20', '2.0'), ('oil0w20', '2.5'), ('oil0w20', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('oilfilter', '2.0'), ('oilfilter', '2.5'), ('oilfilter', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('plugs', '2.0'), ('plugs', '2.5');
INSERT INTO product_compat (product_id, engine) VALUES ('belt', '2.0'), ('belt', '2.5'), ('belt', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('batt70', '2.0'), ('batt70', '2.5'), ('batt70', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('batt65', '2.0'), ('batt65', '2.5'), ('batt65', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('airflt', '2.0'), ('airflt', '2.5'), ('airflt', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('cabinflt', '2.0'), ('cabinflt', '2.5'), ('cabinflt', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('coolant', '2.0'), ('coolant', '2.5'), ('coolant', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('thermo', '2.5');
INSERT INTO product_compat (product_id, engine) VALUES ('radiator', '2.0'), ('radiator', '2.5');
INSERT INTO product_compat (product_id, engine) VALUES ('headl', '2.0'), ('headl', '2.5'), ('headl', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('headr', '2.0'), ('headr', '2.5'), ('headr', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('mirrturn', '2.0'), ('mirrturn', '2.5'), ('mirrturn', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('polish', '2.0'), ('polish', '2.5'), ('polish', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('bumperf', '2.0'), ('bumperf', '2.5'), ('bumperf', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('grille', '2.0'), ('grille', '2.5'), ('grille', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('mesh', '2.0'), ('mesh', '2.5'), ('mesh', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('splash', '2.0'), ('splash', '2.5'), ('splash', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('wshield', '2.0'), ('wshield', '2.5'), ('wshield', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('wipers', '2.0'), ('wipers', '2.5'), ('wipers', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('washfl', '2.0'), ('washfl', '2.5'), ('washfl', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('washpump', '2.0'), ('washpump', '2.5'), ('washpump', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('antenna', '2.0'), ('antenna', '2.5'), ('antenna', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('sunseal', '2.0'), ('sunseal', '2.5'), ('sunseal', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('dhandle', '2.0'), ('dhandle', '2.5'), ('dhandle', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('regul', '2.0'), ('regul', '2.5'), ('regul', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('spk', '2.0'), ('spk', '2.5'), ('spk', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('clips', '2.0'), ('clips', '2.5'), ('clips', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('tirew', '2.0'), ('tirew', '2.5'), ('tirew', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('tires', '2.0'), ('tires', '2.5'), ('tires', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('rim18', '2.0'), ('rim18', '2.5'), ('rim18', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('pads', '2.0'), ('pads', '2.5'), ('pads', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('disc', '2.0'), ('disc', '2.5'), ('disc', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('nuts', '2.0'), ('nuts', '2.5'), ('nuts', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('fcap', '2.0'), ('fcap', '2.5'), ('fcap', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('flapact', '2.0'), ('flapact', '2.5'), ('flapact', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('fpump', '2.5');
INSERT INTO product_compat (product_id, engine) VALUES ('tmat', '2.0'), ('tmat', '2.5'), ('tmat', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('tlock', '2.0'), ('tlock', '2.5'), ('tlock', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('tlamp', '2.0'), ('tlamp', '2.5'), ('tlamp', '3.5');
INSERT INTO product_compat (product_id, engine) VALUES ('spare', '2.0'), ('spare', '2.5'), ('spare', '3.5');

COMMIT;
