-- Сведение демо-данных (декабрь 2026): компания Rich Tower → дома Блок A / Блок B / Блок C, вся демо-история — в Блоке A.
--
-- Организация «Rich Tower» (slug nekruz, Id 01a20000-0000-7000-8000-000000000001) не трогается: имя, бренд и логотип
-- остаются. Удаляются только ошибочные дома организации без буквы блока (BlockCode IS NULL: «Rich Tower», «Rich Towers»,
-- «Rich Tower 2» и прежние пустые) со всеми их данными. Дома ищутся по BlockCode, не по имени.
--
-- Запуск (docs/DEPLOY.md, «Сведение демо-данных (декабрь 2026)»), только после бэкапа:
--   docker compose -f docker-compose.prod.yml exec -T db psql -U sitora -d sitora -v apply=false < backend/scripts/demo-consolidate.sql
--   docker compose -f docker-compose.prod.yml exec -T db psql -U sitora -d sitora -v apply=true  < backend/scripts/demo-consolidate.sql
--
-- * Режим проверки по умолчанию (apply=false): скрипт делает всё в одной транзакции, печатает (NOTICE), что удалит и что
--   создаст, показывает проверочные SELECT и делает ROLLBACK — база не меняется. Применяется только с -v apply=true.
-- * Атомарно: одна транзакция; при любой ошибке (ON_ERROR_STOP) не остаётся ничего наполовину.
-- * Идемпотентно: удалять второй раз нечего (домов без блока нет), демо-история создаётся один раз (запись AuditLog
--   DemoConsolidated), шаблоны — по имени, привязки сотрудников — ON CONFLICT. Повторный запуск ничего не меняет.
-- * Каждое изменение — запись в AuditLog с "source": "scripts/demo-consolidate.sql".
-- * Платежи здесь удаляются, а не сторнируются. Правило «платежи не удалять, только сторно» — для работы приложения;
--   это разовая чистка тестовых данных ошибочных домов после бэкапа (решение владельца, docs/DECISIONS.md, «Сведение
--   демо-данных»). Журнал (AuditLog) не чистится: удаление само записано в журнал.
-- * Не трогаются: заявки и клиенты, не помеченные как демо (их скрипт только перечисляет; заявку на удаляемом доме он
--   переносит в Блок A без квартиры — иначе дом не удалить), брони и сделки блоков A/B/C, учётки сотрудников.
-- * Демо-история в Блоке A: сделки на разных квартирах по всем этапам (с июня по декабрь 2026), цены и валюта — от квартир
--   блока (USD), платежи покупателей — в TJS по курсу из ExchangeRates, касса = платежи + расходы, лиды, стройка, «Усто»,
--   шаблоны сообщений. Демо-покупатель (demo-buyer@binosoz.tj) — сделка «Оплата» с одним просроченным платежом и одним
--   платежом с кошелька; кошелёк переводится в USD по курсу (решение владельца 06.12: всё в USD), номер, срок, CVV и PIN
--   не меняются.
-- * PDF договоров скрипт не делает (SQL не формирует файлы): после применения — команда --fix-demo-contracts (DEPLOY.md).

\set ON_ERROR_STOP on
\if :{?apply}
\else
\set apply false
\endif

BEGIN;
SELECT set_config('demo_consolidate.apply', :'apply', true) AS apply;

-- Запись журнала (только на время этой сессии).
CREATE FUNCTION pg_temp.dc_audit(p_entity text, p_id uuid, p_action text, p_before jsonb, p_after jsonb, p_at timestamptz DEFAULT now())
RETURNS void LANGUAGE sql AS $f$
  INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                          "At", "Ip", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), NULL, '01a20000-0000-7000-8000-000000000001', NULL, p_entity, p_id, p_action, p_before,
          coalesce(p_after, '{}'::jsonb) || jsonb_build_object('source', 'scripts/demo-consolidate.sql'), p_at, NULL, now(), now());
$f$;

-- Курс USD на дату, как ExchangeRateService.GetRateOnAsync: последний не позже даты (курс организации важнее общего);
-- если на дату курса ещё нет (НБТ загружается с декабря) — самый ранний из известных.
CREATE FUNCTION pg_temp.dc_rate(p_date date) RETURNS numeric LANGUAGE sql STABLE AS $f$
  SELECT coalesce(
    (SELECT "RateToTjs" FROM "ExchangeRates" WHERE "Currency" = 'USD' AND "Date" <= p_date
       AND ("OrganizationId" = '01a20000-0000-7000-8000-000000000001' OR "OrganizationId" IS NULL)
     ORDER BY "Date" DESC, ("OrganizationId" IS NULL) LIMIT 1),
    (SELECT "RateToTjs" FROM "ExchangeRates" WHERE "Currency" = 'USD'
       AND ("OrganizationId" = '01a20000-0000-7000-8000-000000000001' OR "OrganizationId" IS NULL)
     ORDER BY "Date", ("OrganizationId" IS NULL) LIMIT 1));
$f$;

DO $$
DECLARE
  org        constant uuid := '01a20000-0000-7000-8000-000000000001';
  apply      constant boolean := current_setting('demo_consolidate.apply')::boolean;
  ts         constant timestamptz := now();
  today      constant date := (now() AT TIME ZONE 'Asia/Dushanbe')::date;
  blk_a uuid; blk_b uuid; blk_c uuid;
  old_ids    uuid[];
  apt_ids    uuid[];
  deal_ids   uuid[];
  user_ids   uuid[];
  r record; d record; it record;
  n int; n2 int;
  s text;
  -- создание
  manager_id uuid; accountant_id uuid; buyer_user uuid; buyer_cust uuid;
  wallet record;
  apt record;
  used uuid[] := '{}';
  cust_id uuid; deal_id uuid; lead_id uuid; booking_id uuid; plan_id uuid; pay_id uuid;
  created timestamptz; plan_start date; down numeric; rest numeric; monthly numeric; last_amt numeric; total numeric;
  months int; due date; amt numeric; rate numeric; tjs numeric; paid_total numeric; cutoff date; last_past date;
  wallet_item uuid; gid text; wallet_usd numeric; method text; k int; worker_id uuid; wd date;
  deals_n int := 0; payments_n int := 0; cash_n int := 0;
