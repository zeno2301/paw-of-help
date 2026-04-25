-- Обновляем названия навыков чтобы совпадали с фронтендом
UPDATE skills SET name = 'Выгул собак',          category = 'CARE'      WHERE name = 'выгул собак';
UPDATE skills SET name = 'Уход за кошками',       category = 'CARE'      WHERE name = 'уход за кошками';
UPDATE skills SET name = 'Транспортировка',        category = 'TRANSPORT' WHERE name = 'транспортировка';
UPDATE skills SET name = 'Ветеринарная помощь',    category = 'MEDICAL'   WHERE name = 'ветпомощь';
UPDATE skills SET name = 'Экстренная помощь',      category = 'MEDICAL'   WHERE name = 'экстренная помощь';
UPDATE skills SET name = 'Инъекции',               category = 'MEDICAL'   WHERE name = 'инъекции';
UPDATE skills SET name = 'Социализация',           category = 'CARE'      WHERE name = 'социализация';
UPDATE skills SET name = 'Фотография',             category = 'PHOTO'     WHERE name = 'фотография';
UPDATE skills SET name = 'Ремонт',                 category = 'REPAIR'    WHERE name = 'ремонт';
UPDATE skills SET name = 'Фандрайзинг',            category = 'FUNDRAISING' WHERE name = 'фандрайзинг';
UPDATE skills SET name = 'Передержка',             category = 'FOSTER'    WHERE name = 'передержка';
UPDATE skills SET name = 'Администрирование',      category = 'OTHER'     WHERE name = 'администрирование';