BEGIN
  RAISE NOTICE '=== Сведение демо-данных: %', CASE WHEN apply THEN 'ПРИМЕНЕНИЕ (apply=true)' ELSE 'РЕЖИМ ПРОВЕРКИ (apply=false, в конце ROLLBACK)' END;

  IF NOT EXISTS (SELECT 1 FROM "Organizations" WHERE "Id" = org) THEN
    RAISE EXCEPTION 'Нет организации %', org;
  END IF;
  SELECT "Id" INTO blk_a FROM "Buildings" WHERE "OrganizationId" = org AND "BlockCode" = 'A' ORDER BY "SortOrder", "CreatedAt" LIMIT 1;
  SELECT "Id" INTO blk_b FROM "Buildings" WHERE "OrganizationId" = org AND "BlockCode" = 'B' ORDER BY "SortOrder", "CreatedAt" LIMIT 1;
  SELECT "Id" INTO blk_c FROM "Buildings" WHERE "OrganizationId" = org AND "BlockCode" = 'C' ORDER BY "SortOrder", "CreatedAt" LIMIT 1;
  IF blk_a IS NULL OR blk_b IS NULL OR blk_c IS NULL THEN
    RAISE EXCEPTION 'У организации нет блоков A/B/C (сначала seed.sql) — сводить некуда';
  END IF;
  IF pg_temp.dc_rate(today) IS NULL THEN
    RAISE EXCEPTION 'Нет курса USD в ExchangeRates: платежи в TJS не пересчитать. Загрузите курс (CRM → Курс) и повторите';
  END IF;

  -- ========== 1. Дома без блока: что в них и удаление ==========
  SELECT coalesce(array_agg("Id" ORDER BY "CreatedAt"), '{}') INTO old_ids FROM "Buildings" WHERE "OrganizationId" = org AND "BlockCode" IS NULL;
  SELECT coalesce(array_agg(a."Id"), '{}') INTO apt_ids FROM "Apartments" a JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = ANY(old_ids);
  SELECT coalesce(array_agg(x."Id"), '{}') INTO deal_ids FROM "Deals" x WHERE x."ApartmentId" = ANY(apt_ids);

  IF cardinality(old_ids) = 0 THEN
    RAISE NOTICE 'Домов без блока нет — удалять нечего';
  END IF;
  FOR r IN
    SELECT b."Id", b."NameRu", b."IsPublished",
      (SELECT count(*) FROM "Apartments" a JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS apts,
      (SELECT count(*) FROM "Deals" x JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS deals,
      (SELECT count(*) FROM "Payments" p JOIN "Deals" x ON x."Id" = p."DealId" JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS pays,
      (SELECT coalesce(sum(p."AmountTjs"), 0) FROM "Payments" p JOIN "Deals" x ON x."Id" = p."DealId" JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS pays_tjs,
      (SELECT count(*) FROM "Bookings" k JOIN "Apartments" a ON a."Id" = k."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS bookings,
      (SELECT count(*) FROM "Documents" o JOIN "Deals" x ON x."Id" = o."DealId" JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS docs,
      (SELECT count(*) FROM "ChatMessages" c JOIN "Deals" x ON x."Id" = c."DealId" JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS chats,
      (SELECT count(*) FROM "CashTransactions" t WHERE t."BuildingId" = b."Id") AS cash,
      (SELECT count(*) FROM "ConstructionMaterials" m JOIN "Apartments" a ON a."Id" = m."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = b."Id") AS materials,
      (SELECT count(*) FROM "Workers" w WHERE w."BuildingId" = b."Id") AS workers,
      (SELECT count(*) FROM "ConstructionStages" g WHERE g."BuildingId" = b."Id") AS stages,
      (SELECT count(*) FROM "Leads" l WHERE l."BuildingId" = b."Id") AS leads
    FROM "Buildings" b WHERE b."Id" = ANY(old_ids) ORDER BY b."CreatedAt"
  LOOP
    RAISE NOTICE 'Удалить дом «%» (%, на сайте: %): помещений %, сделок %, платежей % на % TJS, броней %, документов %, сообщений чата %, кассовых операций %, материалов %, рабочих %, этапов стройки %, заявок %',
      r."NameRu", r."Id", r."IsPublished", r.apts, r.deals, r.pays, r.pays_tjs, r.bookings, r.docs, r.chats, r.cash, r.materials, r.workers, r.stages, r.leads;
  END LOOP;

  -- Сделки не демо-покупателей в удаляемых домах — отдельным списком, чтобы владелец видел их до применения.
  FOR r IN
    SELECT c."FullName", c."Phone", a."Number", x."Stage" FROM "Deals" x JOIN "Customers" c ON c."Id" = x."CustomerId"
    JOIN "Apartments" a ON a."Id" = x."ApartmentId"
    WHERE x."Id" = ANY(deal_ids) AND x."StageReason" IS DISTINCT FROM 'Демо-данные' AND c."FullName" NOT LIKE 'Демо-покупатель%'
      AND c."Email" IS DISTINCT FROM 'demo-buyer@binosoz.tj'
    ORDER BY a."Number"
  LOOP
    RAISE NOTICE '  ! сделка без пометки «демо» будет удалена с домом: %, %, кв. %, этап %', r."FullName", r."Phone", r."Number", r."Stage";
  END LOOP;

  SELECT count(*) INTO n FROM "Documents" WHERE "DealId" = ANY(deal_ids);
  IF n > 0 THEN
    RAISE NOTICE 'Документов: % — удаляются записи; файлы в хранилище остаются (их можно удалить вручную, ключи — в бэкапе)', n;
  END IF;
  SELECT count(*) INTO n FROM "ConstructionPhotos" p JOIN "ConstructionStages" g ON g."Id" = p."StageId" WHERE g."BuildingId" = ANY(old_ids);
  IF n > 0 THEN RAISE NOTICE 'Фото стройки удаляемых домов: % (записи удаляются, файлы остаются)', n; END IF;

  -- Сотрудники, привязанные к удаляемым домам, — к блокам A/B/C (ниже).
  SELECT coalesce(array_agg(DISTINCT "UserId"), '{}') INTO user_ids FROM "UserBuildings" WHERE "BuildingId" = ANY(old_ids);

  -- Заявки и отзывы, не помеченные как демо, на удаляемых домах: не удаляются, переезжают в Блок A (без квартиры).
  FOR r IN
    SELECT l."Id", l."Name", l."Phone", l."Status", l."Source", l."BuildingId", l."ApartmentId" FROM "Leads" l
    WHERE l."OrganizationId" = org AND (l."BuildingId" = ANY(old_ids) OR l."ApartmentId" = ANY(apt_ids))
      AND NOT (coalesce(l."Comment", '') LIKE 'Демо-данные%' OR l."Name" LIKE 'Демо-покупатель%')
  LOOP
    RAISE NOTICE '  заявка не демо «%» (%, %, %) — переносится в Блок A без квартиры, не удаляется', r."Name", r."Phone", r."Source", r."Status";
    DELETE FROM "Bookings" WHERE "LeadId" = r."Id" AND "ApartmentId" = ANY(apt_ids);
    UPDATE "Leads" SET "BuildingId" = blk_a, "ApartmentId" = NULL, "UpdatedAt" = ts WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('Lead', r."Id", 'Moved', jsonb_build_object('BuildingId', r."BuildingId", 'ApartmentId', r."ApartmentId"),
                             jsonb_build_object('BuildingId', blk_a, 'ApartmentId', NULL, 'reason', 'дом удалён при сведении демо-данных'));
  END LOOP;
  FOR r IN SELECT v."Id", v."BuildingId" FROM "Reviews" v WHERE v."BuildingId" = ANY(old_ids) LOOP
    UPDATE "Reviews" SET "BuildingId" = blk_a, "UpdatedAt" = ts WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('Review', r."Id", 'Moved', jsonb_build_object('BuildingId', r."BuildingId"), jsonb_build_object('BuildingId', blk_a));
    RAISE NOTICE '  отзыв % — переносится в Блок A, не удаляется', r."Id";
  END LOOP;

  -- Удаление (порядок — по внешним ключам). Сторно раньше исходных записей.
  DELETE FROM "OnlinePayments" WHERE "DealId" = ANY(deal_ids);
  DELETE FROM "CashTransactions" WHERE ("BuildingId" = ANY(old_ids) OR "DealId" = ANY(deal_ids)) AND "ReversalOfId" IS NOT NULL;
  DELETE FROM "CashTransactions" WHERE "BuildingId" = ANY(old_ids) OR "DealId" = ANY(deal_ids);
  DELETE FROM "Payments" WHERE "DealId" = ANY(deal_ids) AND "ReversalOfId" IS NOT NULL;
  DELETE FROM "Payments" WHERE "DealId" = ANY(deal_ids);
  DELETE FROM "PaymentPlans" WHERE "DealId" = ANY(deal_ids);            -- строки графика — каскадом
  DELETE FROM "ChatMessages" WHERE "DealId" = ANY(deal_ids);
  DELETE FROM "Documents" WHERE "DealId" = ANY(deal_ids);
  DELETE FROM "Deals" WHERE "Id" = ANY(deal_ids);                       -- IssuedPdfs, Notifications, BuyerMessages — каскадом
  FOREACH lead_id IN ARRAY deal_ids LOOP
    PERFORM pg_temp.dc_audit('Deal', lead_id, 'Deleted', NULL, jsonb_build_object('reason', 'дом без блока удалён при сведении демо-данных'));
  END LOOP;
  DELETE FROM "Bookings" WHERE "ApartmentId" = ANY(apt_ids);
  DELETE FROM "ConstructionMaterials" WHERE "ApartmentId" = ANY(apt_ids);
  DELETE FROM "WorkerAttendance" w USING "Workers" x WHERE x."Id" = w."WorkerId" AND x."BuildingId" = ANY(old_ids);
  DELETE FROM "Workers" WHERE "BuildingId" = ANY(old_ids);
  DELETE FROM "ConstructionStages" WHERE "BuildingId" = ANY(old_ids);  -- фото — каскадом
  UPDATE "Invitations" SET "BuildingIds" = ARRAY(SELECT x FROM unnest("BuildingIds") x WHERE x <> ALL(old_ids)), "UpdatedAt" = ts
  WHERE "BuildingIds" && old_ids;
  DELETE FROM "Apartments" WHERE "Id" = ANY(apt_ids);
  DELETE FROM "Floors" WHERE "BuildingId" = ANY(old_ids);
  FOR r IN SELECT "Id", "NameRu" FROM "Buildings" WHERE "Id" = ANY(old_ids) LOOP
    DELETE FROM "Buildings" WHERE "Id" = r."Id";                         -- UserBuildings, FloorPlans, WeeklyReports — каскадом
    PERFORM pg_temp.dc_audit('Building', r."Id", 'Deleted', jsonb_build_object('NameRu', r."NameRu"),
                             jsonb_build_object('reason', 'ошибочный дом без блока; демо-история — в Блоке A'));
  END LOOP;

  -- ========== 2. Демо-заявки и демо-клиенты по всей организации ==========
  -- Демо-заявки (лиды «Демо-данные: бронь квартиры …», «Демо-покупатель …»): их брони снимаются, квартира освобождается.
  FOR r IN
    SELECT k."Id", k."ApartmentId", k."Status" FROM "Bookings" k JOIN "Leads" l ON l."Id" = k."LeadId"
    WHERE l."OrganizationId" = org AND (coalesce(l."Comment", '') LIKE 'Демо-данные%' OR l."Name" LIKE 'Демо-покупатель%')
  LOOP
    IF r."Status" = 'Active' AND NOT EXISTS (SELECT 1 FROM "Deals" x WHERE x."ApartmentId" = r."ApartmentId" AND x."Stage" <> 'Cancelled') THEN
      UPDATE "Apartments" SET "Status" = 'Free', "UpdatedAt" = ts WHERE "Id" = r."ApartmentId" AND "Status" = 'Booked';
      IF FOUND THEN
        PERFORM pg_temp.dc_audit('Apartment', r."ApartmentId", 'StatusChanged', jsonb_build_object('Status', 'Booked'), jsonb_build_object('Status', 'Free'));
      END IF;
    END IF;
    UPDATE "Deals" SET "BookingId" = NULL WHERE "BookingId" = r."Id";
    DELETE FROM "Bookings" WHERE "Id" = r."Id";
  END LOOP;
  FOR r IN
    SELECT l."Id", l."Name" FROM "Leads" l
    WHERE l."OrganizationId" = org AND (coalesce(l."Comment", '') LIKE 'Демо-данные%' OR l."Name" LIKE 'Демо-покупатель%')
  LOOP
    DELETE FROM "Leads" WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('Lead', r."Id", 'Deleted', jsonb_build_object('Name', r."Name"), jsonb_build_object('reason', 'демо-заявка'));
    RAISE NOTICE 'Удалить демо-заявку «%»', r."Name";
  END LOOP;

  -- Демо-клиенты без сделок, броней, кошелька, отзывов и учётки.
  FOR r IN
    SELECT c."Id", c."FullName" FROM "Customers" c
    WHERE c."OrganizationId" = org AND c."UserId" IS NULL
      AND (c."FullName" LIKE 'Демо-покупатель%' OR c."Phone" LIKE '+99290009%' OR c."Phone" LIKE '+9929000000%')
      AND NOT EXISTS (SELECT 1 FROM "Deals" x WHERE x."CustomerId" = c."Id")
      AND NOT EXISTS (SELECT 1 FROM "Bookings" k WHERE k."CustomerId" = c."Id")
      AND NOT EXISTS (SELECT 1 FROM "Wallets" w WHERE w."CustomerId" = c."Id")
      AND NOT EXISTS (SELECT 1 FROM "Reviews" v WHERE v."CustomerId" = c."Id")
  LOOP
    DELETE FROM "Customers" WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('Customer', r."Id", 'Deleted', jsonb_build_object('FullName', r."FullName"), jsonb_build_object('reason', 'демо-клиент без сделок'));
    RAISE NOTICE 'Удалить демо-клиента «%»', r."FullName";
  END LOOP;

  -- Не демо — только перечислить (владелец решит сам).
  FOR r IN
    SELECT l."Name", l."Phone", l."Source", l."Status", b."NameRu" AS building, a."Number" FROM "Leads" l
    LEFT JOIN "Buildings" b ON b."Id" = l."BuildingId" LEFT JOIN "Apartments" a ON a."Id" = l."ApartmentId"
    WHERE l."OrganizationId" = org AND l."Phone" NOT LIKE '+9929000010%'   -- кроме демо-заявок этого скрипта
    ORDER BY l."CreatedAt"
  LOOP
    RAISE NOTICE '  остаётся заявка «%» (%, %, %, %, кв. %) — не демо, не трогается', r."Name", r."Phone", r."Source", r."Status", coalesce(r.building, '—'), coalesce(r."Number"::text, '—');
  END LOOP;
  FOR r IN
    SELECT b."NameRu", a."Number", k."Status", k."ExpiresAt" FROM "Bookings" k JOIN "Apartments" a ON a."Id" = k."ApartmentId"
    JOIN "Floors" f ON f."Id" = a."FloorId" JOIN "Buildings" b ON b."Id" = f."BuildingId"
    WHERE b."OrganizationId" = org AND k."Status" = 'Active'
  LOOP
    RAISE NOTICE '  остаётся активная бронь: %, кв. % (до %) — не трогается', r."NameRu", r."Number", r."ExpiresAt";
  END LOOP;
  FOR r IN
    SELECT c."FullName", c."Phone" FROM "Customers" c
    WHERE c."OrganizationId" = org AND NOT EXISTS (SELECT 1 FROM "Deals" x WHERE x."CustomerId" = c."Id")
      AND c."Email" IS DISTINCT FROM 'demo-buyer@binosoz.tj'
    ORDER BY c."CreatedAt"
  LOOP
    RAISE NOTICE '  остаётся клиент без сделок «%» (%) — не демо, не трогается', r."FullName", r."Phone";
  END LOOP;

  -- ========== 3. Мусор от ручных тестов ==========
  FOR r IN SELECT "Id", "Name", "Text" FROM "MessageTemplates" WHERE "OrganizationId" = org AND "Name" = 'Wablon' LOOP
    DELETE FROM "MessageTemplates" WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('MessageTemplate', r."Id", 'Deleted', jsonb_build_object('Name', r."Name", 'Text', r."Text"), jsonb_build_object('reason', 'тестовый шаблон'));
    RAISE NOTICE 'Удалить тестовый шаблон сообщения «%»', r."Name";
  END LOOP;
  FOR r IN
    SELECT t."Id", t."Name" FROM "ContractTemplates" t
    WHERE t."OrganizationId" = org AND NOT t."IsActive" AND t."Name" = 'Akt'
      AND NOT EXISTS (SELECT 1 FROM "Documents" o WHERE o."TemplateId" = t."Id")
  LOOP
    DELETE FROM "ContractTemplates" WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('ContractTemplate', r."Id", 'Deleted', jsonb_build_object('Name', r."Name", 'IsActive', false), jsonb_build_object('reason', 'тестовый шаблон'));
    RAISE NOTICE 'Удалить отключённый тестовый шаблон договора «%»', r."Name";
  END LOOP;

  -- ========== 4. Сотрудники → блоки A/B/C ==========
  -- Привязка к нескольким домам поддерживается (UserBuildings) — A, B и C.
  user_ids := user_ids || ARRAY(SELECT "Id" FROM "Users" WHERE "Email" IN ('objectadmin@binosoz.tj', 'accountant@binosoz.tj'));
  FOR r IN SELECT DISTINCT u."Id", u."Email" FROM "Users" u WHERE u."Id" = ANY(user_ids) LOOP
    INSERT INTO "UserBuildings" ("UserId", "BuildingId")
    SELECT r."Id", x FROM unnest(ARRAY[blk_a, blk_b, blk_c]) x ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS n = ROW_COUNT;
    IF n > 0 THEN
      PERFORM pg_temp.dc_audit('User', r."Id", 'BuildingsAssigned', NULL, jsonb_build_object('Buildings', ARRAY['A', 'B', 'C'], 'added', n));
      RAISE NOTICE 'Сотрудник % привязан к блокам A, B, C (новых привязок: %)', r."Email", n;
    END IF;
  END LOOP;

  -- ========== 5. Шаблоны сообщений (по имени, без перезаписи) ==========
  FOR r IN SELECT * FROM (VALUES
      ('Приветствие', 'welcome', 'Здравствуйте, {name}! Я ваш менеджер в отделе продаж. Отвечу на вопросы о квартирах, рассрочке и документах — пишите сюда в любое время.'),
      ('Бронь создана', 'booking', '{name}, бронь {apt} оформлена и действует 48 часов. Я свяжусь с вами, чтобы подготовить договор.'),
      ('Напоминание о платеже', 'payment', '{name}, напоминаем: по {apt} ближайший платёж — {amount}. Оплатить можно в личном кабинете или в офисе продаж.'),
      ('Платёж принят', 'payment', '{name}, платёж по {apt} получен, спасибо! График и акт сверки обновлены в личном кабинете.')
    ) AS v(name, type, text)
  LOOP
    IF NOT EXISTS (SELECT 1 FROM "MessageTemplates" WHERE "OrganizationId" = org AND "Name" = r.name) THEN
      lead_id := gen_random_uuid();
      INSERT INTO "MessageTemplates" ("Id", "OrganizationId", "Name", "Text", "Type", "CreatedAt", "UpdatedAt")
      VALUES (lead_id, org, r.name, r.text, r.type, ts, ts);
      PERFORM pg_temp.dc_audit('MessageTemplate', lead_id, 'Created', NULL, jsonb_build_object('Name', r.name, 'Type', r.type));
      RAISE NOTICE 'Создать шаблон сообщения «%»', r.name;
    END IF;
  END LOOP;

  -- ========== 6. Демо-история Блока A (один раз) ==========
  IF EXISTS (SELECT 1 FROM "AuditLog" WHERE "OrganizationId" = org AND "Entity" = 'Organization' AND "Action" = 'DemoConsolidated') THEN
    RAISE NOTICE 'Демо-история Блока A уже создана — не создаётся повторно';
    RETURN;
  END IF;

  -- Менеджер сделок: демо-менеджер (его видит жюри в CRM), иначе первый менеджер организации; касса — бухгалтер.
  SELECT u."Id" INTO manager_id FROM "Users" u JOIN "UserRoles" ur ON ur."UserId" = u."Id" JOIN "Roles" ro ON ro."Id" = ur."RoleId"
  WHERE u."OrganizationId" = org AND u."IsActive" AND ro."Name" IN ('Manager', 'Owner', 'ObjectAdmin')
  ORDER BY (u."Email" = 'demo-manager@binosoz.tj') DESC, (ro."Name" = 'Manager') DESC, u."Email" LIMIT 1;
  SELECT u."Id" INTO accountant_id FROM "Users" u JOIN "UserRoles" ur ON ur."UserId" = u."Id" JOIN "Roles" ro ON ro."Id" = ur."RoleId"
  WHERE u."OrganizationId" = org AND u."IsActive" AND ro."Name" IN ('Accountant', 'Owner')
  ORDER BY (u."Email" = 'accountant@binosoz.tj') DESC, (ro."Name" = 'Accountant') DESC, u."Email" LIMIT 1;
  IF manager_id IS NULL OR accountant_id IS NULL THEN
    RAISE EXCEPTION 'Нет менеджера или бухгалтера в организации — демо-сделкам и кассе некого указать автором';
  END IF;
  SELECT c."Id", c."UserId" INTO buyer_cust, buyer_user FROM "Customers" c
  WHERE c."OrganizationId" = org AND c."Email" = 'demo-buyer@binosoz.tj' AND c."UserId" IS NOT NULL ORDER BY c."CreatedAt" LIMIT 1;
  IF buyer_cust IS NULL THEN
    RAISE NOTICE 'Демо-покупателя (demo-buyer@binosoz.tj) нет — его сделка не создаётся';
  ELSE
    UPDATE "Customers" SET "HomeBuildingId" = blk_a, "UpdatedAt" = ts WHERE "Id" = buyer_cust AND "HomeBuildingId" IS DISTINCT FROM blk_a;
  END IF;

  -- Сделки: № | покупатель | телефон | вид | комнат | этаж | этап | дата | взнос % | месяцев | начало графика | оплата | источник | заявка
  -- оплата: full — весь график оплачен; current — оплачено всё, срок чего наступил; overdue1 — то же, кроме последнего
  -- наступившего (просрочка); none — график без платежей.
  FOR d IN SELECT * FROM (VALUES
      (1,  'Фарход Назаров',    '+992900001001', 'Residential', 1, 5,  'Completed', date '2026-06-04', 50, 3,  date '2026-06-08', 'full',  'Office',  'Converted'),
      (2,  'Мадина Рахимова',   '+992900001002', 'Residential', 0, 7,  'Completed', date '2026-06-23', 40, 2,  date '2026-06-25', 'full',  NULL,      NULL),
      (3,  'Шерзод Каримов',    '+992900001003', 'Residential', 4, 12, 'Completed', date '2026-07-14', 30, 4,  date '2026-07-16', 'full',  NULL,      NULL),
      (4,  'Нигина Саидова',    '+992900001004', 'Residential', 2, 9,  'Completed', date '2026-08-06', 50, 3,  date '2026-08-10', 'full',  'Social',  'Converted'),
      (5,  NULL,                NULL,            'Residential', 2, 14, 'Payment',   NULL,             30, 24, NULL,             'overdue1', NULL,  NULL),
      (6,  'Джамшед Холов',     '+992900001006', 'Residential', 4, 16, 'Payment',   date '2026-09-03', 30, 24, date '2026-09-05', 'current', 'Website', 'Converted'),
      (7,  'Зарина Юсупова',    '+992900001007', 'Penthouse',   4, 22, 'Payment',   date '2026-10-08', 40, 18, date '2026-10-10', 'current', NULL,    NULL),
      (8,  'Рустам Шарипов',    '+992900001008', 'Residential', 1, 10, 'Contract',  date '2026-10-27', 30, 12, NULL,             'none',  NULL,      NULL),
      (9,  'Гулнора Ахмедова',  '+992900001009', 'Residential', 2, 18, 'Contract',  date '2026-11-12', 20, 24, NULL,             'none',  NULL,      NULL),
      (10, 'Бахтиёр Мирзоев',   '+992900001010', 'Residential', 0, 4,  'Booking',   NULL,             0,  0,  NULL,             NULL,    'Website', 'InProgress'),
      (11, 'Парвина Давлатова', '+992900001011', 'Residential', 4, 8,  'Booking',   NULL,             0,  0,  NULL,             NULL,    NULL,      NULL),
      (12, 'Сухроб Исмоилов',   '+992900001012', 'Residential', 2, 11, 'Lead',      date '2026-11-30', 0,  0,  NULL,             NULL,    'Website', 'InProgress'),
      (13, 'Малика Турсунова',  '+992900001013', 'Residential', 1, 6,  'Lead',      date '2026-12-03', 0,  0,  NULL,             NULL,    'Social',  'InProgress'),
      (14, 'Далер Одинаев',     '+992900001014', 'Residential', 4, 20, 'Showing',   date '2026-11-18', 0,  0,  NULL,             NULL,    'Phone',   'InProgress'),
      (15, 'Фируза Каримова',   '+992900001015', 'Residential', 2, 13, 'Cancelled', date '2026-07-29', 0,  0,  NULL,             NULL,    'Office',  'Rejected')
    ) AS v(no, name, phone, kind, rooms, floor, stage, created_on, down_pct, months, start_on, pay, source, lead_status)
    ORDER BY no
  LOOP
    IF d.no = 5 AND buyer_cust IS NULL THEN CONTINUE; END IF;

    -- Квартира: свободная, без брони и открытой сделки, нужного вида; этаж — ближайший к заданному.
    SELECT a."Id", a."Number", a."Price", a."Currency", a."Rooms", a."Area", f."Number" AS floor INTO apt
    FROM "Apartments" a JOIN "Floors" f ON f."Id" = a."FloorId"
    WHERE f."BuildingId" = blk_a AND a."Status" = 'Free' AND a."Kind" = d.kind AND a."Rooms" = d.rooms AND a."Id" <> ALL(used)
      AND NOT EXISTS (SELECT 1 FROM "Bookings" k WHERE k."ApartmentId" = a."Id" AND k."Status" = 'Active')
      AND NOT EXISTS (SELECT 1 FROM "Deals" x WHERE x."ApartmentId" = a."Id" AND x."Stage" <> 'Cancelled')
    ORDER BY abs(f."Number" - d.floor), f."Number", a."Number" LIMIT 1;
    IF apt."Id" IS NULL THEN
      RAISE NOTICE 'Сделка %: нет свободной квартиры (% / % комн.) в Блоке A — пропущена', d.no, d.kind, d.rooms;
      CONTINUE;
    END IF;
    used := used || apt."Id";

    -- Даты: демо-покупатель — от текущего месяца (ровно один просроченный платёж при любом дне запуска), брони — сейчас
    -- (бронь держится 48 часов), остальные — фиксированные с июня по декабрь 2026, но не позже сегодняшнего дня.
    IF d.no = 5 THEN
      plan_start := (date_trunc('month', today) - interval '4 months')::date + 14;
      created := plan_start - 6 + time '11:20';
    ELSIF d.stage = 'Booking' THEN
      created := ts - CASE WHEN d.no = 10 THEN interval '5 hours' ELSE interval '20 hours' END;
      plan_start := NULL;
    ELSE
      created := LEAST(d.created_on + time '10:30', ts - interval '1 hour');
      plan_start := CASE WHEN d.pay = 'none' THEN GREATEST(created::date + 21, today + 7) ELSE d.start_on END;
    END IF;

    -- Покупатель.
    IF d.no = 5 THEN
      cust_id := buyer_cust;
    ELSE
      SELECT "Id" INTO cust_id FROM "Customers" WHERE "OrganizationId" = org AND "Phone" = d.phone;
      IF cust_id IS NULL THEN
        cust_id := gen_random_uuid();
        INSERT INTO "Customers" ("Id", "OrganizationId", "FullName", "Phone", "HomeBuildingId", "CreatedAt", "UpdatedAt")
        VALUES (cust_id, org, d.name, d.phone, CASE WHEN d.stage IN ('Contract', 'Payment', 'Completed') THEN blk_a END, created - interval '2 days', created);
        PERFORM pg_temp.dc_audit('Customer', cust_id, 'Created', NULL, jsonb_build_object('FullName', d.name, 'demo', true), created);
      END IF;
    END IF;

    -- Заявка (источник и статус согласованы со сделкой).
    lead_id := NULL;
    IF d.source IS NOT NULL THEN
      lead_id := gen_random_uuid();
      INSERT INTO "Leads" ("Id", "OrganizationId", "BuildingId", "ApartmentId", "Name", "Phone", "Comment", "Source", "Status",
                           "ManagerId", "CreatedAt", "UpdatedAt")
      VALUES (lead_id, org, blk_a, apt."Id", d.name, d.phone,
              CASE d.source WHEN 'Social' THEN 'Написал(а) в Telegram: интересует квартира ' || apt."Number"
                            WHEN 'Phone' THEN 'Звонок: просит показ квартиры ' || apt."Number"
                            WHEN 'Office' THEN 'Пришёл(ла) в офис продаж' ELSE 'Заявка с сайта' END,
              d.source, d.lead_status, manager_id, created - interval '2 days', created);
      PERFORM pg_temp.dc_audit('Lead', lead_id, 'Created', NULL, jsonb_build_object('Name', d.name, 'Source', d.source, 'Status', d.lead_status), created - interval '2 days');
    END IF;

    -- Бронь (этап «Бронь»): 48 часов с момента создания.
    booking_id := NULL;
    IF d.stage = 'Booking' THEN
      booking_id := gen_random_uuid();
      INSERT INTO "Bookings" ("Id", "ApartmentId", "CustomerId", "LeadId", "ExpiresAt", "Status", "CancelReason", "ClientIp", "CreatedAt", "UpdatedAt")
      VALUES (booking_id, apt."Id", cust_id, lead_id, created + interval '48 hours', 'Active', NULL, NULL, created, created);
      PERFORM pg_temp.dc_audit('Booking', booking_id, 'Created', NULL, jsonb_build_object('ApartmentId', apt."Id", 'ExpiresAt', created + interval '48 hours'), created);
    END IF;

    deal_id := gen_random_uuid();
    INSERT INTO "Deals" ("Id", "ApartmentId", "CustomerId", "ManagerId", "BookingId", "Stage", "StageReason", "Price", "Discount",
                         "DiscountReason", "Currency", "CreatedAt", "UpdatedAt")
    VALUES (deal_id, apt."Id", cust_id, manager_id, booking_id, d.stage,
            CASE WHEN d.stage = 'Cancelled' THEN 'Покупатель выбрал квартиру на другом этаже'
                 WHEN d.stage IN ('Contract', 'Payment', 'Completed') THEN 'Демо-данные' END,
            apt."Price", 0, NULL, apt."Currency", created, created);
    PERFORM pg_temp.dc_audit('Deal', deal_id, 'Seeded', NULL,
      jsonb_build_object('demo', true, 'stage', d.stage, 'apartment', apt."Number", 'price', apt."Price", 'currency', apt."Currency"), created);
    deals_n := deals_n + 1;

    -- Статус квартиры — как Deal.ChangeStage: бронь → Booked, договор/оплата/завершена → Sold.
    IF d.stage IN ('Booking', 'Contract', 'Payment', 'Completed') THEN
      s := CASE WHEN d.stage = 'Booking' THEN 'Booked' ELSE 'Sold' END;
      UPDATE "Apartments" SET "Status" = s, "UpdatedAt" = ts WHERE "Id" = apt."Id";
      PERFORM pg_temp.dc_audit('Apartment', apt."Id", 'StatusChanged', jsonb_build_object('Status', 'Free'), jsonb_build_object('Status', s, 'DealId', deal_id));
    END IF;

    RAISE NOTICE 'Создать сделку %: % — Блок A, кв. % (% эт., % комн., % м²), %, % %, с %',
      d.no, coalesce(d.name, 'Демо-покупатель (demo-buyer@binosoz.tj)'), apt."Number", apt.floor, apt."Rooms", apt."Area", d.stage, apt."Price", apt."Currency", created::date;

    -- График и платежи (как PaymentScheduleCalculator.Build и PaymentService: TJS по курсу на дату оплаты).
    IF d.months > 0 THEN
      total := apt."Price";
      months := d.months;
      down := round(total * d.down_pct / 100.0, 0);
      rest := total - down;
      monthly := round(rest / months, 0);
      last_amt := rest - monthly * (months - 1);
      plan_id := gen_random_uuid();
      INSERT INTO "PaymentPlans" ("Id", "DealId", "DownPaymentPct", "Months", "PaymentDay", "StartDate", "CreatedAt", "UpdatedAt")
      VALUES (plan_id, deal_id, d.down_pct, months, LEAST(extract(day FROM plan_start)::int, 28), plan_start, created, created);
      PERFORM pg_temp.dc_audit('PaymentPlan', plan_id, 'Created', NULL,
        jsonb_build_object('DealId', deal_id, 'DownPaymentPct', d.down_pct, 'Months', months, 'StartDate', plan_start), created);
      IF down > 0 THEN
        INSERT INTO "PaymentScheduleItems" ("Id", "PlanId", "Kind", "DueDate", "AmountDue", "AmountPaid", "Status", "CreatedAt", "UpdatedAt")
        VALUES (gen_random_uuid(), plan_id, 'DownPayment', plan_start, down, 0, 'Pending', created, created);
      END IF;
      FOR k IN 1..months LOOP
        due := (plan_start + make_interval(months => k))::date;
        due := make_date(extract(year FROM due)::int, extract(month FROM due)::int, LEAST(extract(day FROM plan_start)::int, 28));
        INSERT INTO "PaymentScheduleItems" ("Id", "PlanId", "Kind", "DueDate", "AmountDue", "AmountPaid", "Status", "CreatedAt", "UpdatedAt")
        VALUES (gen_random_uuid(), plan_id, 'Monthly', due, CASE WHEN k = months THEN last_amt ELSE monthly END, 0, 'Pending', created, created);
      END LOOP;

      -- Какие строки оплачены.
      cutoff := NULL; wallet_item := NULL;
      IF d.pay = 'full' THEN
        cutoff := 'infinity'::date;
      ELSIF d.pay = 'current' THEN
        cutoff := today;
      ELSIF d.pay = 'overdue1' THEN
        SELECT max("DueDate") INTO last_past FROM "PaymentScheduleItems" WHERE "PlanId" = plan_id AND "DueDate" < today;
        cutoff := last_past - 1;            -- последняя наступившая строка — просрочена
        SELECT "Id" INTO wallet_item FROM "PaymentScheduleItems"
        WHERE "PlanId" = plan_id AND "Kind" = 'Monthly' AND "DueDate" <= cutoff ORDER BY "DueDate" DESC LIMIT 1;
      END IF;

      paid_total := 0;
      IF cutoff IS NOT NULL THEN
        FOR it IN SELECT * FROM "PaymentScheduleItems" WHERE "PlanId" = plan_id AND "DueDate" <= cutoff ORDER BY "DueDate", "Kind" LOOP
          due := LEAST(it."DueDate" - (it."AmountDue"::int % 3), today);   -- платят в срок или чуть раньше
          rate := pg_temp.dc_rate(due);
          pay_id := gen_random_uuid();
          IF it."Id" = wallet_item THEN
            -- Оплата с кошелька демо-покупателя (как WalletService.PayAsync: онлайн-платёж в валюте сделки).
            SELECT * INTO wallet FROM "Wallets" WHERE "CustomerId" = buyer_cust;
            wallet_usd := CASE WHEN wallet."Id" IS NULL THEN NULL
                               WHEN wallet."Currency" = 'USD' THEN wallet."Balance"
                               ELSE round(wallet."Balance" / pg_temp.dc_rate(today), 2) END;
            IF wallet."Id" IS NULL OR wallet_usd < it."AmountDue" THEN
              RAISE NOTICE 'Кошелёк демо-покупателя: % — платёж записан как обычный', CASE WHEN wallet."Id" IS NULL THEN 'нет кошелька' ELSE 'на балансе меньше платежа' END;
              wallet_item := NULL;
            END IF;
          END IF;
          IF it."Id" = wallet_item THEN
            gid := 'mock_' || gen_random_uuid();
            tjs := round(it."AmountDue" * rate, 2);
            INSERT INTO "Payments" ("Id", "DealId", "Amount", "Currency", "RateUsed", "AmountInDealCurrency", "AmountTjs", "PaidAt", "Method",
                                    "Comment", "ReversalOfId", "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (pay_id, deal_id, it."AmountDue", 'USD', rate, it."AmountDue", tjs, due, 'Card',
                    'Онлайн-оплата картой (Mock, ' || gid || ')', NULL, NULL, due + time '14:05', due + time '14:05');
            INSERT INTO "OnlinePayments" ("Id", "DealId", "Provider", "GatewayPaymentId", "Amount", "Currency", "Status", "PaidAt", "PaymentId",
                                          "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), deal_id, 'Mock', gid, it."AmountDue", 'USD', 'Paid', due + time '14:05', pay_id, buyer_user,
                    due + time '14:04', due + time '14:05');
            -- Кошелёк: перевод в USD (решение владельца — всё в USD), затем списание.
            IF wallet."Currency" <> 'USD' THEN
              PERFORM pg_temp.dc_audit('Wallet', wallet."Id", 'CurrencyChanged', jsonb_build_object('Balance', wallet."Balance", 'Currency', wallet."Currency"),
                jsonb_build_object('Balance', wallet_usd, 'Currency', 'USD', 'Rate', pg_temp.dc_rate(today), 'reason', 'сделка в Блоке A — в USD'));
              RAISE NOTICE 'Кошелёк демо-покупателя: % % → % USD по курсу %', wallet."Balance", wallet."Currency", wallet_usd, pg_temp.dc_rate(today);
            END IF;
            UPDATE "Wallets" SET "Currency" = 'USD', "Balance" = wallet_usd - it."AmountDue", "LastOperationAt" = due + time '14:05', "UpdatedAt" = ts
            WHERE "Id" = wallet."Id";
            PERFORM pg_temp.dc_audit('Wallet', wallet."Id", 'WalletDebited', jsonb_build_object('Balance', wallet_usd),
              jsonb_build_object('Balance', wallet_usd - it."AmountDue", 'Currency', 'USD', 'GatewayPaymentId', gid), due + time '14:05');
            RAISE NOTICE '  платёж % USD с кошелька (%), остаток кошелька % USD', it."AmountDue", due, wallet_usd - it."AmountDue";
            INSERT INTO "CashTransactions" ("Id", "BuildingId", "Amount", "Currency", "RateUsed", "AmountTjs", "Direction", "Category", "Description",
                                            "DealId", "ReversalOfId", "OperationDate", "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), blk_a, it."AmountDue", 'USD', rate, tjs, 'Income', 'ApartmentPayment',
                    'Онлайн-оплата с кошелька: Демо-покупатель, кв. ' || apt."Number", deal_id, NULL, due, accountant_id, due + time '14:05', due + time '14:05');
          ELSE
            tjs := round(it."AmountDue" * rate, 2);
            method := CASE WHEN it."Kind" = 'DownPayment' THEN 'BankTransfer' WHEN extract(month FROM due)::int % 2 = 0 THEN 'Cash' ELSE 'Card' END;
            INSERT INTO "Payments" ("Id", "DealId", "Amount", "Currency", "RateUsed", "AmountInDealCurrency", "AmountTjs", "PaidAt", "Method",
                                    "Comment", "ReversalOfId", "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (pay_id, deal_id, tjs, 'TJS', rate, round(tjs / rate, 2), tjs, due, method,
                    CASE WHEN it."Kind" = 'DownPayment' THEN 'Первоначальный взнос' END, NULL, accountant_id, due + time '12:00', due + time '12:00');
            INSERT INTO "CashTransactions" ("Id", "BuildingId", "Amount", "Currency", "RateUsed", "AmountTjs", "Direction", "Category", "Description",
                                            "DealId", "ReversalOfId", "OperationDate", "CreatedById", "CreatedAt", "UpdatedAt")
            VALUES (gen_random_uuid(), blk_a, tjs, 'TJS', NULL, tjs, 'Income', 'ApartmentPayment',
                    CASE WHEN it."Kind" = 'DownPayment' THEN 'Первоначальный взнос' ELSE 'Платёж по графику' END || ': '
                      || coalesce(d.name, 'Демо-покупатель') || ', кв. ' || apt."Number",
                    deal_id, NULL, due, accountant_id, due + time '12:00', due + time '12:00');
          END IF;
          PERFORM pg_temp.dc_audit('Payment', pay_id, 'Created', NULL,
            (SELECT jsonb_build_object('Amount', p."Amount", 'Currency', p."Currency", 'RateUsed', p."RateUsed", 'AmountInDealCurrency', p."AmountInDealCurrency",
                                       'AmountTjs', p."AmountTjs", 'PaidAt', p."PaidAt", 'Method', p."Method") FROM "Payments" p WHERE p."Id" = pay_id),
            due + time '12:00');
          paid_total := paid_total + it."AmountDue";
          payments_n := payments_n + 1; cash_n := cash_n + 1;
        END LOOP;
      END IF;

      -- Строки графика — как PaymentPlan.ApplyPayments.
      FOR it IN SELECT "Id", "AmountDue" FROM "PaymentScheduleItems" WHERE "PlanId" = plan_id ORDER BY "DueDate", "Kind" LOOP
        amt := LEAST(it."AmountDue", paid_total);
        paid_total := paid_total - amt;
        UPDATE "PaymentScheduleItems" SET "AmountPaid" = amt,
          "Status" = CASE WHEN amt = 0 THEN 'Pending' WHEN amt < it."AmountDue" THEN 'PartiallyPaid' ELSE 'Paid' END
        WHERE "Id" = it."Id";
      END LOOP;
    END IF;

    -- Выданные онлайн PDF («Сэкономлено бумаги»): график и акт сверки по сделкам с платежами.
    IF d.stage IN ('Payment', 'Completed') THEN
      INSERT INTO "IssuedPdfs" ("Id", "OrganizationId", "DealId", "Kind", "PageCount", "CreatedAt", "UpdatedAt")
      VALUES (gen_random_uuid(), org, deal_id, 'Schedule', 2, created + interval '3 days', created + interval '3 days'),
             (gen_random_uuid(), org, deal_id, 'Statement', 1, LEAST(created + interval '40 days', ts - interval '2 hours'), LEAST(created + interval '40 days', ts - interval '2 hours'));
    END IF;

    -- Демо-покупатель: чат с менеджером, материалы квартиры, ещё один график в PDF.
    IF d.no = 5 THEN
      INSERT INTO "IssuedPdfs" ("Id", "OrganizationId", "DealId", "Kind", "PageCount", "CreatedAt", "UpdatedAt")
      VALUES (gen_random_uuid(), org, deal_id, 'Statement', 1, ts - interval '3 days', ts - interval '3 days');
      INSERT INTO "ChatMessages" ("Id", "DealId", "SenderId", "FromCustomer", "Text", "ReadAt", "CreatedAt", "UpdatedAt")
      SELECT gen_random_uuid(), deal_id, CASE WHEN m.buyer THEN buyer_user ELSE manager_id END, m.buyer, m.text,
             CASE WHEN m.unread THEN NULL ELSE LEAST(created + m.after + interval '20 minutes', ts) END,
             LEAST(created + m.after, ts - interval '1 hour'), LEAST(created + m.after, ts - interval '1 hour')
      FROM (VALUES
        (false, 'Здравствуйте! Я ваш менеджер по квартире ' || apt."Number" || ' в Блоке A. Договор подписан, график платежей — в кабинете.', interval '1 day', false),
        (true,  'Спасибо! Первоначальный взнос оплатил переводом. Когда следующий платёж?', interval '1 day 3 hours', false),
        (false, 'Взнос получен. Следующий — ежемесячный, дата и сумма — в разделе «Платежи». Можно платить с кошелька в кабинете.', interval '1 day 4 hours', false),
        (true,  'Можно ли посмотреть квартиру на объекте?', interval '45 days', false),
        (false, 'Да, по субботам с 10:00 до 13:00 — с прорабом. Возьмите паспорт, на площадке выдадут каску.', interval '45 days 2 hours', false),
        (true,  'Оплатил очередной платёж с кошелька, проверьте, пожалуйста.', interval '75 days', false),
        (false, 'Платёж поступил, акт сверки обновлён. Напоминаю: по последнему платежу срок уже прошёл — оплатите, пожалуйста, когда будет возможность.', interval '110 days', true)
      ) AS m(buyer, text, after, unread);
      INSERT INTO "ConstructionMaterials" ("Id", "ApartmentId", "Name", "Unit", "Quantity", "PricePerUnit", "Currency", "PhotoPath", "PhotoContentType", "CreatedAt", "UpdatedAt")
      SELECT gen_random_uuid(), apt."Id", m.name, m.unit, m.qty, m.price, 'TJS', NULL, NULL, created + interval '30 days', created + interval '30 days'
      FROM (VALUES
        ('Плитка керамическая (пол, санузел)', 'SquareMeter', 18.5, 115.00),
        ('Цемент М400, мешок 50 кг', 'Piece', 40, 62.00),
        ('Арматура А500С Ø12', 'Kilogram', 350, 9.80),
        ('Гипсокартон влагостойкий 12,5 мм', 'Piece', 24, 68.00),
        ('Шпаклёвка финишная, мешок 25 кг', 'Piece', 12, 74.00),
        ('Кабель ВВГнг 3×2,5', 'Piece', 2, 640.00)
      ) AS m(name, unit, qty, price);
      PERFORM pg_temp.dc_audit('Apartment', apt."Id", 'MaterialsSeeded', NULL, jsonb_build_object('items', 6));
    END IF;
  END LOOP;

  -- Новые заявки без сделок.
  FOR r IN SELECT * FROM (VALUES
      ('Абдулло Раджабов', '+992900001016', 'Website', 'Заявка с сайта: интересует 2-комнатная в рассрочку', date '2026-12-04'),
      ('Ситора Назарова',  '+992900001017', 'Phone',   'Звонок: спрашивала про пентхаус и паркинг', date '2026-12-01')
    ) AS v(name, phone, source, comment, on_date)
  LOOP
    lead_id := gen_random_uuid();
    created := LEAST(r.on_date + time '15:10', ts - interval '30 minutes');
    INSERT INTO "Leads" ("Id", "OrganizationId", "BuildingId", "ApartmentId", "Name", "Phone", "Comment", "Source", "Status", "ManagerId", "CreatedAt", "UpdatedAt")
    VALUES (lead_id, org, blk_a, NULL, r.name, r.phone, r.comment, r.source, 'New', NULL, created, created);
    PERFORM pg_temp.dc_audit('Lead', lead_id, 'Created', NULL, jsonb_build_object('Name', r.name, 'Source', r.source, 'Status', 'New'), created);
  END LOOP;

  -- Касса Блока A: расходы с понятными основаниями (приход — платежи покупателей выше).
  FOR r IN SELECT * FROM (VALUES
      (date '2026-06-12', 'Materials',    -168000.00, 'Бетон В25 и арматура: фундаментная плита'),
      (date '2026-06-30', 'Salaries',     -72000.00,  'Зарплата бригады за июнь'),
      (date '2026-07-15', 'Construction', -45000.00,  'Аренда башенного крана, июль'),
      (date '2026-07-31', 'Salaries',     -76000.00,  'Зарплата бригады за июль'),
      (date '2026-08-20', 'Materials',    -132500.00, 'Бетон и арматура: каркас 1–5 этажей'),
      (date '2026-08-31', 'Salaries',     -78000.00,  'Зарплата бригады за август'),
      (date '2026-09-30', 'Salaries',     -81000.00,  'Зарплата бригады за сентябрь'),
      (date '2026-10-14', 'Materials',    -118400.00, 'Кирпич и газоблок: стены 1–8 этажей'),
      (date '2026-10-31', 'Salaries',     -81000.00,  'Зарплата бригады за октябрь'),
      (date '2026-11-18', 'Marketing',    -12500.00,  'Печать буклетов и баннер на объекте'),
      (date '2026-11-30', 'Salaries',     -84000.00,  'Зарплата бригады за ноябрь')
    ) AS v(on_date, category, amount, descr)
  LOOP
    IF r.on_date > today THEN CONTINUE; END IF;
    pay_id := gen_random_uuid();
    INSERT INTO "CashTransactions" ("Id", "BuildingId", "Amount", "Currency", "RateUsed", "AmountTjs", "Direction", "Category", "Description",
                                    "DealId", "ReversalOfId", "OperationDate", "CreatedById", "CreatedAt", "UpdatedAt")
    VALUES (pay_id, blk_a, r.amount, 'TJS', NULL, r.amount, 'Expense', r.category, r.descr, NULL, NULL, r.on_date, accountant_id,
            r.on_date + time '16:00', r.on_date + time '16:00');
    PERFORM pg_temp.dc_audit('CashTransaction', pay_id, 'Created', NULL, jsonb_build_object('Amount', r.amount, 'Category', r.category, 'Description', r.descr), r.on_date + time '16:00');
    cash_n := cash_n + 1;
  END LOOP;

  -- Стройка A/B/C: прежние этапы без фото заменяются; этапы с фото остаются (фото не выдумываем и не удаляем).
  FOR r IN
    SELECT g."Id", g."Name", g."Percent", b."BlockCode" FROM "ConstructionStages" g JOIN "Buildings" b ON b."Id" = g."BuildingId"
    WHERE g."BuildingId" IN (blk_a, blk_b, blk_c) AND NOT EXISTS (SELECT 1 FROM "ConstructionPhotos" p WHERE p."StageId" = g."Id")
  LOOP
    DELETE FROM "ConstructionStages" WHERE "Id" = r."Id";
    PERFORM pg_temp.dc_audit('ConstructionStage', r."Id", 'Deleted', jsonb_build_object('Name', r."Name", 'Percent', r."Percent"), jsonb_build_object('reason', 'заменён демо-этапами'));
    RAISE NOTICE 'Заменить этап стройки Блока %: «%» (% %%)', r."BlockCode", r."Name", r."Percent";
  END LOOP;
  FOR r IN SELECT * FROM (VALUES
      ('A', 1, 'Котлован и фундаментная плита', 100, date '2026-06-26'),
      ('A', 2, 'Подземный паркинг (−2, −1)',    100, date '2026-07-30'),
      ('A', 3, 'Каркас: 1–10 этажи',            100, date '2026-09-28'),
      ('A', 4, 'Каркас: 11–22 этажи',           55,  date '2026-11-27'),
      ('A', 5, 'Стены и перегородки',           30,  date '2026-11-27'),
      ('A', 6, 'Фасад',                         0,   date '2026-11-27'),
      ('B', 1, 'Котлован и фундаментная плита', 100, date '2026-08-21'),
      ('B', 2, 'Подземный паркинг (−2, −1)',    70,  date '2026-11-20'),
      ('B', 3, 'Каркас: 1–10 этажи',            10,  date '2026-11-20'),
      ('C', 1, 'Разрешение на строительство',   100, date '2026-06-05'),
      ('C', 2, 'Котлован',                      40,  date '2026-11-13')
    ) AS v(blk, sort, name, pct, on_date)
  LOOP
    lead_id := gen_random_uuid();
    INSERT INTO "ConstructionStages" ("Id", "BuildingId", "Name", "Percent", "SortOrder", "CreatedAt", "UpdatedAt")
    VALUES (lead_id, CASE r.blk WHEN 'A' THEN blk_a WHEN 'B' THEN blk_b ELSE blk_c END, r.name, r.pct, r.sort,
            LEAST(r.on_date + time '18:00', ts), LEAST(r.on_date + time '18:00', ts));
    PERFORM pg_temp.dc_audit('ConstructionStage', lead_id, 'Created', NULL, jsonb_build_object('Block', r.blk, 'Name', r.name, 'Percent', r.pct));
  END LOOP;

  -- «Усто»: рабочие Блока A и явка за последние 2 недели (без воскресений).
  FOR r IN SELECT * FROM (VALUES
      (1, 'Абдуманнон Шарипов', '+992900002001', 'Прораб'),
      (2, 'Исмоил Курбонов',    '+992900002002', 'Каменщик'),
      (3, 'Фаридун Самадов',    '+992900002003', 'Арматурщик'),
      (4, 'Комрон Хасанов',     '+992900002004', 'Сварщик'),
      (5, 'Наврӯз Алиев',       '+992900002005', 'Бетонщик'),
      (6, 'Сайфулло Мирзоев',   '+992900002006', 'Электрик'),
      (7, 'Акбар Раҳимов',      '+992900002007', 'Крановщик')
    ) AS v(no, name, phone, specialty)
  LOOP
    worker_id := gen_random_uuid();
    INSERT INTO "Workers" ("Id", "BuildingId", "FullName", "Phone", "Specialty", "IsActive", "CreatedAt", "UpdatedAt")
    VALUES (worker_id, blk_a, r.name, r.phone, r.specialty, true, ts - interval '60 days', ts - interval '60 days');
    PERFORM pg_temp.dc_audit('Worker', worker_id, 'Created', NULL, jsonb_build_object('FullName', r.name, 'Specialty', r.specialty));
    FOR k IN 1..14 LOOP
      wd := today - k;
      CONTINUE WHEN extract(isodow FROM wd) = 7;            -- воскресенье
      CONTINUE WHEN (k + r.no) % 11 = 0;                    -- изредка нет на объекте
      INSERT INTO "WorkerAttendance" ("Id", "WorkerId", "Date", "CheckInTime", "CheckOutTime", "Note", "CreatedAt", "UpdatedAt")
      VALUES (gen_random_uuid(), worker_id, wd,
              time '07:40' + make_interval(mins => (k * 7 + r.no * 5) % 35),
              time '17:00' + make_interval(mins => (k * 11 + r.no * 3) % 60),
              CASE WHEN extract(isodow FROM wd) = 6 THEN 'Суббота: короткий день по графику' END,
              wd + time '08:00', wd + time '18:00');
    END LOOP;
  END LOOP;

  PERFORM pg_temp.dc_audit('Organization', org, 'DemoConsolidated', NULL,
    jsonb_build_object('deletedBuildings', cardinality(old_ids), 'deals', deals_n, 'payments', payments_n, 'cash', cash_n, 'block', 'A'));
  RAISE NOTICE 'Итого создать: сделок %, платежей %, кассовых операций %, заявок 10, этапов стройки 11, рабочих 7, шаблонов — до 4',
    deals_n, payments_n, cash_n;
END $$;

-- ========== Проверка (в режиме проверки — как будет после применения) ==========
\echo '--- Дома организации'
SELECT b."BlockCode" AS "Блок", b."NameRu" AS "Дом", b."IsPublished" AS "На сайте",
       count(a."Id") FILTER (WHERE a."Status" = 'Free') AS "Свободно",
       count(a."Id") FILTER (WHERE a."Status" = 'Booked') AS "Бронь",
       count(a."Id") FILTER (WHERE a."Status" = 'Sold') AS "Продано",
       count(a."Id") AS "Всего"
FROM "Buildings" b LEFT JOIN "Apartments" a ON a."BuildingId" = b."Id"
WHERE b."OrganizationId" = '01a20000-0000-7000-8000-000000000001'
GROUP BY b."Id", b."BlockCode", b."NameRu", b."IsPublished" ORDER BY b."SortOrder", b."BlockCode";

\echo '--- Сделки по этапам'
SELECT x."Stage" AS "Этап", count(*) AS "Сделок", sum(x."Price") AS "Сумма", min(x."Currency") AS "Валюта"
FROM "Deals" x JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Buildings" b ON b."Id" = a."BuildingId"
WHERE b."OrganizationId" = '01a20000-0000-7000-8000-000000000001' GROUP BY x."Stage" ORDER BY 1;

\echo '--- Поступления (платежи) и приход кассы от покупателей по месяцам, TJS — должны совпадать'
SELECT m."Месяц", coalesce(p.tjs, 0) AS "Поступления", coalesce(c.tjs, 0) AS "Касса: оплаты покупателей",
       coalesce(p.tjs, 0) = coalesce(c.tjs, 0) AS "Сходится"
FROM (SELECT to_char(g, 'YYYY-MM') AS "Месяц" FROM generate_series(date '2026-06-01', date_trunc('month', now()), interval '1 month') g) m
LEFT JOIN (SELECT to_char(p."PaidAt", 'YYYY-MM') AS mon, sum(p."AmountTjs") AS tjs FROM "Payments" p
           JOIN "Deals" x ON x."Id" = p."DealId" JOIN "Apartments" a ON a."Id" = x."ApartmentId" JOIN "Buildings" b ON b."Id" = a."BuildingId"
           WHERE b."OrganizationId" = '01a20000-0000-7000-8000-000000000001' GROUP BY 1) p ON p.mon = m."Месяц"
LEFT JOIN (SELECT to_char(t."OperationDate", 'YYYY-MM') AS mon, sum(t."AmountTjs") AS tjs FROM "CashTransactions" t
           JOIN "Buildings" b ON b."Id" = t."BuildingId"
           WHERE b."OrganizationId" = '01a20000-0000-7000-8000-000000000001' AND t."Category" = 'ApartmentPayment' GROUP BY 1) c ON c.mon = m."Месяц"
ORDER BY 1;

\echo '--- Касса по домам, TJS'
SELECT b."NameRu" AS "Дом",
       sum(t."AmountTjs") FILTER (WHERE t."Direction" = 'Income') AS "Приход",
       -sum(t."AmountTjs") FILTER (WHERE t."Direction" = 'Expense') AS "Расход",
       sum(t."AmountTjs") AS "Остаток"
FROM "CashTransactions" t JOIN "Buildings" b ON b."Id" = t."BuildingId"
WHERE b."OrganizationId" = '01a20000-0000-7000-8000-000000000001' GROUP BY b."NameRu" ORDER BY 1;

\echo '--- Демо-покупатель: сделки, кошелёк'
SELECT b."NameRu" AS "Дом", a."Number" AS "Кв.", x."Stage" AS "Этап", x."Price" AS "Цена", x."Currency" AS "Валюта",
       (SELECT count(*) FROM "Payments" p WHERE p."DealId" = x."Id") AS "Платежей",
       (SELECT count(*) FROM "PaymentScheduleItems" i JOIN "PaymentPlans" pl ON pl."Id" = i."PlanId"
        WHERE pl."DealId" = x."Id" AND i."Status" <> 'Paid' AND i."DueDate" < (now() AT TIME ZONE 'Asia/Dushanbe')::date) AS "Просрочено",
       w."Balance" AS "Кошелёк", w."Currency" AS "Валюта кошелька"
FROM "Customers" c JOIN "Deals" x ON x."CustomerId" = c."Id" JOIN "Apartments" a ON a."Id" = x."ApartmentId"
JOIN "Buildings" b ON b."Id" = a."BuildingId" LEFT JOIN "Wallets" w ON w."CustomerId" = c."Id"
WHERE c."Email" = 'demo-buyer@binosoz.tj';

\if :apply
COMMIT;
\echo 'Применено (apply=true). Дальше: --fix-demo-contracts и перезапуск webapi (docs/DEPLOY.md).'
\else
ROLLBACK;
\echo 'Режим проверки: ничего не изменено (ROLLBACK). Применить: -v apply=true'
\endif
