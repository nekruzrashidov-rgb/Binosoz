-- Demo catalog for an empty production database (Render): «Rich Tower», Dushanbe, 20 floors, 160 apartments.
--
-- Run once against the Render PostgreSQL (External Database URL from the Render dashboard):
--   psql "postgresql://USER:PASSWORD@HOST/DB?sslmode=require" -f backend/scripts/seed.sql
--
-- * Idempotent: the demo house is created only while the organization has no buildings at all, with the fixed Id
--   01a20000-0000-7000-8000-0000000000d1. Buildings are never looked up by name (audit 29.11: the owner renamed the house
--   in the CRM and the next run created a duplicate) — the other blocks take the organization's houses without a block.
-- * Atomic: everything is one DO block — on any error nothing is left half-written.
-- * Floors: 0 (commercial, no apartments) and 1–20 (residential), 8 apartments each, numbers floor×100 + slot+1 (101 … 2008).
-- * Types by plan slot: 0–1 — 1 room 42.5 m² at 7 500 TJS/m²; 2–3 — 2 rooms 68.0 m² at 7 000; 4–5 — 3 rooms 92.0 m² at 6 800;
--   6–7 — 4 rooms 118.5 m² at 6 500. Price = ROUND(area × price per m² / 100) × 100, as Apartment.CalculatePrice
--   (PostgreSQL rounds numeric halves away from zero, like MidpointRounding.AwayFromZero). Money is numeric(18,2), currency TJS.
-- * Statuses: floors 1–3, slots 0–1 — Sold (6); floors 1–5, slot 2 — Booked (5); all others — Free (149).
--   A booked apartment gets a real active booking (with a demo lead: a booking needs a customer or a lead) expiring in 48 hours
--   (as the site promises), so managers can cancel, extend or turn it into a deal in the CRM. Sold apartments have no deal: they are catalog data only.
-- * The seed itself is recorded in AuditLog (Building / Seeded).
-- * A second DO block (any run, never overwrites): the demo eco passport and amenities of the building, the organization
--   tariffs and installment terms, marked as demo data — the same values as GreenDemoSeeder.cs. It also replaces the old
--   description «…бизнес-класса…» (an unverified claim) of an already seeded building and fills the Tajik description if empty.
-- * A third DO block (organization marked demo, no issued PDFs yet): demo completed deals for the sold apartments with
--   issued PDFs (3 schedules × 2 pages, 2 statements × 1 page each), so «Зелёный эффект» shows meaningful demo numbers.
-- * A fourth DO block (any run): active demo bookings get ExpiresAt = now() + 48 h again (the CRM funnel shows «47 ч», not
--   «20 дн»).
-- * The generated block «Rich Tower blocks» (once): the blocks A/B/C of the complex as new buildings (all premises free,
--   USD by the price rule) and the site plan.
-- * The block «Дома без блока» (any run): when the organization has published blocks A, B and C, its buildings without
--   a block are hidden from the public site (IsPublished = false, AuditLog Unpublished) — except a building with an
--   active deal (not Completed/Cancelled) or one a user published in the CRM (AuditLog Published with UserId).
--   Their apartments, deals, schedules and payments are not changed.
-- * The first DO block (any run): the default organization still named «Sitora» or «Некруз Резиденс» and the building named
--   «Некруз Резиденс» are renamed to «Rich Tower» (AuditLog Renamed); a name set by the owner is never changed.
-- * The last DO block (any run): the complex's address «г. Душанбе, ул. Немата Карабаева, 22» (the owner's decision of 29.11)
--   for the organization and all its buildings, only where it differs (AuditLog AddressUpdated).
-- Первым делом (каждый запуск): ЖК называется «Rich Tower» (docs/DECISIONS.md, «Rich Tower»). Меняются только прежние
-- имена — организации «Sitora» (имя проекта) и «Некруз Резиденс», дома «Некруз Резиденс»; имя, заданное владельцем, не
-- трогается. Каждое переименование — запись Renamed в AuditLog.
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  old_name text;
  b record;
BEGIN
  SELECT "Name" INTO old_name FROM "Organizations" WHERE "Id" = org AND "Name" IN ('Sitora', 'Некруз Резиденс');
  IF old_name IS NOT NULL THEN
    UPDATE "Organizations" SET "Name" = 'Rich Tower', "UpdatedAt" = now() WHERE "Id" = org;
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'Renamed', jsonb_build_object('Name', old_name),
            jsonb_build_object('Name', 'Rich Tower', 'source', 'scripts/seed.sql'), now(), NULL, now(), now());
    RAISE NOTICE 'Организация «%» переименована в «Rich Tower»', old_name;
  END IF;

  FOR b IN SELECT "Id", "NameTg", "NameEn" FROM "Buildings" WHERE "OrganizationId" = org AND "NameRu" = 'Некруз Резиденс' LOOP
    UPDATE "Buildings" SET "NameRu" = 'Rich Tower',
      "NameTg" = CASE WHEN "NameTg" IN ('Некруз Резиденс', 'Некрӯз Резиденс') THEN 'Rich Tower' ELSE "NameTg" END,
      "NameEn" = CASE WHEN "NameEn" = 'Nekruz Residence' THEN 'Rich Tower' ELSE "NameEn" END,
      "UpdatedAt" = now()
    WHERE "Id" = b."Id";
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', b."Id", 'Renamed',
            jsonb_build_object('NameRu', 'Некруз Резиденс', 'NameTg', b."NameTg", 'NameEn', b."NameEn"),
            jsonb_build_object('NameRu', 'Rich Tower', 'source', 'scripts/seed.sql'), now(), NULL, now(), now());
    RAISE NOTICE 'Дом «Некруз Резиденс» переименован в «Rich Tower»';
  END LOOP;
END $$;

DO $$
DECLARE
  org        constant uuid := '01a20000-0000-7000-8000-000000000001';
  ts         constant timestamptz := now();
  building   constant uuid := '01a20000-0000-7000-8000-0000000000d1';
  floor_id   uuid;
  apt_id     uuid;
  lead_id    uuid;
  f          int;
  slot       int;
  rooms      int;
  area       numeric(18,2);
  ppm        numeric(18,2);
  status     text;
  apt_number int;
  sold_n     int := 0;
  booked_n   int := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Organizations" WHERE "Id" = org) THEN
    RAISE EXCEPTION 'Нет организации по умолчанию %: сначала запустите API, чтобы он создал её', org;
  END IF;

  -- Не по имени (аудит 29.11: владелец переименовал дом в CRM, следующий запуск создал дубль): демо-дом — только в
  -- организации без домов, с фиксированным Id. Дом с этим Id под любым именем — не создаётся и не переименовывается.
  IF EXISTS (SELECT 1 FROM "Buildings" WHERE "Id" = building) OR EXISTS (SELECT 1 FROM "Buildings" WHERE "OrganizationId" = org) THEN
    RAISE NOTICE 'У организации уже есть дома — демо-дом не создаётся';
    RETURN;
  END IF;

  INSERT INTO "Buildings" ("Id", "OrganizationId", "NameRu", "NameTg", "Address", "FloorsCount", "DescriptionRu", "DescriptionTg",
                           "ModelUrl", "CompletionYear", "PlannedApartments", "CreatedAt", "UpdatedAt")
  VALUES (building, org, 'Rich Tower', 'Rich Tower', 'г. Душанбе, ул. Немата Карабаева, 22', 20,
          'Жилой дом на 20 этажей с коммерческим первым этажом', 'Бинои истиқоматии 20-ошёна бо ошёнаи якуми тиҷоратӣ', NULL, 2026, 160, ts, ts);

  -- Commercial floor: no apartments.
  INSERT INTO "Floors" ("Id", "BuildingId", "Number", "PlanImageUrl", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), building, 0, NULL, ts, ts);

  FOR f IN 1..20 LOOP
    floor_id := gen_random_uuid();
    INSERT INTO "Floors" ("Id", "BuildingId", "Number", "PlanImageUrl", "CreatedAt", "UpdatedAt")
    VALUES (floor_id, building, f, NULL, ts, ts);

    FOR slot IN 0..7 LOOP
      IF slot <= 1 THEN rooms := 1; area := 42.5;  ppm := 7500;
      ELSIF slot <= 3 THEN rooms := 2; area := 68.0;  ppm := 7000;
      ELSIF slot <= 5 THEN rooms := 3; area := 92.0;  ppm := 6800;
      ELSE                 rooms := 4; area := 118.5; ppm := 6500;
      END IF;

      IF f <= 3 AND slot <= 1 THEN status := 'Sold';
      ELSIF f <= 5 AND slot = 2 THEN status := 'Booked';
      ELSE status := 'Free';
      END IF;

      apt_id := gen_random_uuid();
      apt_number := f * 100 + slot + 1;
      INSERT INTO "Apartments" ("Id", "FloorId", "BuildingId", "Number", "PlanSlot", "Model3dId", "Rooms", "Area", "PricePerM2", "Price",
                                "Currency", "Status", "CreatedAt", "UpdatedAt")
      VALUES (apt_id, floor_id, building, apt_number, slot, NULL, rooms, area, ppm, ROUND(area * ppm / 100) * 100,
              'TJS', status, ts, ts);

      IF status = 'Sold' THEN
        sold_n := sold_n + 1;
      ELSIF status = 'Booked' THEN
        booked_n := booked_n + 1;
        lead_id := gen_random_uuid();
        INSERT INTO "Leads" ("Id", "OrganizationId", "BuildingId", "ApartmentId", "Name", "Phone", "Comment", "Source", "Status",
                             "ManagerId", "CreatedAt", "UpdatedAt")
        VALUES (lead_id, org, building, apt_id, 'Демо-покупатель ' || apt_number, '+9929000000' || lpad(f::text, 2, '0'),
                'Демо-данные: бронь квартиры ' || apt_number, 'Office', 'InProgress', NULL, ts, ts);
        INSERT INTO "Bookings" ("Id", "ApartmentId", "CustomerId", "LeadId", "ExpiresAt", "Status", "CancelReason", "CreatedAt", "UpdatedAt")
        VALUES (gen_random_uuid(), apt_id, NULL, lead_id, ts + interval '48 hours', 'Active', NULL, ts, ts);
      END IF;
    END LOOP;
  END LOOP;

  INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                          "At", "Ip", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', building, 'Seeded', NULL,
          jsonb_build_object('source', 'scripts/seed.sql', 'floors', 20, 'apartments', 160, 'sold', sold_n, 'booked', booked_n),
          ts, NULL, ts, ts);

  RAISE NOTICE 'Создан дом «Rich Tower»: 21 этаж (0 — коммерческий), 160 квартир, продано %, в брони %', sold_n, booked_n;
END $$;

-- Демо-значения: эко-паспорт и удобства дома, тарифы и условия рассрочки организации — те же, что в GreenDemoSeeder.cs
-- (SeedSqlTests сверяет). Организация помечается демо (GreenIsDemo): на сайте бейдж «Демо-данные».
-- Ничего не перезаписывает: паспорт — только если не заполнен, удобства — только если список пуст, тарифы — только если
-- тариф не задан, рассрочка — только если условия не заданы.
-- Коэффициент CO₂ не задаётся (проверенного источника нет, docs/DECISIONS.md) — без него CO₂ на сайте не показывается.
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  n   int;
BEGIN
  -- Описание без непроверенного «бизнес-класса» и его перевод; описание, заданное застройщиком, не трогаем.
  UPDATE "Buildings" SET "DescriptionRu" = 'Жилой дом на 20 этажей с коммерческим первым этажом', "UpdatedAt" = now()
  WHERE "OrganizationId" = org AND "BlockCode" IS NULL
    AND "DescriptionRu" = 'Жилой комплекс бизнес-класса с коммерческим первым этажом';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Описание дома заменено на нейтральное'; END IF;

  UPDATE "Buildings" SET "DescriptionTg" = 'Бинои истиқоматии 20-ошёна бо ошёнаи якуми тиҷоратӣ', "UpdatedAt" = now()
  WHERE "OrganizationId" = org AND "BlockCode" IS NULL AND "DescriptionTg" IS NULL AND "DescriptionRu" = 'Жилой дом на 20 этажей с коммерческим первым этажом';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Описание дома на таджикском заполнено'; END IF;

  UPDATE "Buildings" SET
    "EcoEnergyClass" = 'A',
    "EcoWallInsulationRu" = 'Минеральная вата 100 мм',
    "EcoWallInsulationTg" = 'Пахтаи маъданӣ 100 мм',
    "EcoWindowsRu" = 'Двухкамерный стеклопакет',
    "EcoWindowsTg" = 'Шишапакети дукамера',
    "EcoHasHeatMeters" = true,
    "EcoHasWaterMeters" = true,
    "EcoHasLedCommonAreas" = true,
    "EcoHasWasteSorting" = true,
    "EcoGreenAreaM2" = 1200,
    "EcoHeatingType" = 'Central',
    "EcoEstimatedKwhPerM2Year" = 120,
    "UpdatedAt" = now()
  WHERE "OrganizationId" = org AND "BlockCode" IS NULL
    AND "EcoEnergyClass" IS NULL AND "EcoEstimatedKwhPerM2Year" IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Эко-паспорт дома заполнен демо-значениями'; END IF;

  -- Английские тексты дома и эко-паспорта (сайт на EN, A-10) — перевод тех же текстов; только пустые поля.
  UPDATE "Buildings" SET
    "NameEn" = COALESCE("NameEn", "NameRu"),
    "DescriptionEn" = COALESCE("DescriptionEn", CASE WHEN "DescriptionRu" = 'Жилой дом на 20 этажей с коммерческим первым этажом'
      THEN 'A 20-storey residential building with a commercial ground floor' END),
    "EcoWallInsulationEn" = COALESCE("EcoWallInsulationEn", CASE WHEN "EcoWallInsulationRu" = 'Минеральная вата 100 мм' THEN 'Mineral wool, 100 mm' END),
    "EcoWindowsEn" = COALESCE("EcoWindowsEn", CASE WHEN "EcoWindowsRu" = 'Двухкамерный стеклопакет' THEN 'Double-chamber glazing units' END),
    "UpdatedAt" = now()
  WHERE "OrganizationId" = org AND "BlockCode" IS NULL
    AND ("NameEn" IS NULL OR "DescriptionEn" IS NULL OR "EcoWallInsulationEn" IS NULL OR "EcoWindowsEn" IS NULL);
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Английские тексты дома заполнены'; END IF;

  UPDATE "Organizations" SET
    "GreenTariffKwhTjs" = 0.29,
    "GreenBaselineKwhPerM2Year" = 180,
    "GreenBaselineSource" = 'Демо-значение для показа на конкурсе, не официальные данные',
    "GreenIsDemo" = true,
    "UpdatedAt" = now()
  WHERE "Id" = org AND "GreenTariffKwhTjs" IS NULL;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Тарифы организации заполнены демо-значениями (помечены как демо)'; END IF;

  UPDATE "Buildings" SET
    "Amenities" = ARRAY['underground_parking', 'closed_yard', 'playground', 'cctv', 'elevators', 'landscaping'],
    "UpdatedAt" = now()
  WHERE "OrganizationId" = org AND "BlockCode" IS NULL AND cardinality("Amenities") = 0;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Удобства дома заполнены демо-значениями'; END IF;

  UPDATE "Organizations" SET
    "InstallmentDownPaymentMinPct" = 10,
    "InstallmentMaxMonths" = 120,
    "InstallmentNoOverpayment" = true,
    "UpdatedAt" = now()
  WHERE "Id" = org AND "InstallmentDownPaymentMinPct" IS NULL AND "InstallmentMaxMonths" IS NULL AND NOT "InstallmentNoOverpayment";
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN RAISE NOTICE 'Условия рассрочки заполнены демо-значениями'; END IF;
END $$;

-- Демо-сделки для «Зелёного эффекта» (только у организации, помеченной демо: на сайте бейдж «Демо-данные»).
-- У проданных квартир домов без блока (демо-дом) без сделки появляется завершённая демо-сделка с демо-клиентом, и по каждой —
-- выданные онлайн PDF: 3 графика платежей (по 2 страницы) и 2 акта сверки (по 1 странице) за последние месяцы.
-- Ничего не перезаписывает: запускается, только если у организации ещё нет ни одного выданного PDF.
-- Менеджер сделки — первый сотрудник организации; если сотрудников нет, блок пропускается.
DO $$
DECLARE
  org      constant uuid := '01a20000-0000-7000-8000-000000000001';
  manager  uuid;
  apt      record;
  cust_id  uuid;
  deal_id  uuid;
  i        int;
  deals_n  int := 0;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Organizations" WHERE "Id" = org AND "GreenIsDemo") THEN
    RAISE NOTICE 'Организация не помечена демо — демо-сделки не добавляются'; RETURN;
  END IF;
  -- Повторный запуск: демо-сделки уже добавлены (по ним — StageReason «Демо-данные»). Настоящие PDF (например, акт
  -- сверки демо-покупателя) не мешают: квартиры со сделкой цикл ниже и так пропускает.
  IF EXISTS (SELECT 1 FROM "Deals" d JOIN "Apartments" a ON a."Id" = d."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId"
             JOIN "Buildings" b ON b."Id" = f."BuildingId"
             WHERE b."OrganizationId" = org AND d."StageReason" = 'Демо-данные') THEN
    RAISE NOTICE 'Демо-сделки уже есть — не добавляются'; RETURN;
  END IF;
  SELECT u."Id" INTO manager FROM "Users" u
  WHERE u."OrganizationId" = org AND u."IsActive"
    AND NOT EXISTS (SELECT 1 FROM "UserRoles" ur JOIN "Roles" r ON r."Id" = ur."RoleId" WHERE ur."UserId" = u."Id" AND r."Name" = 'Customer')
  ORDER BY u."Email" LIMIT 1;
  IF manager IS NULL THEN RAISE NOTICE 'Нет сотрудников организации — демо-сделки не добавляются'; RETURN; END IF;

  FOR apt IN
    SELECT a."Id", a."Number", a."Price", a."Currency" FROM "Apartments" a
    JOIN "Floors" f ON f."Id" = a."FloorId" JOIN "Buildings" b ON b."Id" = f."BuildingId"
    WHERE b."OrganizationId" = org AND b."BlockCode" IS NULL AND a."Status" = 'Sold'
      AND NOT EXISTS (SELECT 1 FROM "Deals" d WHERE d."ApartmentId" = a."Id")
    ORDER BY a."Number"
  LOOP
    cust_id := gen_random_uuid();
    deal_id := gen_random_uuid();
    INSERT INTO "Customers" ("Id", "OrganizationId", "FullName", "Phone", "CreatedAt", "UpdatedAt")
    VALUES (cust_id, org, 'Демо-покупатель кв. ' || apt."Number", '+99290009' || lpad(apt."Number"::text, 4, '0'),
            now() - interval '150 days', now());
    INSERT INTO "Deals" ("Id", "ApartmentId", "CustomerId", "ManagerId", "Stage", "StageReason", "Price", "Discount",
                         "Currency", "CreatedAt", "UpdatedAt")
    VALUES (deal_id, apt."Id", cust_id, manager, 'Completed', 'Демо-данные', apt."Price", 0, apt."Currency",
            now() - interval '150 days', now());
    FOR i IN 1..3 LOOP
      INSERT INTO "IssuedPdfs" ("Id", "OrganizationId", "DealId", "Kind", "PageCount", "CreatedAt", "UpdatedAt")
      VALUES (gen_random_uuid(), org, deal_id, 'Schedule', 2, now() - (i * 35 || ' days')::interval, now());
    END LOOP;
    FOR i IN 1..2 LOOP
      INSERT INTO "IssuedPdfs" ("Id", "OrganizationId", "DealId", "Kind", "PageCount", "CreatedAt", "UpdatedAt")
      VALUES (gen_random_uuid(), org, deal_id, 'Statement', 1, now() - (i * 50 || ' days')::interval, now());
    END LOOP;
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Deal', deal_id, 'Seeded', NULL,
            jsonb_build_object('source', 'scripts/seed.sql', 'demo', true, 'apartment', apt."Number"), now(), NULL, now(), now());
    deals_n := deals_n + 1;
  END LOOP;
  IF deals_n > 0 THEN RAISE NOTICE 'Демо-сделок с выданными PDF: % (по 5 документов, 8 страниц)', deals_n; END IF;
END $$;

-- Каждый запуск: демо-брони снова держатся 48 часов, как обещает сайт (C-05, docs/DECISIONS.md). Трогаются только
-- действующие демо-брони (лид «Демо-данные: бронь квартиры …» организации по умолчанию).
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  n   int;
BEGIN
  UPDATE "Bookings" b SET "ExpiresAt" = now() + interval '48 hours', "UpdatedAt" = now()
  FROM "Leads" l
  WHERE l."Id" = b."LeadId" AND l."OrganizationId" = org AND l."Comment" LIKE 'Демо-данные: бронь квартиры %'
    AND b."Status" = 'Active';
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n > 0 THEN
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Booking', org, 'DemoBookingsRenewed', NULL,
            jsonb_build_object('source', 'scripts/seed.sql', 'bookings', n, 'hours', 48), now(), NULL, now(), now());
    RAISE NOTICE 'Демо-брони продлены на 48 часов: %', n;
  END IF;

END $$;

-- BEGIN generated: Rich Tower blocks (RichTowerBlocksSql.cs; UPDATE_SEED_SQL=1 dotnet test --filter RichTowerBlocksSql)
-- Rich Tower — 3 блока на одном участке (концепт, docs/DECISIONS.md). Один раз: если у организации по умолчанию ещё
-- нет блоков (BlockCode), создаются блоки A/B/C со всеми этажами и помещениями (свободными, цены в USD по правилу),
-- план участка (если не задан). Повторный запуск ничего не меняет. Прежние дома без буквы скрывает с сайта
-- отдельный блок «Дома без блока» ниже — при каждом запуске, с проверками (аудит 29.11).
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  ts  constant timestamptz := now();
  b   uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM "Organizations" WHERE "Id" = org) THEN
    RAISE EXCEPTION 'Нет организации по умолчанию %: сначала запустите API, чтобы он создал её', org;
  END IF;
  IF EXISTS (SELECT 1 FROM "Buildings" WHERE "OrganizationId" = org AND "BlockCode" IS NOT NULL) THEN
    RAISE NOTICE 'Блоки ЖК уже есть — пропущено';
    RETURN;
  END IF;

  -- Блок A: 22 этажей, −2/−1 паркинг, 1–2 магазины, последний — пентхаусы.
  b := gen_random_uuid();
  INSERT INTO "Buildings" ("Id", "OrganizationId", "NameRu", "NameTg", "NameEn", "Address", "FloorsCount", "DescriptionRu",
    "DescriptionTg", "DescriptionEn", "ModelUrl", "CompletionYear", "PlannedApartments", "Amenities", "BlockCode", "SortOrder",
    "Footprint", "SitePosition", "Setbacks", "Wings", "PriceSteps", "PenthousePricePerM2", "PriceCurrency", "CommercialPricePerM2",
    "ParkingSpotPrice", "ElevatorsCount", "EntrancesCount", "LiftsPerEntrance", "IsPublished", "CreatedAt", "UpdatedAt")
  VALUES (b, org, 'Блок A', 'Блоки A', 'Block A', 'г. Душанбе, ул. Немата Карабаева, 22', 22,
    'Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.',
    'Консепсия: шакл, ҷойгиршавӣ ва нақшаҳои блок — визуализатсия то лоиҳаи сохтмончӣ, ҳуҷҷати лоиҳавӣ нест.',
    'Concept: the block''s shape, placement and layouts are a visualisation before the developer''s project, not design documentation.',
    NULL, NULL, 156, ARRAY['underground_parking', 'closed_yard', 'playground', 'football_field', 'elevators', 'landscaping', 'commercial']::text[], 'A', 1,
    '[[0,5],[35.23,5],[35.23,0],[64.31,0],[64.31,16],[41.63,16],[41.63,14.5],[35.23,14.5],[35.23,19.5],[28.83,19.5],[28.83,21],[0,21]]'::jsonb,
    '{"x":-98.39,"y":-0.66,"rotationDeg":-70}'::jsonb,
    '[{"fromFloor":22,"footprint":[[6.96,4],[28.83,4],[28.83,5],[35.23,5],[35.23,0],[41.63,0],[41.63,-1],[63.93,-1],[63.93,17],[41.63,17],[41.63,14.5],[35.23,14.5],[35.23,19.5],[28.83,19.5],[28.83,22],[6.96,22]],"planDepth":8}]'::jsonb,
    '{"coreX":28.83,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":28.83,"front":[0,3,2],"back":[]},{"width":22.68,"front":[1,5,4],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":28.83,"front":[7,3],"back":[2,6,0,5]},{"width":22.68,"front":[4],"back":[1]}]},{"fromFloor":22,"depth":8,"wings":[{"width":21.87,"front":[3],"back":[0]},{"width":22.3,"front":[1],"back":[2]}]}]}'::jsonb,
    '[{"fromFloor":3,"toFloor":5,"pricePerM2":1200,"pricePerM2To":null},{"fromFloor":6,"toFloor":19,"pricePerM2":1200,"pricePerM2To":900},{"fromFloor":20,"toFloor":21,"pricePerM2":900,"pricePerM2To":null}]'::jsonb,
    1400, 'USD', 1500, 20000, 8, 2, 4, true, ts, ts);
  INSERT INTO "Floors" ("Id", "BuildingId", "Number", "PlanImageUrl", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), b, n, NULL, ts, ts FROM unnest(ARRAY[-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]) AS n;
  INSERT INTO "Apartments" ("Id", "FloorId", "BuildingId", "Number", "PlanSlot", "Model3dId", "Rooms", "Area", "PricePerM2", "Price", "Currency",
    "Status", "Kind", "TerraceArea", "LayoutCode", "Entrance", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), f."Id", b, v.num, v.slot, NULL, v.rooms, v.area, v.ppm, v.price, 'USD', 'Free', v.kind, v.terrace, v.layout, v.entrance, ts, ts
  FROM (VALUES
    (-2, 29, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 30, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 31, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 32, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 33, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 34, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 35, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 36, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 37, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 38, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 39, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 40, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 41, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 42, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 43, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 44, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 45, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 46, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 47, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 48, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 49, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 50, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 51, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 52, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 53, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 54, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 55, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 56, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 1, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 2, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 3, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 4, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 5, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 6, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 7, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 8, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 9, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 10, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 11, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 12, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 13, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 14, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 15, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 16, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 17, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 18, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 19, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 20, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 21, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 22, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 23, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 24, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 25, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 26, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 27, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 28, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (1, 1, 0, 0, 'Commercial', 161.5, 1500, 242300, NULL::numeric, NULL::text, 1::integer),
    (1, 2, 1, 0, 'Commercial', 107.7, 1500, 161600, NULL::numeric, NULL::text, 2::integer),
    (1, 3, 2, 0, 'Commercial', 134.6, 1500, 201900, NULL::numeric, NULL::text, 1::integer),
    (1, 4, 3, 0, 'Commercial', 161.5, 1500, 242300, NULL::numeric, NULL::text, 1::integer),
    (1, 5, 4, 0, 'Commercial', 107.7, 1500, 161600, NULL::numeric, NULL::text, 2::integer),
    (1, 6, 5, 0, 'Commercial', 134.6, 1500, 201900, NULL::numeric, NULL::text, 2::integer),
    (2, 7, 0, 0, 'Commercial', 161.5, 1500, 242300, NULL::numeric, NULL::text, 1::integer),
    (2, 8, 1, 0, 'Commercial', 107.7, 1500, 161600, NULL::numeric, NULL::text, 2::integer),
    (2, 9, 2, 0, 'Commercial', 134.6, 1500, 201900, NULL::numeric, NULL::text, 1::integer),
    (2, 10, 3, 0, 'Commercial', 161.5, 1500, 242300, NULL::numeric, NULL::text, 1::integer),
    (2, 11, 4, 0, 'Commercial', 107.7, 1500, 161600, NULL::numeric, NULL::text, 2::integer),
    (2, 12, 5, 0, 'Commercial', 134.6, 1500, 201900, NULL::numeric, NULL::text, 2::integer),
    (3, 5, 0, 1, 'Residential', 41.7, 1200, 50000, NULL::numeric, NULL::text, 1::integer),
    (3, 6, 1, 4, 'Residential', 154, 1200, 184800, NULL::numeric, NULL::text, 2::integer),
    (3, 7, 2, 2, 'Residential', 67.6, 1200, 81100, NULL::numeric, NULL::text, 1::integer),
    (3, 8, 3, 1, 'Residential', 47.9, 1200, 57500, NULL::numeric, NULL::text, 1::integer),
    (3, 1, 4, 4, 'Residential', 158.7, 1200, 190400, NULL::numeric, NULL::text, 2::integer),
    (3, 2, 5, 0, 'Residential', 32, 1200, 38400, NULL::numeric, NULL::text, 1::integer),
    (3, 3, 6, 2, 'Residential', 60.5, 1200, 72600, NULL::numeric, NULL::text, 1::integer),
    (3, 4, 7, 4, 'Residential', 153, 1200, 183600, NULL::numeric, NULL::text, 1::integer),
    (4, 13, 0, 1, 'Residential', 41.7, 1200, 50000, NULL::numeric, NULL::text, 1::integer),
    (4, 14, 1, 4, 'Residential', 154, 1200, 184800, NULL::numeric, NULL::text, 2::integer),
    (4, 15, 2, 2, 'Residential', 67.6, 1200, 81100, NULL::numeric, NULL::text, 1::integer),
    (4, 16, 3, 1, 'Residential', 47.9, 1200, 57500, NULL::numeric, NULL::text, 1::integer),
    (4, 9, 4, 4, 'Residential', 158.7, 1200, 190400, NULL::numeric, NULL::text, 2::integer),
    (4, 10, 5, 0, 'Residential', 32, 1200, 38400, NULL::numeric, NULL::text, 1::integer),
    (4, 11, 6, 2, 'Residential', 60.5, 1200, 72600, NULL::numeric, NULL::text, 1::integer),
    (4, 12, 7, 4, 'Residential', 153, 1200, 183600, NULL::numeric, NULL::text, 1::integer),
    (5, 21, 0, 1, 'Residential', 41.7, 1200, 50000, NULL::numeric, NULL::text, 1::integer),
    (5, 22, 1, 4, 'Residential', 154, 1200, 184800, NULL::numeric, NULL::text, 2::integer),
    (5, 23, 2, 2, 'Residential', 67.6, 1200, 81100, NULL::numeric, NULL::text, 1::integer),
    (5, 24, 3, 1, 'Residential', 47.9, 1200, 57500, NULL::numeric, NULL::text, 1::integer),
    (5, 17, 4, 4, 'Residential', 158.7, 1200, 190400, NULL::numeric, NULL::text, 2::integer),
    (5, 18, 5, 0, 'Residential', 32, 1200, 38400, NULL::numeric, NULL::text, 1::integer),
    (5, 19, 6, 2, 'Residential', 60.5, 1200, 72600, NULL::numeric, NULL::text, 1::integer),
    (5, 20, 7, 4, 'Residential', 153, 1200, 183600, NULL::numeric, NULL::text, 1::integer),
    (6, 29, 0, 1, 'Residential', 41.7, 1200, 50000, NULL::numeric, NULL::text, 1::integer),
    (6, 30, 1, 4, 'Residential', 154, 1200, 184800, NULL::numeric, NULL::text, 2::integer),
    (6, 31, 2, 2, 'Residential', 67.6, 1200, 81100, NULL::numeric, NULL::text, 1::integer),
    (6, 32, 3, 1, 'Residential', 47.9, 1200, 57500, NULL::numeric, NULL::text, 1::integer),
    (6, 25, 4, 4, 'Residential', 158.7, 1200, 190400, NULL::numeric, NULL::text, 2::integer),
    (6, 26, 5, 0, 'Residential', 32, 1200, 38400, NULL::numeric, NULL::text, 1::integer),
    (6, 27, 6, 2, 'Residential', 60.5, 1200, 72600, NULL::numeric, NULL::text, 1::integer),
    (6, 28, 7, 4, 'Residential', 153, 1200, 183600, NULL::numeric, NULL::text, 1::integer),
    (7, 37, 0, 1, 'Residential', 41.7, 1177, 49100, NULL::numeric, NULL::text, 1::integer),
    (7, 38, 1, 4, 'Residential', 154, 1177, 181300, NULL::numeric, NULL::text, 2::integer),
    (7, 39, 2, 2, 'Residential', 67.6, 1177, 79600, NULL::numeric, NULL::text, 1::integer),
    (7, 40, 3, 1, 'Residential', 47.9, 1177, 56400, NULL::numeric, NULL::text, 1::integer),
    (7, 33, 4, 4, 'Residential', 158.7, 1177, 186800, NULL::numeric, NULL::text, 2::integer),
    (7, 34, 5, 0, 'Residential', 32, 1177, 37700, NULL::numeric, NULL::text, 1::integer),
    (7, 35, 6, 2, 'Residential', 60.5, 1177, 71200, NULL::numeric, NULL::text, 1::integer),
    (7, 36, 7, 4, 'Residential', 153, 1177, 180100, NULL::numeric, NULL::text, 1::integer),
    (8, 45, 0, 1, 'Residential', 41.7, 1154, 48100, NULL::numeric, NULL::text, 1::integer),
    (8, 46, 1, 4, 'Residential', 154, 1154, 177700, NULL::numeric, NULL::text, 2::integer),
    (8, 47, 2, 2, 'Residential', 67.6, 1154, 78000, NULL::numeric, NULL::text, 1::integer),
    (8, 48, 3, 1, 'Residential', 47.9, 1154, 55300, NULL::numeric, NULL::text, 1::integer),
    (8, 41, 4, 4, 'Residential', 158.7, 1154, 183100, NULL::numeric, NULL::text, 2::integer),
    (8, 42, 5, 0, 'Residential', 32, 1154, 36900, NULL::numeric, NULL::text, 1::integer),
    (8, 43, 6, 2, 'Residential', 60.5, 1154, 69800, NULL::numeric, NULL::text, 1::integer),
    (8, 44, 7, 4, 'Residential', 153, 1154, 176600, NULL::numeric, NULL::text, 1::integer),
    (9, 53, 0, 1, 'Residential', 41.7, 1131, 47200, NULL::numeric, NULL::text, 1::integer),
    (9, 54, 1, 4, 'Residential', 154, 1131, 174200, NULL::numeric, NULL::text, 2::integer),
    (9, 55, 2, 2, 'Residential', 67.6, 1131, 76500, NULL::numeric, NULL::text, 1::integer),
    (9, 56, 3, 1, 'Residential', 47.9, 1131, 54200, NULL::numeric, NULL::text, 1::integer),
    (9, 49, 4, 4, 'Residential', 158.7, 1131, 179500, NULL::numeric, NULL::text, 2::integer),
    (9, 50, 5, 0, 'Residential', 32, 1131, 36200, NULL::numeric, NULL::text, 1::integer),
    (9, 51, 6, 2, 'Residential', 60.5, 1131, 68400, NULL::numeric, NULL::text, 1::integer),
    (9, 52, 7, 4, 'Residential', 153, 1131, 173000, NULL::numeric, NULL::text, 1::integer),
    (10, 61, 0, 1, 'Residential', 41.7, 1108, 46200, NULL::numeric, NULL::text, 1::integer),
    (10, 62, 1, 4, 'Residential', 154, 1108, 170600, NULL::numeric, NULL::text, 2::integer),
    (10, 63, 2, 2, 'Residential', 67.6, 1108, 74900, NULL::numeric, NULL::text, 1::integer),
    (10, 64, 3, 1, 'Residential', 47.9, 1108, 53100, NULL::numeric, NULL::text, 1::integer),
    (10, 57, 4, 4, 'Residential', 158.7, 1108, 175800, NULL::numeric, NULL::text, 2::integer),
    (10, 58, 5, 0, 'Residential', 32, 1108, 35500, NULL::numeric, NULL::text, 1::integer),
    (10, 59, 6, 2, 'Residential', 60.5, 1108, 67000, NULL::numeric, NULL::text, 1::integer),
    (10, 60, 7, 4, 'Residential', 153, 1108, 169500, NULL::numeric, NULL::text, 1::integer),
    (11, 69, 0, 1, 'Residential', 41.7, 1085, 45200, NULL::numeric, NULL::text, 1::integer),
    (11, 70, 1, 4, 'Residential', 154, 1085, 167100, NULL::numeric, NULL::text, 2::integer),
    (11, 71, 2, 2, 'Residential', 67.6, 1085, 73300, NULL::numeric, NULL::text, 1::integer),
    (11, 72, 3, 1, 'Residential', 47.9, 1085, 52000, NULL::numeric, NULL::text, 1::integer),
    (11, 65, 4, 4, 'Residential', 158.7, 1085, 172200, NULL::numeric, NULL::text, 2::integer),
    (11, 66, 5, 0, 'Residential', 32, 1085, 34700, NULL::numeric, NULL::text, 1::integer),
    (11, 67, 6, 2, 'Residential', 60.5, 1085, 65600, NULL::numeric, NULL::text, 1::integer),
    (11, 68, 7, 4, 'Residential', 153, 1085, 166000, NULL::numeric, NULL::text, 1::integer),
    (12, 77, 0, 1, 'Residential', 41.7, 1062, 44300, NULL::numeric, NULL::text, 1::integer),
    (12, 78, 1, 4, 'Residential', 154, 1062, 163500, NULL::numeric, NULL::text, 2::integer),
    (12, 79, 2, 2, 'Residential', 67.6, 1062, 71800, NULL::numeric, NULL::text, 1::integer),
    (12, 80, 3, 1, 'Residential', 47.9, 1062, 50900, NULL::numeric, NULL::text, 1::integer),
    (12, 73, 4, 4, 'Residential', 158.7, 1062, 168500, NULL::numeric, NULL::text, 2::integer),
    (12, 74, 5, 0, 'Residential', 32, 1062, 34000, NULL::numeric, NULL::text, 1::integer),
    (12, 75, 6, 2, 'Residential', 60.5, 1062, 64300, NULL::numeric, NULL::text, 1::integer),
    (12, 76, 7, 4, 'Residential', 153, 1062, 162500, NULL::numeric, NULL::text, 1::integer),
    (13, 85, 0, 1, 'Residential', 41.7, 1038, 43300, NULL::numeric, NULL::text, 1::integer),
    (13, 86, 1, 4, 'Residential', 154, 1038, 159900, NULL::numeric, NULL::text, 2::integer),
    (13, 87, 2, 2, 'Residential', 67.6, 1038, 70200, NULL::numeric, NULL::text, 1::integer),
    (13, 88, 3, 1, 'Residential', 47.9, 1038, 49700, NULL::numeric, NULL::text, 1::integer),
    (13, 81, 4, 4, 'Residential', 158.7, 1038, 164700, NULL::numeric, NULL::text, 2::integer),
    (13, 82, 5, 0, 'Residential', 32, 1038, 33200, NULL::numeric, NULL::text, 1::integer),
    (13, 83, 6, 2, 'Residential', 60.5, 1038, 62800, NULL::numeric, NULL::text, 1::integer),
    (13, 84, 7, 4, 'Residential', 153, 1038, 158800, NULL::numeric, NULL::text, 1::integer),
    (14, 93, 0, 1, 'Residential', 41.7, 1015, 42300, NULL::numeric, NULL::text, 1::integer),
    (14, 94, 1, 4, 'Residential', 154, 1015, 156300, NULL::numeric, NULL::text, 2::integer),
    (14, 95, 2, 2, 'Residential', 67.6, 1015, 68600, NULL::numeric, NULL::text, 1::integer),
    (14, 96, 3, 1, 'Residential', 47.9, 1015, 48600, NULL::numeric, NULL::text, 1::integer),
    (14, 89, 4, 4, 'Residential', 158.7, 1015, 161100, NULL::numeric, NULL::text, 2::integer),
    (14, 90, 5, 0, 'Residential', 32, 1015, 32500, NULL::numeric, NULL::text, 1::integer),
    (14, 91, 6, 2, 'Residential', 60.5, 1015, 61400, NULL::numeric, NULL::text, 1::integer),
    (14, 92, 7, 4, 'Residential', 153, 1015, 155300, NULL::numeric, NULL::text, 1::integer),
    (15, 101, 0, 1, 'Residential', 41.7, 992, 41400, NULL::numeric, NULL::text, 1::integer),
    (15, 102, 1, 4, 'Residential', 154, 992, 152800, NULL::numeric, NULL::text, 2::integer),
    (15, 103, 2, 2, 'Residential', 67.6, 992, 67100, NULL::numeric, NULL::text, 1::integer),
    (15, 104, 3, 1, 'Residential', 47.9, 992, 47500, NULL::numeric, NULL::text, 1::integer),
    (15, 97, 4, 4, 'Residential', 158.7, 992, 157400, NULL::numeric, NULL::text, 2::integer),
    (15, 98, 5, 0, 'Residential', 32, 992, 31700, NULL::numeric, NULL::text, 1::integer),
    (15, 99, 6, 2, 'Residential', 60.5, 992, 60000, NULL::numeric, NULL::text, 1::integer),
    (15, 100, 7, 4, 'Residential', 153, 992, 151800, NULL::numeric, NULL::text, 1::integer),
    (16, 109, 0, 1, 'Residential', 41.7, 969, 40400, NULL::numeric, NULL::text, 1::integer),
    (16, 110, 1, 4, 'Residential', 154, 969, 149200, NULL::numeric, NULL::text, 2::integer),
    (16, 111, 2, 2, 'Residential', 67.6, 969, 65500, NULL::numeric, NULL::text, 1::integer),
    (16, 112, 3, 1, 'Residential', 47.9, 969, 46400, NULL::numeric, NULL::text, 1::integer),
    (16, 105, 4, 4, 'Residential', 158.7, 969, 153800, NULL::numeric, NULL::text, 2::integer),
    (16, 106, 5, 0, 'Residential', 32, 969, 31000, NULL::numeric, NULL::text, 1::integer),
    (16, 107, 6, 2, 'Residential', 60.5, 969, 58600, NULL::numeric, NULL::text, 1::integer),
    (16, 108, 7, 4, 'Residential', 153, 969, 148300, NULL::numeric, NULL::text, 1::integer),
    (17, 117, 0, 1, 'Residential', 41.7, 946, 39400, NULL::numeric, NULL::text, 1::integer),
    (17, 118, 1, 4, 'Residential', 154, 946, 145700, NULL::numeric, NULL::text, 2::integer),
    (17, 119, 2, 2, 'Residential', 67.6, 946, 63900, NULL::numeric, NULL::text, 1::integer),
    (17, 120, 3, 1, 'Residential', 47.9, 946, 45300, NULL::numeric, NULL::text, 1::integer),
    (17, 113, 4, 4, 'Residential', 158.7, 946, 150100, NULL::numeric, NULL::text, 2::integer),
    (17, 114, 5, 0, 'Residential', 32, 946, 30300, NULL::numeric, NULL::text, 1::integer),
    (17, 115, 6, 2, 'Residential', 60.5, 946, 57200, NULL::numeric, NULL::text, 1::integer),
    (17, 116, 7, 4, 'Residential', 153, 946, 144700, NULL::numeric, NULL::text, 1::integer),
    (18, 125, 0, 1, 'Residential', 41.7, 923, 38500, NULL::numeric, NULL::text, 1::integer),
    (18, 126, 1, 4, 'Residential', 154, 923, 142100, NULL::numeric, NULL::text, 2::integer),
    (18, 127, 2, 2, 'Residential', 67.6, 923, 62400, NULL::numeric, NULL::text, 1::integer),
    (18, 128, 3, 1, 'Residential', 47.9, 923, 44200, NULL::numeric, NULL::text, 1::integer),
    (18, 121, 4, 4, 'Residential', 158.7, 923, 146500, NULL::numeric, NULL::text, 2::integer),
    (18, 122, 5, 0, 'Residential', 32, 923, 29500, NULL::numeric, NULL::text, 1::integer),
    (18, 123, 6, 2, 'Residential', 60.5, 923, 55800, NULL::numeric, NULL::text, 1::integer),
    (18, 124, 7, 4, 'Residential', 153, 923, 141200, NULL::numeric, NULL::text, 1::integer),
    (19, 133, 0, 1, 'Residential', 41.7, 900, 37500, NULL::numeric, NULL::text, 1::integer),
    (19, 134, 1, 4, 'Residential', 154, 900, 138600, NULL::numeric, NULL::text, 2::integer),
    (19, 135, 2, 2, 'Residential', 67.6, 900, 60800, NULL::numeric, NULL::text, 1::integer),
    (19, 136, 3, 1, 'Residential', 47.9, 900, 43100, NULL::numeric, NULL::text, 1::integer),
    (19, 129, 4, 4, 'Residential', 158.7, 900, 142800, NULL::numeric, NULL::text, 2::integer),
    (19, 130, 5, 0, 'Residential', 32, 900, 28800, NULL::numeric, NULL::text, 1::integer),
    (19, 131, 6, 2, 'Residential', 60.5, 900, 54500, NULL::numeric, NULL::text, 1::integer),
    (19, 132, 7, 4, 'Residential', 153, 900, 137700, NULL::numeric, NULL::text, 1::integer),
    (20, 141, 0, 1, 'Residential', 41.7, 900, 37500, NULL::numeric, NULL::text, 1::integer),
    (20, 142, 1, 4, 'Residential', 154, 900, 138600, NULL::numeric, NULL::text, 2::integer),
    (20, 143, 2, 2, 'Residential', 67.6, 900, 60800, NULL::numeric, NULL::text, 1::integer),
    (20, 144, 3, 1, 'Residential', 47.9, 900, 43100, NULL::numeric, NULL::text, 1::integer),
    (20, 137, 4, 4, 'Residential', 158.7, 900, 142800, NULL::numeric, NULL::text, 2::integer),
    (20, 138, 5, 0, 'Residential', 32, 900, 28800, NULL::numeric, NULL::text, 1::integer),
    (20, 139, 6, 2, 'Residential', 60.5, 900, 54500, NULL::numeric, NULL::text, 1::integer),
    (20, 140, 7, 4, 'Residential', 153, 900, 137700, NULL::numeric, NULL::text, 1::integer),
    (21, 149, 0, 1, 'Residential', 41.7, 900, 37500, NULL::numeric, NULL::text, 1::integer),
    (21, 150, 1, 4, 'Residential', 154, 900, 138600, NULL::numeric, NULL::text, 2::integer),
    (21, 151, 2, 2, 'Residential', 67.6, 900, 60800, NULL::numeric, NULL::text, 1::integer),
    (21, 152, 3, 1, 'Residential', 47.9, 900, 43100, NULL::numeric, NULL::text, 1::integer),
    (21, 145, 4, 4, 'Residential', 158.7, 900, 142800, NULL::numeric, NULL::text, 2::integer),
    (21, 146, 5, 0, 'Residential', 32, 900, 28800, NULL::numeric, NULL::text, 1::integer),
    (21, 147, 6, 2, 'Residential', 60.5, 900, 54500, NULL::numeric, NULL::text, 1::integer),
    (21, 148, 7, 4, 'Residential', 153, 900, 137700, NULL::numeric, NULL::text, 1::integer),
    (22, 156, 0, 4, 'Penthouse', 167.9, 1400, 235100, 41.2::numeric, NULL::text, 1::integer),
    (22, 153, 1, 4, 'Penthouse', 178.4, 1400, 249800, 43.8::numeric, NULL::text, 2::integer),
    (22, 154, 2, 4, 'Penthouse', 178.4, 1400, 249800, 43.8::numeric, NULL::text, 2::integer),
    (22, 155, 3, 4, 'Penthouse', 174.9, 1400, 244900, 42.9::numeric, NULL::text, 1::integer)
  ) AS v(floor, num, slot, rooms, kind, area, ppm, price, terrace, layout, entrance)
  JOIN "Floors" f ON f."BuildingId" = b AND f."Number" = v.floor;
  INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                          "At", "Ip", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', b, 'Seeded', NULL,
          jsonb_build_object('source', 'scripts/seed.sql', 'blockCode', 'A', 'concept', true, 'apartments', 224), ts, NULL, ts, ts);
  RAISE NOTICE 'Создан блок A: % помещений', 224;

  -- Блок B: 20 этажей, −2/−1 паркинг, 1–2 магазины, последний — пентхаусы.
  b := gen_random_uuid();
  INSERT INTO "Buildings" ("Id", "OrganizationId", "NameRu", "NameTg", "NameEn", "Address", "FloorsCount", "DescriptionRu",
    "DescriptionTg", "DescriptionEn", "ModelUrl", "CompletionYear", "PlannedApartments", "Amenities", "BlockCode", "SortOrder",
    "Footprint", "SitePosition", "Setbacks", "Wings", "PriceSteps", "PenthousePricePerM2", "PriceCurrency", "CommercialPricePerM2",
    "ParkingSpotPrice", "ElevatorsCount", "EntrancesCount", "LiftsPerEntrance", "IsPublished", "CreatedAt", "UpdatedAt")
  VALUES (b, org, 'Блок B', 'Блоки B', 'Block B', 'г. Душанбе, ул. Немата Карабаева, 22', 20,
    'Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.',
    'Консепсия: шакл, ҷойгиршавӣ ва нақшаҳои блок — визуализатсия то лоиҳаи сохтмончӣ, ҳуҷҷати лоиҳавӣ нест.',
    'Concept: the block''s shape, placement and layouts are a visualisation before the developer''s project, not design documentation.',
    NULL, NULL, 140, ARRAY['underground_parking', 'closed_yard', 'playground', 'football_field', 'elevators', 'landscaping', 'commercial']::text[], 'B', 2,
    '[[0,5],[33.25,5],[33.25,0],[66.5,0],[66.5,16],[39.65,16],[39.65,14.5],[33.25,14.5],[33.25,19.5],[26.85,19.5],[26.85,21],[0,21]]'::jsonb,
    '{"x":-36.25,"y":-71,"rotationDeg":0}'::jsonb,
    '[{"fromFloor":20,"footprint":[[3.85,4],[26.85,4],[26.85,5],[33.25,5],[33.25,0],[39.65,0],[39.65,-1],[62.65,-1],[62.65,17],[39.65,17],[39.65,14.5],[33.25,14.5],[33.25,19.5],[26.85,19.5],[26.85,22],[3.85,22]],"planDepth":8}]'::jsonb,
    '{"coreX":26.85,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":26.85,"front":[0,1,2],"back":[]},{"width":26.85,"front":[3,4,5],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":26.85,"front":[7,5,0],"back":[6]},{"width":26.85,"front":[3,1,4],"back":[2]}]},{"fromFloor":20,"depth":8,"wings":[{"width":23,"front":[0],"back":[1]},{"width":23,"front":[2],"back":[3]}]}]}'::jsonb,
    '[{"fromFloor":3,"toFloor":5,"pricePerM2":1200,"pricePerM2To":null},{"fromFloor":6,"toFloor":19,"pricePerM2":1200,"pricePerM2To":900},{"fromFloor":20,"toFloor":20,"pricePerM2":900,"pricePerM2To":null}]'::jsonb,
    1400, 'USD', 1500, 20000, 8, 2, 4, true, ts, ts);
  INSERT INTO "Floors" ("Id", "BuildingId", "Number", "PlanImageUrl", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), b, n, NULL, ts, ts FROM unnest(ARRAY[-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) AS n;
  INSERT INTO "Apartments" ("Id", "FloorId", "BuildingId", "Number", "PlanSlot", "Model3dId", "Rooms", "Area", "PricePerM2", "Price", "Currency",
    "Status", "Kind", "TerraceArea", "LayoutCode", "Entrance", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), f."Id", b, v.num, v.slot, NULL, v.rooms, v.area, v.ppm, v.price, 'USD', 'Free', v.kind, v.terrace, v.layout, v.entrance, ts, ts
  FROM (VALUES
    (-2, 29, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 30, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 31, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 32, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 33, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 34, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 35, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 36, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 37, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 38, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 39, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 40, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 41, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 42, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 43, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 44, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 45, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 46, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 47, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 48, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 49, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 50, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 51, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 52, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 53, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 54, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 55, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 56, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 1, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 2, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 3, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 4, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 5, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 6, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 7, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 8, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 9, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 10, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 11, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 12, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 13, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 14, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 15, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 16, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 17, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 18, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 19, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 20, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 21, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 22, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 23, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 24, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 25, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 26, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 27, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 28, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (1, 1, 0, 0, 'Commercial', 157.2, 1500, 235800, NULL::numeric, NULL::text, 1::integer),
    (1, 2, 1, 0, 'Commercial', 104.8, 1500, 157200, NULL::numeric, NULL::text, 1::integer),
    (1, 3, 2, 0, 'Commercial', 131, 1500, 196500, NULL::numeric, NULL::text, 1::integer),
    (1, 4, 3, 0, 'Commercial', 157.2, 1500, 235800, NULL::numeric, NULL::text, 2::integer),
    (1, 5, 4, 0, 'Commercial', 104.8, 1500, 157200, NULL::numeric, NULL::text, 2::integer),
    (1, 6, 5, 0, 'Commercial', 131, 1500, 196500, NULL::numeric, NULL::text, 2::integer),
    (2, 7, 0, 0, 'Commercial', 157.2, 1500, 235800, NULL::numeric, NULL::text, 1::integer),
    (2, 8, 1, 0, 'Commercial', 104.8, 1500, 157200, NULL::numeric, NULL::text, 1::integer),
    (2, 9, 2, 0, 'Commercial', 131, 1500, 196500, NULL::numeric, NULL::text, 1::integer),
    (2, 10, 3, 0, 'Commercial', 157.2, 1500, 235800, NULL::numeric, NULL::text, 2::integer),
    (2, 11, 4, 0, 'Commercial', 104.8, 1500, 157200, NULL::numeric, NULL::text, 2::integer),
    (2, 12, 5, 0, 'Commercial', 131, 1500, 196500, NULL::numeric, NULL::text, 2::integer),
    (3, 4, 0, 1, 'Residential', 41.1, 1200, 49300, NULL::numeric, NULL::text, 1::integer),
    (3, 5, 1, 1, 'Residential', 51.1, 1200, 61300, NULL::numeric, NULL::text, 2::integer),
    (3, 6, 2, 4, 'Residential', 160, 1200, 192000, NULL::numeric, NULL::text, 2::integer),
    (3, 7, 3, 3, 'Residential', 108.4, 1200, 130100, NULL::numeric, NULL::text, 2::integer),
    (3, 8, 4, 0, 'Residential', 28.4, 1200, 34100, NULL::numeric, NULL::text, 2::integer),
    (3, 1, 5, 1, 'Residential', 51.9, 1200, 62300, NULL::numeric, NULL::text, 1::integer),
    (3, 2, 6, 4, 'Residential', 158.6, 1200, 190300, NULL::numeric, NULL::text, 1::integer),
    (3, 3, 7, 3, 'Residential', 94.9, 1200, 113900, NULL::numeric, NULL::text, 1::integer),
    (4, 12, 0, 1, 'Residential', 41.1, 1200, 49300, NULL::numeric, NULL::text, 1::integer),
    (4, 13, 1, 1, 'Residential', 51.1, 1200, 61300, NULL::numeric, NULL::text, 2::integer),
    (4, 14, 2, 4, 'Residential', 160, 1200, 192000, NULL::numeric, NULL::text, 2::integer),
    (4, 15, 3, 3, 'Residential', 108.4, 1200, 130100, NULL::numeric, NULL::text, 2::integer),
    (4, 16, 4, 0, 'Residential', 28.4, 1200, 34100, NULL::numeric, NULL::text, 2::integer),
    (4, 9, 5, 1, 'Residential', 51.9, 1200, 62300, NULL::numeric, NULL::text, 1::integer),
    (4, 10, 6, 4, 'Residential', 158.6, 1200, 190300, NULL::numeric, NULL::text, 1::integer),
    (4, 11, 7, 3, 'Residential', 94.9, 1200, 113900, NULL::numeric, NULL::text, 1::integer),
    (5, 20, 0, 1, 'Residential', 41.1, 1200, 49300, NULL::numeric, NULL::text, 1::integer),
    (5, 21, 1, 1, 'Residential', 51.1, 1200, 61300, NULL::numeric, NULL::text, 2::integer),
    (5, 22, 2, 4, 'Residential', 160, 1200, 192000, NULL::numeric, NULL::text, 2::integer),
    (5, 23, 3, 3, 'Residential', 108.4, 1200, 130100, NULL::numeric, NULL::text, 2::integer),
    (5, 24, 4, 0, 'Residential', 28.4, 1200, 34100, NULL::numeric, NULL::text, 2::integer),
    (5, 17, 5, 1, 'Residential', 51.9, 1200, 62300, NULL::numeric, NULL::text, 1::integer),
    (5, 18, 6, 4, 'Residential', 158.6, 1200, 190300, NULL::numeric, NULL::text, 1::integer),
    (5, 19, 7, 3, 'Residential', 94.9, 1200, 113900, NULL::numeric, NULL::text, 1::integer),
    (6, 28, 0, 1, 'Residential', 41.1, 1200, 49300, NULL::numeric, NULL::text, 1::integer),
    (6, 29, 1, 1, 'Residential', 51.1, 1200, 61300, NULL::numeric, NULL::text, 2::integer),
    (6, 30, 2, 4, 'Residential', 160, 1200, 192000, NULL::numeric, NULL::text, 2::integer),
    (6, 31, 3, 3, 'Residential', 108.4, 1200, 130100, NULL::numeric, NULL::text, 2::integer),
    (6, 32, 4, 0, 'Residential', 28.4, 1200, 34100, NULL::numeric, NULL::text, 2::integer),
    (6, 25, 5, 1, 'Residential', 51.9, 1200, 62300, NULL::numeric, NULL::text, 1::integer),
    (6, 26, 6, 4, 'Residential', 158.6, 1200, 190300, NULL::numeric, NULL::text, 1::integer),
    (6, 27, 7, 3, 'Residential', 94.9, 1200, 113900, NULL::numeric, NULL::text, 1::integer),
    (7, 36, 0, 1, 'Residential', 41.1, 1177, 48400, NULL::numeric, NULL::text, 1::integer),
    (7, 37, 1, 1, 'Residential', 51.1, 1177, 60100, NULL::numeric, NULL::text, 2::integer),
    (7, 38, 2, 4, 'Residential', 160, 1177, 188300, NULL::numeric, NULL::text, 2::integer),
    (7, 39, 3, 3, 'Residential', 108.4, 1177, 127600, NULL::numeric, NULL::text, 2::integer),
    (7, 40, 4, 0, 'Residential', 28.4, 1177, 33400, NULL::numeric, NULL::text, 2::integer),
    (7, 33, 5, 1, 'Residential', 51.9, 1177, 61100, NULL::numeric, NULL::text, 1::integer),
    (7, 34, 6, 4, 'Residential', 158.6, 1177, 186700, NULL::numeric, NULL::text, 1::integer),
    (7, 35, 7, 3, 'Residential', 94.9, 1177, 111700, NULL::numeric, NULL::text, 1::integer),
    (8, 44, 0, 1, 'Residential', 41.1, 1154, 47400, NULL::numeric, NULL::text, 1::integer),
    (8, 45, 1, 1, 'Residential', 51.1, 1154, 59000, NULL::numeric, NULL::text, 2::integer),
    (8, 46, 2, 4, 'Residential', 160, 1154, 184600, NULL::numeric, NULL::text, 2::integer),
    (8, 47, 3, 3, 'Residential', 108.4, 1154, 125100, NULL::numeric, NULL::text, 2::integer),
    (8, 48, 4, 0, 'Residential', 28.4, 1154, 32800, NULL::numeric, NULL::text, 2::integer),
    (8, 41, 5, 1, 'Residential', 51.9, 1154, 59900, NULL::numeric, NULL::text, 1::integer),
    (8, 42, 6, 4, 'Residential', 158.6, 1154, 183000, NULL::numeric, NULL::text, 1::integer),
    (8, 43, 7, 3, 'Residential', 94.9, 1154, 109500, NULL::numeric, NULL::text, 1::integer),
    (9, 52, 0, 1, 'Residential', 41.1, 1131, 46500, NULL::numeric, NULL::text, 1::integer),
    (9, 53, 1, 1, 'Residential', 51.1, 1131, 57800, NULL::numeric, NULL::text, 2::integer),
    (9, 54, 2, 4, 'Residential', 160, 1131, 181000, NULL::numeric, NULL::text, 2::integer),
    (9, 55, 3, 3, 'Residential', 108.4, 1131, 122600, NULL::numeric, NULL::text, 2::integer),
    (9, 56, 4, 0, 'Residential', 28.4, 1131, 32100, NULL::numeric, NULL::text, 2::integer),
    (9, 49, 5, 1, 'Residential', 51.9, 1131, 58700, NULL::numeric, NULL::text, 1::integer),
    (9, 50, 6, 4, 'Residential', 158.6, 1131, 179400, NULL::numeric, NULL::text, 1::integer),
    (9, 51, 7, 3, 'Residential', 94.9, 1131, 107300, NULL::numeric, NULL::text, 1::integer),
    (10, 60, 0, 1, 'Residential', 41.1, 1108, 45500, NULL::numeric, NULL::text, 1::integer),
    (10, 61, 1, 1, 'Residential', 51.1, 1108, 56600, NULL::numeric, NULL::text, 2::integer),
    (10, 62, 2, 4, 'Residential', 160, 1108, 177300, NULL::numeric, NULL::text, 2::integer),
    (10, 63, 3, 3, 'Residential', 108.4, 1108, 120100, NULL::numeric, NULL::text, 2::integer),
    (10, 64, 4, 0, 'Residential', 28.4, 1108, 31500, NULL::numeric, NULL::text, 2::integer),
    (10, 57, 5, 1, 'Residential', 51.9, 1108, 57500, NULL::numeric, NULL::text, 1::integer),
    (10, 58, 6, 4, 'Residential', 158.6, 1108, 175700, NULL::numeric, NULL::text, 1::integer),
    (10, 59, 7, 3, 'Residential', 94.9, 1108, 105100, NULL::numeric, NULL::text, 1::integer),
    (11, 68, 0, 1, 'Residential', 41.1, 1085, 44600, NULL::numeric, NULL::text, 1::integer),
    (11, 69, 1, 1, 'Residential', 51.1, 1085, 55400, NULL::numeric, NULL::text, 2::integer),
    (11, 70, 2, 4, 'Residential', 160, 1085, 173600, NULL::numeric, NULL::text, 2::integer),
    (11, 71, 3, 3, 'Residential', 108.4, 1085, 117600, NULL::numeric, NULL::text, 2::integer),
    (11, 72, 4, 0, 'Residential', 28.4, 1085, 30800, NULL::numeric, NULL::text, 2::integer),
    (11, 65, 5, 1, 'Residential', 51.9, 1085, 56300, NULL::numeric, NULL::text, 1::integer),
    (11, 66, 6, 4, 'Residential', 158.6, 1085, 172100, NULL::numeric, NULL::text, 1::integer),
    (11, 67, 7, 3, 'Residential', 94.9, 1085, 103000, NULL::numeric, NULL::text, 1::integer),
    (12, 76, 0, 1, 'Residential', 41.1, 1062, 43600, NULL::numeric, NULL::text, 1::integer),
    (12, 77, 1, 1, 'Residential', 51.1, 1062, 54300, NULL::numeric, NULL::text, 2::integer),
    (12, 78, 2, 4, 'Residential', 160, 1062, 169900, NULL::numeric, NULL::text, 2::integer),
    (12, 79, 3, 3, 'Residential', 108.4, 1062, 115100, NULL::numeric, NULL::text, 2::integer),
    (12, 80, 4, 0, 'Residential', 28.4, 1062, 30200, NULL::numeric, NULL::text, 2::integer),
    (12, 73, 5, 1, 'Residential', 51.9, 1062, 55100, NULL::numeric, NULL::text, 1::integer),
    (12, 74, 6, 4, 'Residential', 158.6, 1062, 168400, NULL::numeric, NULL::text, 1::integer),
    (12, 75, 7, 3, 'Residential', 94.9, 1062, 100800, NULL::numeric, NULL::text, 1::integer),
    (13, 84, 0, 1, 'Residential', 41.1, 1038, 42700, NULL::numeric, NULL::text, 1::integer),
    (13, 85, 1, 1, 'Residential', 51.1, 1038, 53000, NULL::numeric, NULL::text, 2::integer),
    (13, 86, 2, 4, 'Residential', 160, 1038, 166100, NULL::numeric, NULL::text, 2::integer),
    (13, 87, 3, 3, 'Residential', 108.4, 1038, 112500, NULL::numeric, NULL::text, 2::integer),
    (13, 88, 4, 0, 'Residential', 28.4, 1038, 29500, NULL::numeric, NULL::text, 2::integer),
    (13, 81, 5, 1, 'Residential', 51.9, 1038, 53900, NULL::numeric, NULL::text, 1::integer),
    (13, 82, 6, 4, 'Residential', 158.6, 1038, 164600, NULL::numeric, NULL::text, 1::integer),
    (13, 83, 7, 3, 'Residential', 94.9, 1038, 98500, NULL::numeric, NULL::text, 1::integer),
    (14, 92, 0, 1, 'Residential', 41.1, 1015, 41700, NULL::numeric, NULL::text, 1::integer),
    (14, 93, 1, 1, 'Residential', 51.1, 1015, 51900, NULL::numeric, NULL::text, 2::integer),
    (14, 94, 2, 4, 'Residential', 160, 1015, 162400, NULL::numeric, NULL::text, 2::integer),
    (14, 95, 3, 3, 'Residential', 108.4, 1015, 110000, NULL::numeric, NULL::text, 2::integer),
    (14, 96, 4, 0, 'Residential', 28.4, 1015, 28800, NULL::numeric, NULL::text, 2::integer),
    (14, 89, 5, 1, 'Residential', 51.9, 1015, 52700, NULL::numeric, NULL::text, 1::integer),
    (14, 90, 6, 4, 'Residential', 158.6, 1015, 161000, NULL::numeric, NULL::text, 1::integer),
    (14, 91, 7, 3, 'Residential', 94.9, 1015, 96300, NULL::numeric, NULL::text, 1::integer),
    (15, 100, 0, 1, 'Residential', 41.1, 992, 40800, NULL::numeric, NULL::text, 1::integer),
    (15, 101, 1, 1, 'Residential', 51.1, 992, 50700, NULL::numeric, NULL::text, 2::integer),
    (15, 102, 2, 4, 'Residential', 160, 992, 158700, NULL::numeric, NULL::text, 2::integer),
    (15, 103, 3, 3, 'Residential', 108.4, 992, 107500, NULL::numeric, NULL::text, 2::integer),
    (15, 104, 4, 0, 'Residential', 28.4, 992, 28200, NULL::numeric, NULL::text, 2::integer),
    (15, 97, 5, 1, 'Residential', 51.9, 992, 51500, NULL::numeric, NULL::text, 1::integer),
    (15, 98, 6, 4, 'Residential', 158.6, 992, 157300, NULL::numeric, NULL::text, 1::integer),
    (15, 99, 7, 3, 'Residential', 94.9, 992, 94100, NULL::numeric, NULL::text, 1::integer),
    (16, 108, 0, 1, 'Residential', 41.1, 969, 39800, NULL::numeric, NULL::text, 1::integer),
    (16, 109, 1, 1, 'Residential', 51.1, 969, 49500, NULL::numeric, NULL::text, 2::integer),
    (16, 110, 2, 4, 'Residential', 160, 969, 155000, NULL::numeric, NULL::text, 2::integer),
    (16, 111, 3, 3, 'Residential', 108.4, 969, 105000, NULL::numeric, NULL::text, 2::integer),
    (16, 112, 4, 0, 'Residential', 28.4, 969, 27500, NULL::numeric, NULL::text, 2::integer),
    (16, 105, 5, 1, 'Residential', 51.9, 969, 50300, NULL::numeric, NULL::text, 1::integer),
    (16, 106, 6, 4, 'Residential', 158.6, 969, 153700, NULL::numeric, NULL::text, 1::integer),
    (16, 107, 7, 3, 'Residential', 94.9, 969, 92000, NULL::numeric, NULL::text, 1::integer),
    (17, 116, 0, 1, 'Residential', 41.1, 946, 38900, NULL::numeric, NULL::text, 1::integer),
    (17, 117, 1, 1, 'Residential', 51.1, 946, 48300, NULL::numeric, NULL::text, 2::integer),
    (17, 118, 2, 4, 'Residential', 160, 946, 151400, NULL::numeric, NULL::text, 2::integer),
    (17, 119, 3, 3, 'Residential', 108.4, 946, 102500, NULL::numeric, NULL::text, 2::integer),
    (17, 120, 4, 0, 'Residential', 28.4, 946, 26900, NULL::numeric, NULL::text, 2::integer),
    (17, 113, 5, 1, 'Residential', 51.9, 946, 49100, NULL::numeric, NULL::text, 1::integer),
    (17, 114, 6, 4, 'Residential', 158.6, 946, 150000, NULL::numeric, NULL::text, 1::integer),
    (17, 115, 7, 3, 'Residential', 94.9, 946, 89800, NULL::numeric, NULL::text, 1::integer),
    (18, 124, 0, 1, 'Residential', 41.1, 923, 37900, NULL::numeric, NULL::text, 1::integer),
    (18, 125, 1, 1, 'Residential', 51.1, 923, 47200, NULL::numeric, NULL::text, 2::integer),
    (18, 126, 2, 4, 'Residential', 160, 923, 147700, NULL::numeric, NULL::text, 2::integer),
    (18, 127, 3, 3, 'Residential', 108.4, 923, 100100, NULL::numeric, NULL::text, 2::integer),
    (18, 128, 4, 0, 'Residential', 28.4, 923, 26200, NULL::numeric, NULL::text, 2::integer),
    (18, 121, 5, 1, 'Residential', 51.9, 923, 47900, NULL::numeric, NULL::text, 1::integer),
    (18, 122, 6, 4, 'Residential', 158.6, 923, 146400, NULL::numeric, NULL::text, 1::integer),
    (18, 123, 7, 3, 'Residential', 94.9, 923, 87600, NULL::numeric, NULL::text, 1::integer),
    (19, 132, 0, 1, 'Residential', 41.1, 900, 37000, NULL::numeric, NULL::text, 1::integer),
    (19, 133, 1, 1, 'Residential', 51.1, 900, 46000, NULL::numeric, NULL::text, 2::integer),
    (19, 134, 2, 4, 'Residential', 160, 900, 144000, NULL::numeric, NULL::text, 2::integer),
    (19, 135, 3, 3, 'Residential', 108.4, 900, 97600, NULL::numeric, NULL::text, 2::integer),
    (19, 136, 4, 0, 'Residential', 28.4, 900, 25600, NULL::numeric, NULL::text, 2::integer),
    (19, 129, 5, 1, 'Residential', 51.9, 900, 46700, NULL::numeric, NULL::text, 1::integer),
    (19, 130, 6, 4, 'Residential', 158.6, 900, 142700, NULL::numeric, NULL::text, 1::integer),
    (19, 131, 7, 3, 'Residential', 94.9, 900, 85400, NULL::numeric, NULL::text, 1::integer),
    (20, 139, 0, 4, 'Penthouse', 184, 1400, 257600, 39.8::numeric, NULL::text, 1::integer),
    (20, 140, 1, 4, 'Penthouse', 184, 1400, 257600, 39.8::numeric, NULL::text, 1::integer),
    (20, 137, 2, 4, 'Penthouse', 184, 1400, 257600, 39.8::numeric, NULL::text, 2::integer),
    (20, 138, 3, 4, 'Penthouse', 184, 1400, 257600, 39.8::numeric, NULL::text, 2::integer)
  ) AS v(floor, num, slot, rooms, kind, area, ppm, price, terrace, layout, entrance)
  JOIN "Floors" f ON f."BuildingId" = b AND f."Number" = v.floor;
  INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                          "At", "Ip", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', b, 'Seeded', NULL,
          jsonb_build_object('source', 'scripts/seed.sql', 'blockCode', 'B', 'concept', true, 'apartments', 208), ts, NULL, ts, ts);
  RAISE NOTICE 'Создан блок B: % помещений', 208;

  -- Блок C: 20 этажей, −2/−1 паркинг, 1–2 магазины, последний — пентхаусы.
  b := gen_random_uuid();
  INSERT INTO "Buildings" ("Id", "OrganizationId", "NameRu", "NameTg", "NameEn", "Address", "FloorsCount", "DescriptionRu",
    "DescriptionTg", "DescriptionEn", "ModelUrl", "CompletionYear", "PlannedApartments", "Amenities", "BlockCode", "SortOrder",
    "Footprint", "SitePosition", "Setbacks", "Wings", "PriceSteps", "PenthousePricePerM2", "PriceCurrency", "CommercialPricePerM2",
    "ParkingSpotPrice", "ElevatorsCount", "EntrancesCount", "LiftsPerEntrance", "IsPublished", "CreatedAt", "UpdatedAt")
  VALUES (b, org, 'Блок C', 'Блоки C', 'Block C', 'г. Душанбе, ул. Немата Карабаева, 22', 20,
    'Концепт: форма, расположение и планировки блока — визуализация до проекта застройщика, не проектная документация.',
    'Консепсия: шакл, ҷойгиршавӣ ва нақшаҳои блок — визуализатсия то лоиҳаи сохтмончӣ, ҳуҷҷати лоиҳавӣ нест.',
    'Concept: the block''s shape, placement and layouts are a visualisation before the developer''s project, not design documentation.',
    NULL, NULL, 140, ARRAY['underground_parking', 'closed_yard', 'playground', 'football_field', 'elevators', 'landscaping', 'commercial']::text[], 'C', 3,
    '[[0,5],[38.56,5],[38.56,0],[74.04,0],[74.04,16],[44.96,16],[44.96,14.5],[38.56,14.5],[38.56,19.5],[32.16,19.5],[32.16,21],[0,21]]'::jsonb,
    '{"x":75.15,"y":-70,"rotationDeg":70}'::jsonb,
    '[{"fromFloor":20,"footprint":[[3.63,4],[32.16,4],[32.16,5],[38.56,5],[38.56,0],[44.96,0],[44.96,-1],[71.41,-1],[71.41,17],[44.96,17],[44.96,14.5],[38.56,14.5],[38.56,19.5],[32.16,19.5],[32.16,22],[3.63,22]],"planDepth":8}]'::jsonb,
    '{"coreX":32.16,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":32.16,"front":[0,3,1],"back":[]},{"width":29.08,"front":[2,5,4],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":32.16,"front":[6,7],"back":[2,5]},{"width":29.08,"front":[3,4,0],"back":[1]}]},{"fromFloor":20,"depth":8,"wings":[{"width":28.53,"front":[2],"back":[3]},{"width":26.45,"front":[1],"back":[0]}]}]}'::jsonb,
    '[{"fromFloor":3,"toFloor":5,"pricePerM2":1200,"pricePerM2To":null},{"fromFloor":6,"toFloor":19,"pricePerM2":1200,"pricePerM2To":900},{"fromFloor":20,"toFloor":20,"pricePerM2":900,"pricePerM2To":null}]'::jsonb,
    1400, 'USD', 1500, 20000, 8, 2, 4, true, ts, ts);
  INSERT INTO "Floors" ("Id", "BuildingId", "Number", "PlanImageUrl", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), b, n, NULL, ts, ts FROM unnest(ARRAY[-2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]) AS n;
  INSERT INTO "Apartments" ("Id", "FloorId", "BuildingId", "Number", "PlanSlot", "Model3dId", "Rooms", "Area", "PricePerM2", "Price", "Currency",
    "Status", "Kind", "TerraceArea", "LayoutCode", "Entrance", "CreatedAt", "UpdatedAt")
  SELECT gen_random_uuid(), f."Id", b, v.num, v.slot, NULL, v.rooms, v.area, v.ppm, v.price, 'USD', 'Free', v.kind, v.terrace, v.layout, v.entrance, ts, ts
  FROM (VALUES
    (-2, 29, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 30, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 31, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 32, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 33, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 34, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 35, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 36, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 37, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 38, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 39, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 40, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 41, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 42, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 43, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 44, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 45, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 46, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 47, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 48, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 49, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 50, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 51, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 52, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 53, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 54, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 55, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-2, 56, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 1, 0, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 2, 1, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 3, 2, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 4, 3, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 5, 4, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 6, 5, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 7, 6, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 8, 7, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 9, 8, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 10, 9, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 11, 10, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 12, 11, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 13, 12, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 14, 13, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 15, 14, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 16, 15, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 17, 16, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 18, 17, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 19, 18, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 20, 19, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 21, 20, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 22, 21, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 23, 22, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 24, 23, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 25, 24, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 26, 25, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 27, 26, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (-1, 28, 27, 0, 'Parking', 13.25, 1509.43, 20000, NULL::numeric, NULL::text, NULL::integer),
    (1, 1, 0, 0, 'Commercial', 187.6, 1500, 281400, NULL::numeric, NULL::text, 1::integer),
    (1, 2, 1, 0, 'Commercial', 125.1, 1500, 187700, NULL::numeric, NULL::text, 1::integer),
    (1, 3, 2, 0, 'Commercial', 156.3, 1500, 234500, NULL::numeric, NULL::text, 2::integer),
    (1, 4, 3, 0, 'Commercial', 187.6, 1500, 281400, NULL::numeric, NULL::text, 1::integer),
    (1, 5, 4, 0, 'Commercial', 125.1, 1500, 187700, NULL::numeric, NULL::text, 2::integer),
    (1, 6, 5, 0, 'Commercial', 156.3, 1500, 234500, NULL::numeric, NULL::text, 2::integer),
    (2, 7, 0, 0, 'Commercial', 187.6, 1500, 281400, NULL::numeric, NULL::text, 1::integer),
    (2, 8, 1, 0, 'Commercial', 125.1, 1500, 187700, NULL::numeric, NULL::text, 1::integer),
    (2, 9, 2, 0, 'Commercial', 156.3, 1500, 234500, NULL::numeric, NULL::text, 2::integer),
    (2, 10, 3, 0, 'Commercial', 187.6, 1500, 281400, NULL::numeric, NULL::text, 1::integer),
    (2, 11, 4, 0, 'Commercial', 125.1, 1500, 187700, NULL::numeric, NULL::text, 2::integer),
    (2, 12, 5, 0, 'Commercial', 156.3, 1500, 234500, NULL::numeric, NULL::text, 2::integer),
    (3, 3, 0, 1, 'Residential', 49, 1200, 58800, NULL::numeric, NULL::text, 2::integer),
    (3, 4, 1, 4, 'Residential', 178, 1200, 213600, NULL::numeric, NULL::text, 2::integer),
    (3, 5, 2, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (3, 6, 3, 2, 'Residential', 77.3, 1200, 92800, NULL::numeric, NULL::text, 2::integer),
    (3, 7, 4, 2, 'Residential', 77.2, 1200, 92600, NULL::numeric, NULL::text, 2::integer),
    (3, 8, 5, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (3, 1, 6, 4, 'Residential', 177.7, 1200, 213200, NULL::numeric, NULL::text, 1::integer),
    (3, 2, 7, 1, 'Residential', 47.4, 1200, 56900, NULL::numeric, NULL::text, 1::integer),
    (4, 11, 0, 1, 'Residential', 49, 1200, 58800, NULL::numeric, NULL::text, 2::integer),
    (4, 12, 1, 4, 'Residential', 178, 1200, 213600, NULL::numeric, NULL::text, 2::integer),
    (4, 13, 2, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (4, 14, 3, 2, 'Residential', 77.3, 1200, 92800, NULL::numeric, NULL::text, 2::integer),
    (4, 15, 4, 2, 'Residential', 77.2, 1200, 92600, NULL::numeric, NULL::text, 2::integer),
    (4, 16, 5, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (4, 9, 6, 4, 'Residential', 177.7, 1200, 213200, NULL::numeric, NULL::text, 1::integer),
    (4, 10, 7, 1, 'Residential', 47.4, 1200, 56900, NULL::numeric, NULL::text, 1::integer),
    (5, 19, 0, 1, 'Residential', 49, 1200, 58800, NULL::numeric, NULL::text, 2::integer),
    (5, 20, 1, 4, 'Residential', 178, 1200, 213600, NULL::numeric, NULL::text, 2::integer),
    (5, 21, 2, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (5, 22, 3, 2, 'Residential', 77.3, 1200, 92800, NULL::numeric, NULL::text, 2::integer),
    (5, 23, 4, 2, 'Residential', 77.2, 1200, 92600, NULL::numeric, NULL::text, 2::integer),
    (5, 24, 5, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (5, 17, 6, 4, 'Residential', 177.7, 1200, 213200, NULL::numeric, NULL::text, 1::integer),
    (5, 18, 7, 1, 'Residential', 47.4, 1200, 56900, NULL::numeric, NULL::text, 1::integer),
    (6, 27, 0, 1, 'Residential', 49, 1200, 58800, NULL::numeric, NULL::text, 2::integer),
    (6, 28, 1, 4, 'Residential', 178, 1200, 213600, NULL::numeric, NULL::text, 2::integer),
    (6, 29, 2, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (6, 30, 3, 2, 'Residential', 77.3, 1200, 92800, NULL::numeric, NULL::text, 2::integer),
    (6, 31, 4, 2, 'Residential', 77.2, 1200, 92600, NULL::numeric, NULL::text, 2::integer),
    (6, 32, 5, 3, 'Residential', 109.5, 1200, 131400, NULL::numeric, NULL::text, 1::integer),
    (6, 25, 6, 4, 'Residential', 177.7, 1200, 213200, NULL::numeric, NULL::text, 1::integer),
    (6, 26, 7, 1, 'Residential', 47.4, 1200, 56900, NULL::numeric, NULL::text, 1::integer),
    (7, 35, 0, 1, 'Residential', 49, 1177, 57700, NULL::numeric, NULL::text, 2::integer),
    (7, 36, 1, 4, 'Residential', 178, 1177, 209500, NULL::numeric, NULL::text, 2::integer),
    (7, 37, 2, 3, 'Residential', 109.5, 1177, 128900, NULL::numeric, NULL::text, 1::integer),
    (7, 38, 3, 2, 'Residential', 77.3, 1177, 91000, NULL::numeric, NULL::text, 2::integer),
    (7, 39, 4, 2, 'Residential', 77.2, 1177, 90900, NULL::numeric, NULL::text, 2::integer),
    (7, 40, 5, 3, 'Residential', 109.5, 1177, 128900, NULL::numeric, NULL::text, 1::integer),
    (7, 33, 6, 4, 'Residential', 177.7, 1177, 209200, NULL::numeric, NULL::text, 1::integer),
    (7, 34, 7, 1, 'Residential', 47.4, 1177, 55800, NULL::numeric, NULL::text, 1::integer),
    (8, 43, 0, 1, 'Residential', 49, 1154, 56500, NULL::numeric, NULL::text, 2::integer),
    (8, 44, 1, 4, 'Residential', 178, 1154, 205400, NULL::numeric, NULL::text, 2::integer),
    (8, 45, 2, 3, 'Residential', 109.5, 1154, 126400, NULL::numeric, NULL::text, 1::integer),
    (8, 46, 3, 2, 'Residential', 77.3, 1154, 89200, NULL::numeric, NULL::text, 2::integer),
    (8, 47, 4, 2, 'Residential', 77.2, 1154, 89100, NULL::numeric, NULL::text, 2::integer),
    (8, 48, 5, 3, 'Residential', 109.5, 1154, 126400, NULL::numeric, NULL::text, 1::integer),
    (8, 41, 6, 4, 'Residential', 177.7, 1154, 205100, NULL::numeric, NULL::text, 1::integer),
    (8, 42, 7, 1, 'Residential', 47.4, 1154, 54700, NULL::numeric, NULL::text, 1::integer),
    (9, 51, 0, 1, 'Residential', 49, 1131, 55400, NULL::numeric, NULL::text, 2::integer),
    (9, 52, 1, 4, 'Residential', 178, 1131, 201300, NULL::numeric, NULL::text, 2::integer),
    (9, 53, 2, 3, 'Residential', 109.5, 1131, 123800, NULL::numeric, NULL::text, 1::integer),
    (9, 54, 3, 2, 'Residential', 77.3, 1131, 87400, NULL::numeric, NULL::text, 2::integer),
    (9, 55, 4, 2, 'Residential', 77.2, 1131, 87300, NULL::numeric, NULL::text, 2::integer),
    (9, 56, 5, 3, 'Residential', 109.5, 1131, 123800, NULL::numeric, NULL::text, 1::integer),
    (9, 49, 6, 4, 'Residential', 177.7, 1131, 201000, NULL::numeric, NULL::text, 1::integer),
    (9, 50, 7, 1, 'Residential', 47.4, 1131, 53600, NULL::numeric, NULL::text, 1::integer),
    (10, 59, 0, 1, 'Residential', 49, 1108, 54300, NULL::numeric, NULL::text, 2::integer),
    (10, 60, 1, 4, 'Residential', 178, 1108, 197200, NULL::numeric, NULL::text, 2::integer),
    (10, 61, 2, 3, 'Residential', 109.5, 1108, 121300, NULL::numeric, NULL::text, 1::integer),
    (10, 62, 3, 2, 'Residential', 77.3, 1108, 85600, NULL::numeric, NULL::text, 2::integer),
    (10, 63, 4, 2, 'Residential', 77.2, 1108, 85500, NULL::numeric, NULL::text, 2::integer),
    (10, 64, 5, 3, 'Residential', 109.5, 1108, 121300, NULL::numeric, NULL::text, 1::integer),
    (10, 57, 6, 4, 'Residential', 177.7, 1108, 196900, NULL::numeric, NULL::text, 1::integer),
    (10, 58, 7, 1, 'Residential', 47.4, 1108, 52500, NULL::numeric, NULL::text, 1::integer),
    (11, 67, 0, 1, 'Residential', 49, 1085, 53200, NULL::numeric, NULL::text, 2::integer),
    (11, 68, 1, 4, 'Residential', 178, 1085, 193100, NULL::numeric, NULL::text, 2::integer),
    (11, 69, 2, 3, 'Residential', 109.5, 1085, 118800, NULL::numeric, NULL::text, 1::integer),
    (11, 70, 3, 2, 'Residential', 77.3, 1085, 83900, NULL::numeric, NULL::text, 2::integer),
    (11, 71, 4, 2, 'Residential', 77.2, 1085, 83800, NULL::numeric, NULL::text, 2::integer),
    (11, 72, 5, 3, 'Residential', 109.5, 1085, 118800, NULL::numeric, NULL::text, 1::integer),
    (11, 65, 6, 4, 'Residential', 177.7, 1085, 192800, NULL::numeric, NULL::text, 1::integer),
    (11, 66, 7, 1, 'Residential', 47.4, 1085, 51400, NULL::numeric, NULL::text, 1::integer),
    (12, 75, 0, 1, 'Residential', 49, 1062, 52000, NULL::numeric, NULL::text, 2::integer),
    (12, 76, 1, 4, 'Residential', 178, 1062, 189000, NULL::numeric, NULL::text, 2::integer),
    (12, 77, 2, 3, 'Residential', 109.5, 1062, 116300, NULL::numeric, NULL::text, 1::integer),
    (12, 78, 3, 2, 'Residential', 77.3, 1062, 82100, NULL::numeric, NULL::text, 2::integer),
    (12, 79, 4, 2, 'Residential', 77.2, 1062, 82000, NULL::numeric, NULL::text, 2::integer),
    (12, 80, 5, 3, 'Residential', 109.5, 1062, 116300, NULL::numeric, NULL::text, 1::integer),
    (12, 73, 6, 4, 'Residential', 177.7, 1062, 188700, NULL::numeric, NULL::text, 1::integer),
    (12, 74, 7, 1, 'Residential', 47.4, 1062, 50300, NULL::numeric, NULL::text, 1::integer),
    (13, 83, 0, 1, 'Residential', 49, 1038, 50900, NULL::numeric, NULL::text, 2::integer),
    (13, 84, 1, 4, 'Residential', 178, 1038, 184800, NULL::numeric, NULL::text, 2::integer),
    (13, 85, 2, 3, 'Residential', 109.5, 1038, 113700, NULL::numeric, NULL::text, 1::integer),
    (13, 86, 3, 2, 'Residential', 77.3, 1038, 80200, NULL::numeric, NULL::text, 2::integer),
    (13, 87, 4, 2, 'Residential', 77.2, 1038, 80100, NULL::numeric, NULL::text, 2::integer),
    (13, 88, 5, 3, 'Residential', 109.5, 1038, 113700, NULL::numeric, NULL::text, 1::integer),
    (13, 81, 6, 4, 'Residential', 177.7, 1038, 184500, NULL::numeric, NULL::text, 1::integer),
    (13, 82, 7, 1, 'Residential', 47.4, 1038, 49200, NULL::numeric, NULL::text, 1::integer),
    (14, 91, 0, 1, 'Residential', 49, 1015, 49700, NULL::numeric, NULL::text, 2::integer),
    (14, 92, 1, 4, 'Residential', 178, 1015, 180700, NULL::numeric, NULL::text, 2::integer),
    (14, 93, 2, 3, 'Residential', 109.5, 1015, 111100, NULL::numeric, NULL::text, 1::integer),
    (14, 94, 3, 2, 'Residential', 77.3, 1015, 78500, NULL::numeric, NULL::text, 2::integer),
    (14, 95, 4, 2, 'Residential', 77.2, 1015, 78400, NULL::numeric, NULL::text, 2::integer),
    (14, 96, 5, 3, 'Residential', 109.5, 1015, 111100, NULL::numeric, NULL::text, 1::integer),
    (14, 89, 6, 4, 'Residential', 177.7, 1015, 180400, NULL::numeric, NULL::text, 1::integer),
    (14, 90, 7, 1, 'Residential', 47.4, 1015, 48100, NULL::numeric, NULL::text, 1::integer),
    (15, 99, 0, 1, 'Residential', 49, 992, 48600, NULL::numeric, NULL::text, 2::integer),
    (15, 100, 1, 4, 'Residential', 178, 992, 176600, NULL::numeric, NULL::text, 2::integer),
    (15, 101, 2, 3, 'Residential', 109.5, 992, 108600, NULL::numeric, NULL::text, 1::integer),
    (15, 102, 3, 2, 'Residential', 77.3, 992, 76700, NULL::numeric, NULL::text, 2::integer),
    (15, 103, 4, 2, 'Residential', 77.2, 992, 76600, NULL::numeric, NULL::text, 2::integer),
    (15, 104, 5, 3, 'Residential', 109.5, 992, 108600, NULL::numeric, NULL::text, 1::integer),
    (15, 97, 6, 4, 'Residential', 177.7, 992, 176300, NULL::numeric, NULL::text, 1::integer),
    (15, 98, 7, 1, 'Residential', 47.4, 992, 47000, NULL::numeric, NULL::text, 1::integer),
    (16, 107, 0, 1, 'Residential', 49, 969, 47500, NULL::numeric, NULL::text, 2::integer),
    (16, 108, 1, 4, 'Residential', 178, 969, 172500, NULL::numeric, NULL::text, 2::integer),
    (16, 109, 2, 3, 'Residential', 109.5, 969, 106100, NULL::numeric, NULL::text, 1::integer),
    (16, 110, 3, 2, 'Residential', 77.3, 969, 74900, NULL::numeric, NULL::text, 2::integer),
    (16, 111, 4, 2, 'Residential', 77.2, 969, 74800, NULL::numeric, NULL::text, 2::integer),
    (16, 112, 5, 3, 'Residential', 109.5, 969, 106100, NULL::numeric, NULL::text, 1::integer),
    (16, 105, 6, 4, 'Residential', 177.7, 969, 172200, NULL::numeric, NULL::text, 1::integer),
    (16, 106, 7, 1, 'Residential', 47.4, 969, 45900, NULL::numeric, NULL::text, 1::integer),
    (17, 115, 0, 1, 'Residential', 49, 946, 46400, NULL::numeric, NULL::text, 2::integer),
    (17, 116, 1, 4, 'Residential', 178, 946, 168400, NULL::numeric, NULL::text, 2::integer),
    (17, 117, 2, 3, 'Residential', 109.5, 946, 103600, NULL::numeric, NULL::text, 1::integer),
    (17, 118, 3, 2, 'Residential', 77.3, 946, 73100, NULL::numeric, NULL::text, 2::integer),
    (17, 119, 4, 2, 'Residential', 77.2, 946, 73000, NULL::numeric, NULL::text, 2::integer),
    (17, 120, 5, 3, 'Residential', 109.5, 946, 103600, NULL::numeric, NULL::text, 1::integer),
    (17, 113, 6, 4, 'Residential', 177.7, 946, 168100, NULL::numeric, NULL::text, 1::integer),
    (17, 114, 7, 1, 'Residential', 47.4, 946, 44800, NULL::numeric, NULL::text, 1::integer),
    (18, 123, 0, 1, 'Residential', 49, 923, 45200, NULL::numeric, NULL::text, 2::integer),
    (18, 124, 1, 4, 'Residential', 178, 923, 164300, NULL::numeric, NULL::text, 2::integer),
    (18, 125, 2, 3, 'Residential', 109.5, 923, 101100, NULL::numeric, NULL::text, 1::integer),
    (18, 126, 3, 2, 'Residential', 77.3, 923, 71300, NULL::numeric, NULL::text, 2::integer),
    (18, 127, 4, 2, 'Residential', 77.2, 923, 71300, NULL::numeric, NULL::text, 2::integer),
    (18, 128, 5, 3, 'Residential', 109.5, 923, 101100, NULL::numeric, NULL::text, 1::integer),
    (18, 121, 6, 4, 'Residential', 177.7, 923, 164000, NULL::numeric, NULL::text, 1::integer),
    (18, 122, 7, 1, 'Residential', 47.4, 923, 43800, NULL::numeric, NULL::text, 1::integer),
    (19, 131, 0, 1, 'Residential', 49, 900, 44100, NULL::numeric, NULL::text, 2::integer),
    (19, 132, 1, 4, 'Residential', 178, 900, 160200, NULL::numeric, NULL::text, 2::integer),
    (19, 133, 2, 3, 'Residential', 109.5, 900, 98600, NULL::numeric, NULL::text, 1::integer),
    (19, 134, 3, 2, 'Residential', 77.3, 900, 69600, NULL::numeric, NULL::text, 2::integer),
    (19, 135, 4, 2, 'Residential', 77.2, 900, 69500, NULL::numeric, NULL::text, 2::integer),
    (19, 136, 5, 3, 'Residential', 109.5, 900, 98600, NULL::numeric, NULL::text, 1::integer),
    (19, 129, 6, 4, 'Residential', 177.7, 900, 159900, NULL::numeric, NULL::text, 1::integer),
    (19, 130, 7, 1, 'Residential', 47.4, 900, 42700, NULL::numeric, NULL::text, 1::integer),
    (20, 139, 0, 4, 'Penthouse', 161.8, 1400, 226500, 26.5::numeric, NULL::text, 2::integer),
    (20, 140, 1, 4, 'Penthouse', 211.6, 1400, 296200, 34.6::numeric, NULL::text, 2::integer),
    (20, 137, 2, 4, 'Penthouse', 228.2, 1400, 319500, 37.3::numeric, NULL::text, 1::integer),
    (20, 138, 3, 4, 'Penthouse', 228.2, 1400, 319500, 37.3::numeric, NULL::text, 1::integer)
  ) AS v(floor, num, slot, rooms, kind, area, ppm, price, terrace, layout, entrance)
  JOIN "Floors" f ON f."BuildingId" = b AND f."Number" = v.floor;
  INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                          "At", "Ip", "CreatedAt", "UpdatedAt")
  VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', b, 'Seeded', NULL,
          jsonb_build_object('source', 'scripts/seed.sql', 'blockCode', 'C', 'concept', true, 'apartments', 208), ts, NULL, ts, ts);
  RAISE NOTICE 'Создан блок C: % помещений', 208;

  UPDATE "Organizations" SET "SitePlan" = '{"boundary":[[-100,-75],[105,-75],[105,22],[-100,22]],"zones":[{"kind":"road","polygon":[[-115,25],[120,25],[120,37],[-115,37]],"nameRu":"\u0443\u043B. \u041D\u0435\u043C\u0430\u0442\u0430 \u041A\u0430\u0440\u0430\u0431\u0430\u0435\u0432\u0430","nameTg":"\u043A\u04EF\u0447\u0430\u0438 \u041D\u0435\u043C\u0430\u0442 \u049A\u0430\u0440\u0430\u0431\u043E\u0435\u0432","nameEn":"Nemat Karabaev Street","main":true,"until":null},{"kind":"road","polygon":[[-115,-90],[120,-90],[120,-78],[-115,-78]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[-115,-90],[-103,-90],[-103,37],[-115,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[108,-90],[120,-90],[120,37],[108,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"lawn","polygon":[[-56,-42],[54,-42],[54,4],[-56,4]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"football_field","polygon":[[-21,-30],[21,-30],[21,-8],[-21,-8]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"playground","polygon":[[-48,-33],[-30,-33],[-30,-19],[-48,-19]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"path","polygon":[[-72,8],[72,8],[72,12],[-72,12]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-78.61,6.54],[-65.71,-28.92],[-63.4,-28.08],[-76.31,7.38]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-68.94,-27.48],[-68.1,-29.79],[-65.75,-28.93],[-66.59,-26.63]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-71.24,-28.32],[-61.31,-55.6],[-59.01,-54.76],[-68.94,-27.48]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-69.8,-22.21],[-68.43,-25.97],[-65.61,-24.94],[-66.98,-21.18]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-72.3,-29.93],[-70.94,-33.69],[-68.12,-32.67],[-69.49,-28.91]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-36.25,-49.95],[-0.5,-49.95],[-0.5,-47.5],[-36.25,-47.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-2.95,-52.5],[-0.5,-52.5],[-0.5,-50],[-2.95,-50]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-2.95,-54.95],[30.25,-54.95],[30.25,-52.5],[-2.95,-52.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-8.2,-51.5],[-4.2,-51.5],[-4.2,-48.5],[-8.2,-48.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-1.8,-56.5],[2.2,-56.5],[2.2,-53.5],[-1.8,-53.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[55.37,-62.8],[69.41,-24.22],[67.11,-23.38],[53.07,-61.96]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[70.97,-27.39],[71.81,-25.09],[69.46,-24.23],[68.62,-26.54]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[73.27,-28.23],[85.39,5.06],[83.09,5.9],[70.97,-27.39]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[68.24,-31.98],[69.6,-28.22],[66.78,-27.2],[65.42,-30.96]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[75.12,-27.68],[76.49,-23.92],[73.67,-22.89],[72.3,-26.65]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"parking_ramp","polygon":[[56,14],[70,14],[70,22],[56,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"driveway","polygon":[[56,22],[70,22],[70,25],[56,25]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"fence","polygon":[[-100,-75],[105,-75],[105,22],[-100,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null}],"playgroundMinDistanceM":null}'::jsonb, "UpdatedAt" = ts
  WHERE "Id" = org AND "SitePlan" IS NULL;
END $$;
-- END generated: Rich Tower blocks

-- Дома без блока (каждый запуск, аудит 29.11; раньше — только при создании блоков). Когда у организации на сайте блоки
-- A, B и C, её дома без буквы блока скрываются с публичного сайта (IsPublished = false, AuditLog Unpublished). Не
-- скрываются: дом с действующей сделкой (этап не Completed и не Cancelled) и дом, который сотрудник сам опубликовал в CRM
-- (AuditLog Published от пользователя) — владелец решил показывать его, скрипт не спорит. Квартиры, брони, сделки, графики
-- и платежи не меняются: покупатель видит свою сделку в кабинете, сотрудник — дом в CRM.
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  ts  constant timestamptz := now();
  old record;
BEGIN
  IF (SELECT count(DISTINCT "BlockCode") FROM "Buildings"
      WHERE "OrganizationId" = org AND "IsPublished" AND "BlockCode" IN ('A', 'B', 'C')) < 3 THEN
    RAISE NOTICE 'Блоков A/B/C на сайте нет — дома без блока не скрываются';
    RETURN;
  END IF;
  FOR old IN
    SELECT b."Id", b."NameRu" FROM "Buildings" b
    WHERE b."OrganizationId" = org AND b."BlockCode" IS NULL AND b."IsPublished"
      AND NOT EXISTS (SELECT 1 FROM "AuditLog" l WHERE l."Entity" = 'Building' AND l."EntityId" = b."Id"
                      AND l."Action" = 'Published' AND l."UserId" IS NOT NULL)
      AND NOT EXISTS (SELECT 1 FROM "Deals" d JOIN "Apartments" a ON a."Id" = d."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId"
                      WHERE f."BuildingId" = b."Id" AND d."Stage" NOT IN ('Completed', 'Cancelled'))
    ORDER BY b."Id"
  LOOP
    UPDATE "Buildings" SET "IsPublished" = false, "UpdatedAt" = ts WHERE "Id" = old."Id";
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', old."Id", 'Unpublished', jsonb_build_object('IsPublished', true),
            jsonb_build_object('IsPublished', false, 'reason', 'ЖК из блоков A/B/C', 'source', 'scripts/seed.sql'), ts, NULL, ts, ts);
    RAISE NOTICE 'Дом «%» скрыт с сайта (сделки и платежи не тронуты)', old."NameRu";
  END LOOP;
END $$;

-- BEGIN generated: Rich Tower layouts (RichTowerLayoutsSql.cs; UPDATE_SEED_SQL=1 dotnet test --filter RichTowerLayoutsSql)
-- Rich Tower — планировки по реальной типологии (этапы A–B, docs/DECISIONS.md «Планировки внутри контура»). Каждый запуск:
-- свободные квартиры и пентхаусы блоков A/B/C без брони и сделки получают площадь, комнаты, цену (своя цена м² × площадь,
-- до сотни) и террасу из сида; код шаблона планировки снимается. Занятые, магазины, паркинг и прежний дом — без изменений.
-- AuditLog «Updated» на каждую изменённую квартиру. Повторный запуск ничего не меняет.
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  ts  constant timestamptz := now();
  r   record;
  changed integer := 0;
BEGIN
  FOR r IN
    SELECT a."Id", a."Area" AS old_area, a."Rooms" AS old_rooms, a."Price" AS old_price, a."LayoutCode" AS old_layout,
           a."TerraceArea" AS old_terrace, v.area, v.rooms, v.terrace,
           round(v.area * a."PricePerM2" / 100) * 100 AS price
    FROM (VALUES
      ('A', 3, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 3, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 3, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 3, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 3, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 3, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 3, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 3, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 4, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 4, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 4, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 4, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 4, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 4, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 4, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 4, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 5, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 5, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 5, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 5, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 5, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 5, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 5, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 5, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 6, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 6, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 6, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 6, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 6, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 6, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 6, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 6, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 7, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 7, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 7, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 7, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 7, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 7, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 7, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 7, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 8, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 8, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 8, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 8, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 8, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 8, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 8, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 8, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 9, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 9, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 9, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 9, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 9, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 9, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 9, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 9, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 10, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 10, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 10, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 10, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 10, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 10, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 10, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 10, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 11, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 11, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 11, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 11, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 11, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 11, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 11, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 11, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 12, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 12, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 12, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 12, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 12, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 12, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 12, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 12, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 13, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 13, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 13, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 13, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 13, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 13, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 13, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 13, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 14, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 14, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 14, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 14, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 14, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 14, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 14, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 14, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 15, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 15, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 15, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 15, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 15, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 15, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 15, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 15, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 16, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 16, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 16, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 16, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 16, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 16, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 16, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 16, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 17, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 17, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 17, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 17, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 17, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 17, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 17, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 17, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 18, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 18, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 18, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 18, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 18, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 18, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 18, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 18, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 19, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 19, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 19, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 19, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 19, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 19, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 19, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 19, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 20, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 20, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 20, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 20, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 20, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 20, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 20, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 20, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 21, 0, 'Residential', 41.7, 1, NULL::numeric),
      ('A', 21, 1, 'Residential', 154, 4, NULL::numeric),
      ('A', 21, 2, 'Residential', 67.6, 2, NULL::numeric),
      ('A', 21, 3, 'Residential', 47.9, 1, NULL::numeric),
      ('A', 21, 4, 'Residential', 158.7, 4, NULL::numeric),
      ('A', 21, 5, 'Residential', 32, 0, NULL::numeric),
      ('A', 21, 6, 'Residential', 60.5, 2, NULL::numeric),
      ('A', 21, 7, 'Residential', 153, 4, NULL::numeric),
      ('A', 22, 0, 'Penthouse', 167.9, 4, 41.2::numeric),
      ('A', 22, 1, 'Penthouse', 178.4, 4, 43.8::numeric),
      ('A', 22, 2, 'Penthouse', 178.4, 4, 43.8::numeric),
      ('A', 22, 3, 'Penthouse', 174.9, 4, 42.9::numeric),
      ('B', 3, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 3, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 3, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 3, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 3, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 3, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 3, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 3, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 4, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 4, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 4, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 4, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 4, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 4, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 4, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 4, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 5, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 5, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 5, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 5, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 5, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 5, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 5, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 5, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 6, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 6, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 6, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 6, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 6, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 6, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 6, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 6, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 7, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 7, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 7, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 7, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 7, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 7, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 7, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 7, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 8, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 8, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 8, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 8, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 8, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 8, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 8, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 8, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 9, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 9, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 9, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 9, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 9, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 9, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 9, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 9, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 10, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 10, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 10, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 10, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 10, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 10, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 10, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 10, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 11, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 11, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 11, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 11, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 11, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 11, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 11, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 11, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 12, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 12, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 12, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 12, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 12, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 12, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 12, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 12, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 13, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 13, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 13, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 13, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 13, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 13, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 13, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 13, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 14, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 14, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 14, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 14, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 14, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 14, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 14, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 14, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 15, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 15, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 15, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 15, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 15, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 15, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 15, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 15, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 16, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 16, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 16, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 16, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 16, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 16, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 16, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 16, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 17, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 17, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 17, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 17, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 17, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 17, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 17, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 17, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 18, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 18, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 18, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 18, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 18, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 18, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 18, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 18, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 19, 0, 'Residential', 41.1, 1, NULL::numeric),
      ('B', 19, 1, 'Residential', 51.1, 1, NULL::numeric),
      ('B', 19, 2, 'Residential', 160, 4, NULL::numeric),
      ('B', 19, 3, 'Residential', 108.4, 3, NULL::numeric),
      ('B', 19, 4, 'Residential', 28.4, 0, NULL::numeric),
      ('B', 19, 5, 'Residential', 51.9, 1, NULL::numeric),
      ('B', 19, 6, 'Residential', 158.6, 4, NULL::numeric),
      ('B', 19, 7, 'Residential', 94.9, 3, NULL::numeric),
      ('B', 20, 0, 'Penthouse', 184, 4, 39.8::numeric),
      ('B', 20, 1, 'Penthouse', 184, 4, 39.8::numeric),
      ('B', 20, 2, 'Penthouse', 184, 4, 39.8::numeric),
      ('B', 20, 3, 'Penthouse', 184, 4, 39.8::numeric),
      ('C', 3, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 3, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 3, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 3, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 3, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 3, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 3, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 3, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 4, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 4, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 4, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 4, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 4, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 4, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 4, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 4, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 5, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 5, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 5, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 5, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 5, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 5, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 5, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 5, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 6, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 6, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 6, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 6, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 6, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 6, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 6, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 6, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 7, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 7, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 7, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 7, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 7, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 7, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 7, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 7, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 8, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 8, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 8, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 8, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 8, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 8, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 8, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 8, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 9, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 9, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 9, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 9, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 9, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 9, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 9, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 9, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 10, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 10, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 10, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 10, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 10, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 10, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 10, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 10, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 11, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 11, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 11, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 11, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 11, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 11, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 11, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 11, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 12, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 12, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 12, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 12, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 12, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 12, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 12, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 12, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 13, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 13, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 13, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 13, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 13, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 13, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 13, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 13, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 14, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 14, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 14, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 14, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 14, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 14, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 14, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 14, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 15, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 15, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 15, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 15, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 15, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 15, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 15, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 15, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 16, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 16, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 16, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 16, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 16, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 16, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 16, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 16, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 17, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 17, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 17, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 17, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 17, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 17, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 17, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 17, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 18, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 18, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 18, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 18, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 18, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 18, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 18, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 18, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 19, 0, 'Residential', 49, 1, NULL::numeric),
      ('C', 19, 1, 'Residential', 178, 4, NULL::numeric),
      ('C', 19, 2, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 19, 3, 'Residential', 77.3, 2, NULL::numeric),
      ('C', 19, 4, 'Residential', 77.2, 2, NULL::numeric),
      ('C', 19, 5, 'Residential', 109.5, 3, NULL::numeric),
      ('C', 19, 6, 'Residential', 177.7, 4, NULL::numeric),
      ('C', 19, 7, 'Residential', 47.4, 1, NULL::numeric),
      ('C', 20, 0, 'Penthouse', 161.8, 4, 26.5::numeric),
      ('C', 20, 1, 'Penthouse', 211.6, 4, 34.6::numeric),
      ('C', 20, 2, 'Penthouse', 228.2, 4, 37.3::numeric),
      ('C', 20, 3, 'Penthouse', 228.2, 4, 37.3::numeric)
    ) AS v(block, floor, slot, kind, area, rooms, terrace)
    JOIN "Buildings" b ON b."OrganizationId" = org AND b."BlockCode" = v.block
    JOIN "Floors" f ON f."BuildingId" = b."Id" AND f."Number" = v.floor
    JOIN "Apartments" a ON a."FloorId" = f."Id" AND a."PlanSlot" = v.slot AND a."Kind" = v.kind
    WHERE a."Status" = 'Free'
      AND NOT EXISTS (SELECT 1 FROM "Bookings" bk WHERE bk."ApartmentId" = a."Id" AND bk."Status" = 'Active')
      AND NOT EXISTS (SELECT 1 FROM "Deals" d WHERE d."ApartmentId" = a."Id" AND d."Stage" <> 'Cancelled')
      AND (a."Area" <> v.area OR a."Rooms" <> v.rooms OR a."Price" <> round(v.area * a."PricePerM2" / 100) * 100
           OR a."LayoutCode" IS NOT NULL OR a."TerraceArea" IS DISTINCT FROM v.terrace)
  LOOP
    UPDATE "Apartments" SET "Area" = r.area, "Rooms" = r.rooms, "Price" = r.price, "TerraceArea" = r.terrace,
      "LayoutCode" = NULL, "UpdatedAt" = ts
    WHERE "Id" = r."Id";
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Apartment', r."Id", 'Updated',
            jsonb_build_object('Area', r.old_area, 'Rooms', r.old_rooms, 'Price', r.old_price, 'LayoutCode', r.old_layout, 'TerraceArea', r.old_terrace),
            jsonb_build_object('Area', r.area, 'Rooms', r.rooms, 'Price', r.price, 'LayoutCode', NULL, 'TerraceArea', r.terrace,
              'source', 'scripts/seed.sql', 'reason', 'планировки внутри контура, реальная типология'), ts, NULL, ts, ts);
    changed := changed + 1;
  END LOOP;
  RAISE NOTICE 'Rich Tower: планировки — обновлено квартир: %', changed;
END $$;
-- END generated: Rich Tower layouts

-- BEGIN generated: Rich Tower form (RichTowerFormSql.cs; UPDATE_SEED_SQL=1 dotnet test --filter RichTowerFormSql)
-- Rich Tower — форма «Мавҷ» (решение владельца 25.12): контур, уступ пентхаусов, место и крылья блоков A/B/C, два подъезда
-- по 4 лифта, подъезд у каждого помещения. Сначала проверка площадей квартир (±3 % от сида), иначе ничего не меняется. Квартиры, сделки,
-- брони и платежи не трогаются. AuditLog «Updated» на изменённый блок. Повторный запуск ничего не меняет.
DO $$
DECLARE
  org constant uuid := '01a20000-0000-7000-8000-000000000001';
  ts  constant timestamptz := now();
  r   record;
  bad text;
  changed integer := 0;
  doors   integer := 0;
  old_plan jsonb;
BEGIN
  SELECT string_agg(format('%s, этаж %s, позиция %s: %s м² вместо %s', v.block, v.floor, v.slot, a."Area", v.area), '; ') INTO bad
  FROM (VALUES
    ('A', 3, 0, 'Residential', 41.7),
    ('A', 3, 1, 'Residential', 154),
    ('A', 3, 2, 'Residential', 67.6),
    ('A', 3, 3, 'Residential', 47.9),
    ('A', 3, 4, 'Residential', 158.7),
    ('A', 3, 5, 'Residential', 32),
    ('A', 3, 6, 'Residential', 60.5),
    ('A', 3, 7, 'Residential', 153),
    ('A', 4, 0, 'Residential', 41.7),
    ('A', 4, 1, 'Residential', 154),
    ('A', 4, 2, 'Residential', 67.6),
    ('A', 4, 3, 'Residential', 47.9),
    ('A', 4, 4, 'Residential', 158.7),
    ('A', 4, 5, 'Residential', 32),
    ('A', 4, 6, 'Residential', 60.5),
    ('A', 4, 7, 'Residential', 153),
    ('A', 5, 0, 'Residential', 41.7),
    ('A', 5, 1, 'Residential', 154),
    ('A', 5, 2, 'Residential', 67.6),
    ('A', 5, 3, 'Residential', 47.9),
    ('A', 5, 4, 'Residential', 158.7),
    ('A', 5, 5, 'Residential', 32),
    ('A', 5, 6, 'Residential', 60.5),
    ('A', 5, 7, 'Residential', 153),
    ('A', 6, 0, 'Residential', 41.7),
    ('A', 6, 1, 'Residential', 154),
    ('A', 6, 2, 'Residential', 67.6),
    ('A', 6, 3, 'Residential', 47.9),
    ('A', 6, 4, 'Residential', 158.7),
    ('A', 6, 5, 'Residential', 32),
    ('A', 6, 6, 'Residential', 60.5),
    ('A', 6, 7, 'Residential', 153),
    ('A', 7, 0, 'Residential', 41.7),
    ('A', 7, 1, 'Residential', 154),
    ('A', 7, 2, 'Residential', 67.6),
    ('A', 7, 3, 'Residential', 47.9),
    ('A', 7, 4, 'Residential', 158.7),
    ('A', 7, 5, 'Residential', 32),
    ('A', 7, 6, 'Residential', 60.5),
    ('A', 7, 7, 'Residential', 153),
    ('A', 8, 0, 'Residential', 41.7),
    ('A', 8, 1, 'Residential', 154),
    ('A', 8, 2, 'Residential', 67.6),
    ('A', 8, 3, 'Residential', 47.9),
    ('A', 8, 4, 'Residential', 158.7),
    ('A', 8, 5, 'Residential', 32),
    ('A', 8, 6, 'Residential', 60.5),
    ('A', 8, 7, 'Residential', 153),
    ('A', 9, 0, 'Residential', 41.7),
    ('A', 9, 1, 'Residential', 154),
    ('A', 9, 2, 'Residential', 67.6),
    ('A', 9, 3, 'Residential', 47.9),
    ('A', 9, 4, 'Residential', 158.7),
    ('A', 9, 5, 'Residential', 32),
    ('A', 9, 6, 'Residential', 60.5),
    ('A', 9, 7, 'Residential', 153),
    ('A', 10, 0, 'Residential', 41.7),
    ('A', 10, 1, 'Residential', 154),
    ('A', 10, 2, 'Residential', 67.6),
    ('A', 10, 3, 'Residential', 47.9),
    ('A', 10, 4, 'Residential', 158.7),
    ('A', 10, 5, 'Residential', 32),
    ('A', 10, 6, 'Residential', 60.5),
    ('A', 10, 7, 'Residential', 153),
    ('A', 11, 0, 'Residential', 41.7),
    ('A', 11, 1, 'Residential', 154),
    ('A', 11, 2, 'Residential', 67.6),
    ('A', 11, 3, 'Residential', 47.9),
    ('A', 11, 4, 'Residential', 158.7),
    ('A', 11, 5, 'Residential', 32),
    ('A', 11, 6, 'Residential', 60.5),
    ('A', 11, 7, 'Residential', 153),
    ('A', 12, 0, 'Residential', 41.7),
    ('A', 12, 1, 'Residential', 154),
    ('A', 12, 2, 'Residential', 67.6),
    ('A', 12, 3, 'Residential', 47.9),
    ('A', 12, 4, 'Residential', 158.7),
    ('A', 12, 5, 'Residential', 32),
    ('A', 12, 6, 'Residential', 60.5),
    ('A', 12, 7, 'Residential', 153),
    ('A', 13, 0, 'Residential', 41.7),
    ('A', 13, 1, 'Residential', 154),
    ('A', 13, 2, 'Residential', 67.6),
    ('A', 13, 3, 'Residential', 47.9),
    ('A', 13, 4, 'Residential', 158.7),
    ('A', 13, 5, 'Residential', 32),
    ('A', 13, 6, 'Residential', 60.5),
    ('A', 13, 7, 'Residential', 153),
    ('A', 14, 0, 'Residential', 41.7),
    ('A', 14, 1, 'Residential', 154),
    ('A', 14, 2, 'Residential', 67.6),
    ('A', 14, 3, 'Residential', 47.9),
    ('A', 14, 4, 'Residential', 158.7),
    ('A', 14, 5, 'Residential', 32),
    ('A', 14, 6, 'Residential', 60.5),
    ('A', 14, 7, 'Residential', 153),
    ('A', 15, 0, 'Residential', 41.7),
    ('A', 15, 1, 'Residential', 154),
    ('A', 15, 2, 'Residential', 67.6),
    ('A', 15, 3, 'Residential', 47.9),
    ('A', 15, 4, 'Residential', 158.7),
    ('A', 15, 5, 'Residential', 32),
    ('A', 15, 6, 'Residential', 60.5),
    ('A', 15, 7, 'Residential', 153),
    ('A', 16, 0, 'Residential', 41.7),
    ('A', 16, 1, 'Residential', 154),
    ('A', 16, 2, 'Residential', 67.6),
    ('A', 16, 3, 'Residential', 47.9),
    ('A', 16, 4, 'Residential', 158.7),
    ('A', 16, 5, 'Residential', 32),
    ('A', 16, 6, 'Residential', 60.5),
    ('A', 16, 7, 'Residential', 153),
    ('A', 17, 0, 'Residential', 41.7),
    ('A', 17, 1, 'Residential', 154),
    ('A', 17, 2, 'Residential', 67.6),
    ('A', 17, 3, 'Residential', 47.9),
    ('A', 17, 4, 'Residential', 158.7),
    ('A', 17, 5, 'Residential', 32),
    ('A', 17, 6, 'Residential', 60.5),
    ('A', 17, 7, 'Residential', 153),
    ('A', 18, 0, 'Residential', 41.7),
    ('A', 18, 1, 'Residential', 154),
    ('A', 18, 2, 'Residential', 67.6),
    ('A', 18, 3, 'Residential', 47.9),
    ('A', 18, 4, 'Residential', 158.7),
    ('A', 18, 5, 'Residential', 32),
    ('A', 18, 6, 'Residential', 60.5),
    ('A', 18, 7, 'Residential', 153),
    ('A', 19, 0, 'Residential', 41.7),
    ('A', 19, 1, 'Residential', 154),
    ('A', 19, 2, 'Residential', 67.6),
    ('A', 19, 3, 'Residential', 47.9),
    ('A', 19, 4, 'Residential', 158.7),
    ('A', 19, 5, 'Residential', 32),
    ('A', 19, 6, 'Residential', 60.5),
    ('A', 19, 7, 'Residential', 153),
    ('A', 20, 0, 'Residential', 41.7),
    ('A', 20, 1, 'Residential', 154),
    ('A', 20, 2, 'Residential', 67.6),
    ('A', 20, 3, 'Residential', 47.9),
    ('A', 20, 4, 'Residential', 158.7),
    ('A', 20, 5, 'Residential', 32),
    ('A', 20, 6, 'Residential', 60.5),
    ('A', 20, 7, 'Residential', 153),
    ('A', 21, 0, 'Residential', 41.7),
    ('A', 21, 1, 'Residential', 154),
    ('A', 21, 2, 'Residential', 67.6),
    ('A', 21, 3, 'Residential', 47.9),
    ('A', 21, 4, 'Residential', 158.7),
    ('A', 21, 5, 'Residential', 32),
    ('A', 21, 6, 'Residential', 60.5),
    ('A', 21, 7, 'Residential', 153),
    ('A', 22, 0, 'Penthouse', 167.9),
    ('A', 22, 1, 'Penthouse', 178.4),
    ('A', 22, 2, 'Penthouse', 178.4),
    ('A', 22, 3, 'Penthouse', 174.9),
    ('B', 3, 0, 'Residential', 41.1),
    ('B', 3, 1, 'Residential', 51.1),
    ('B', 3, 2, 'Residential', 160),
    ('B', 3, 3, 'Residential', 108.4),
    ('B', 3, 4, 'Residential', 28.4),
    ('B', 3, 5, 'Residential', 51.9),
    ('B', 3, 6, 'Residential', 158.6),
    ('B', 3, 7, 'Residential', 94.9),
    ('B', 4, 0, 'Residential', 41.1),
    ('B', 4, 1, 'Residential', 51.1),
    ('B', 4, 2, 'Residential', 160),
    ('B', 4, 3, 'Residential', 108.4),
    ('B', 4, 4, 'Residential', 28.4),
    ('B', 4, 5, 'Residential', 51.9),
    ('B', 4, 6, 'Residential', 158.6),
    ('B', 4, 7, 'Residential', 94.9),
    ('B', 5, 0, 'Residential', 41.1),
    ('B', 5, 1, 'Residential', 51.1),
    ('B', 5, 2, 'Residential', 160),
    ('B', 5, 3, 'Residential', 108.4),
    ('B', 5, 4, 'Residential', 28.4),
    ('B', 5, 5, 'Residential', 51.9),
    ('B', 5, 6, 'Residential', 158.6),
    ('B', 5, 7, 'Residential', 94.9),
    ('B', 6, 0, 'Residential', 41.1),
    ('B', 6, 1, 'Residential', 51.1),
    ('B', 6, 2, 'Residential', 160),
    ('B', 6, 3, 'Residential', 108.4),
    ('B', 6, 4, 'Residential', 28.4),
    ('B', 6, 5, 'Residential', 51.9),
    ('B', 6, 6, 'Residential', 158.6),
    ('B', 6, 7, 'Residential', 94.9),
    ('B', 7, 0, 'Residential', 41.1),
    ('B', 7, 1, 'Residential', 51.1),
    ('B', 7, 2, 'Residential', 160),
    ('B', 7, 3, 'Residential', 108.4),
    ('B', 7, 4, 'Residential', 28.4),
    ('B', 7, 5, 'Residential', 51.9),
    ('B', 7, 6, 'Residential', 158.6),
    ('B', 7, 7, 'Residential', 94.9),
    ('B', 8, 0, 'Residential', 41.1),
    ('B', 8, 1, 'Residential', 51.1),
    ('B', 8, 2, 'Residential', 160),
    ('B', 8, 3, 'Residential', 108.4),
    ('B', 8, 4, 'Residential', 28.4),
    ('B', 8, 5, 'Residential', 51.9),
    ('B', 8, 6, 'Residential', 158.6),
    ('B', 8, 7, 'Residential', 94.9),
    ('B', 9, 0, 'Residential', 41.1),
    ('B', 9, 1, 'Residential', 51.1),
    ('B', 9, 2, 'Residential', 160),
    ('B', 9, 3, 'Residential', 108.4),
    ('B', 9, 4, 'Residential', 28.4),
    ('B', 9, 5, 'Residential', 51.9),
    ('B', 9, 6, 'Residential', 158.6),
    ('B', 9, 7, 'Residential', 94.9),
    ('B', 10, 0, 'Residential', 41.1),
    ('B', 10, 1, 'Residential', 51.1),
    ('B', 10, 2, 'Residential', 160),
    ('B', 10, 3, 'Residential', 108.4),
    ('B', 10, 4, 'Residential', 28.4),
    ('B', 10, 5, 'Residential', 51.9),
    ('B', 10, 6, 'Residential', 158.6),
    ('B', 10, 7, 'Residential', 94.9),
    ('B', 11, 0, 'Residential', 41.1),
    ('B', 11, 1, 'Residential', 51.1),
    ('B', 11, 2, 'Residential', 160),
    ('B', 11, 3, 'Residential', 108.4),
    ('B', 11, 4, 'Residential', 28.4),
    ('B', 11, 5, 'Residential', 51.9),
    ('B', 11, 6, 'Residential', 158.6),
    ('B', 11, 7, 'Residential', 94.9),
    ('B', 12, 0, 'Residential', 41.1),
    ('B', 12, 1, 'Residential', 51.1),
    ('B', 12, 2, 'Residential', 160),
    ('B', 12, 3, 'Residential', 108.4),
    ('B', 12, 4, 'Residential', 28.4),
    ('B', 12, 5, 'Residential', 51.9),
    ('B', 12, 6, 'Residential', 158.6),
    ('B', 12, 7, 'Residential', 94.9),
    ('B', 13, 0, 'Residential', 41.1),
    ('B', 13, 1, 'Residential', 51.1),
    ('B', 13, 2, 'Residential', 160),
    ('B', 13, 3, 'Residential', 108.4),
    ('B', 13, 4, 'Residential', 28.4),
    ('B', 13, 5, 'Residential', 51.9),
    ('B', 13, 6, 'Residential', 158.6),
    ('B', 13, 7, 'Residential', 94.9),
    ('B', 14, 0, 'Residential', 41.1),
    ('B', 14, 1, 'Residential', 51.1),
    ('B', 14, 2, 'Residential', 160),
    ('B', 14, 3, 'Residential', 108.4),
    ('B', 14, 4, 'Residential', 28.4),
    ('B', 14, 5, 'Residential', 51.9),
    ('B', 14, 6, 'Residential', 158.6),
    ('B', 14, 7, 'Residential', 94.9),
    ('B', 15, 0, 'Residential', 41.1),
    ('B', 15, 1, 'Residential', 51.1),
    ('B', 15, 2, 'Residential', 160),
    ('B', 15, 3, 'Residential', 108.4),
    ('B', 15, 4, 'Residential', 28.4),
    ('B', 15, 5, 'Residential', 51.9),
    ('B', 15, 6, 'Residential', 158.6),
    ('B', 15, 7, 'Residential', 94.9),
    ('B', 16, 0, 'Residential', 41.1),
    ('B', 16, 1, 'Residential', 51.1),
    ('B', 16, 2, 'Residential', 160),
    ('B', 16, 3, 'Residential', 108.4),
    ('B', 16, 4, 'Residential', 28.4),
    ('B', 16, 5, 'Residential', 51.9),
    ('B', 16, 6, 'Residential', 158.6),
    ('B', 16, 7, 'Residential', 94.9),
    ('B', 17, 0, 'Residential', 41.1),
    ('B', 17, 1, 'Residential', 51.1),
    ('B', 17, 2, 'Residential', 160),
    ('B', 17, 3, 'Residential', 108.4),
    ('B', 17, 4, 'Residential', 28.4),
    ('B', 17, 5, 'Residential', 51.9),
    ('B', 17, 6, 'Residential', 158.6),
    ('B', 17, 7, 'Residential', 94.9),
    ('B', 18, 0, 'Residential', 41.1),
    ('B', 18, 1, 'Residential', 51.1),
    ('B', 18, 2, 'Residential', 160),
    ('B', 18, 3, 'Residential', 108.4),
    ('B', 18, 4, 'Residential', 28.4),
    ('B', 18, 5, 'Residential', 51.9),
    ('B', 18, 6, 'Residential', 158.6),
    ('B', 18, 7, 'Residential', 94.9),
    ('B', 19, 0, 'Residential', 41.1),
    ('B', 19, 1, 'Residential', 51.1),
    ('B', 19, 2, 'Residential', 160),
    ('B', 19, 3, 'Residential', 108.4),
    ('B', 19, 4, 'Residential', 28.4),
    ('B', 19, 5, 'Residential', 51.9),
    ('B', 19, 6, 'Residential', 158.6),
    ('B', 19, 7, 'Residential', 94.9),
    ('B', 20, 0, 'Penthouse', 184),
    ('B', 20, 1, 'Penthouse', 184),
    ('B', 20, 2, 'Penthouse', 184),
    ('B', 20, 3, 'Penthouse', 184),
    ('C', 3, 0, 'Residential', 49),
    ('C', 3, 1, 'Residential', 178),
    ('C', 3, 2, 'Residential', 109.5),
    ('C', 3, 3, 'Residential', 77.3),
    ('C', 3, 4, 'Residential', 77.2),
    ('C', 3, 5, 'Residential', 109.5),
    ('C', 3, 6, 'Residential', 177.7),
    ('C', 3, 7, 'Residential', 47.4),
    ('C', 4, 0, 'Residential', 49),
    ('C', 4, 1, 'Residential', 178),
    ('C', 4, 2, 'Residential', 109.5),
    ('C', 4, 3, 'Residential', 77.3),
    ('C', 4, 4, 'Residential', 77.2),
    ('C', 4, 5, 'Residential', 109.5),
    ('C', 4, 6, 'Residential', 177.7),
    ('C', 4, 7, 'Residential', 47.4),
    ('C', 5, 0, 'Residential', 49),
    ('C', 5, 1, 'Residential', 178),
    ('C', 5, 2, 'Residential', 109.5),
    ('C', 5, 3, 'Residential', 77.3),
    ('C', 5, 4, 'Residential', 77.2),
    ('C', 5, 5, 'Residential', 109.5),
    ('C', 5, 6, 'Residential', 177.7),
    ('C', 5, 7, 'Residential', 47.4),
    ('C', 6, 0, 'Residential', 49),
    ('C', 6, 1, 'Residential', 178),
    ('C', 6, 2, 'Residential', 109.5),
    ('C', 6, 3, 'Residential', 77.3),
    ('C', 6, 4, 'Residential', 77.2),
    ('C', 6, 5, 'Residential', 109.5),
    ('C', 6, 6, 'Residential', 177.7),
    ('C', 6, 7, 'Residential', 47.4),
    ('C', 7, 0, 'Residential', 49),
    ('C', 7, 1, 'Residential', 178),
    ('C', 7, 2, 'Residential', 109.5),
    ('C', 7, 3, 'Residential', 77.3),
    ('C', 7, 4, 'Residential', 77.2),
    ('C', 7, 5, 'Residential', 109.5),
    ('C', 7, 6, 'Residential', 177.7),
    ('C', 7, 7, 'Residential', 47.4),
    ('C', 8, 0, 'Residential', 49),
    ('C', 8, 1, 'Residential', 178),
    ('C', 8, 2, 'Residential', 109.5),
    ('C', 8, 3, 'Residential', 77.3),
    ('C', 8, 4, 'Residential', 77.2),
    ('C', 8, 5, 'Residential', 109.5),
    ('C', 8, 6, 'Residential', 177.7),
    ('C', 8, 7, 'Residential', 47.4),
    ('C', 9, 0, 'Residential', 49),
    ('C', 9, 1, 'Residential', 178),
    ('C', 9, 2, 'Residential', 109.5),
    ('C', 9, 3, 'Residential', 77.3),
    ('C', 9, 4, 'Residential', 77.2),
    ('C', 9, 5, 'Residential', 109.5),
    ('C', 9, 6, 'Residential', 177.7),
    ('C', 9, 7, 'Residential', 47.4),
    ('C', 10, 0, 'Residential', 49),
    ('C', 10, 1, 'Residential', 178),
    ('C', 10, 2, 'Residential', 109.5),
    ('C', 10, 3, 'Residential', 77.3),
    ('C', 10, 4, 'Residential', 77.2),
    ('C', 10, 5, 'Residential', 109.5),
    ('C', 10, 6, 'Residential', 177.7),
    ('C', 10, 7, 'Residential', 47.4),
    ('C', 11, 0, 'Residential', 49),
    ('C', 11, 1, 'Residential', 178),
    ('C', 11, 2, 'Residential', 109.5),
    ('C', 11, 3, 'Residential', 77.3),
    ('C', 11, 4, 'Residential', 77.2),
    ('C', 11, 5, 'Residential', 109.5),
    ('C', 11, 6, 'Residential', 177.7),
    ('C', 11, 7, 'Residential', 47.4),
    ('C', 12, 0, 'Residential', 49),
    ('C', 12, 1, 'Residential', 178),
    ('C', 12, 2, 'Residential', 109.5),
    ('C', 12, 3, 'Residential', 77.3),
    ('C', 12, 4, 'Residential', 77.2),
    ('C', 12, 5, 'Residential', 109.5),
    ('C', 12, 6, 'Residential', 177.7),
    ('C', 12, 7, 'Residential', 47.4),
    ('C', 13, 0, 'Residential', 49),
    ('C', 13, 1, 'Residential', 178),
    ('C', 13, 2, 'Residential', 109.5),
    ('C', 13, 3, 'Residential', 77.3),
    ('C', 13, 4, 'Residential', 77.2),
    ('C', 13, 5, 'Residential', 109.5),
    ('C', 13, 6, 'Residential', 177.7),
    ('C', 13, 7, 'Residential', 47.4),
    ('C', 14, 0, 'Residential', 49),
    ('C', 14, 1, 'Residential', 178),
    ('C', 14, 2, 'Residential', 109.5),
    ('C', 14, 3, 'Residential', 77.3),
    ('C', 14, 4, 'Residential', 77.2),
    ('C', 14, 5, 'Residential', 109.5),
    ('C', 14, 6, 'Residential', 177.7),
    ('C', 14, 7, 'Residential', 47.4),
    ('C', 15, 0, 'Residential', 49),
    ('C', 15, 1, 'Residential', 178),
    ('C', 15, 2, 'Residential', 109.5),
    ('C', 15, 3, 'Residential', 77.3),
    ('C', 15, 4, 'Residential', 77.2),
    ('C', 15, 5, 'Residential', 109.5),
    ('C', 15, 6, 'Residential', 177.7),
    ('C', 15, 7, 'Residential', 47.4),
    ('C', 16, 0, 'Residential', 49),
    ('C', 16, 1, 'Residential', 178),
    ('C', 16, 2, 'Residential', 109.5),
    ('C', 16, 3, 'Residential', 77.3),
    ('C', 16, 4, 'Residential', 77.2),
    ('C', 16, 5, 'Residential', 109.5),
    ('C', 16, 6, 'Residential', 177.7),
    ('C', 16, 7, 'Residential', 47.4),
    ('C', 17, 0, 'Residential', 49),
    ('C', 17, 1, 'Residential', 178),
    ('C', 17, 2, 'Residential', 109.5),
    ('C', 17, 3, 'Residential', 77.3),
    ('C', 17, 4, 'Residential', 77.2),
    ('C', 17, 5, 'Residential', 109.5),
    ('C', 17, 6, 'Residential', 177.7),
    ('C', 17, 7, 'Residential', 47.4),
    ('C', 18, 0, 'Residential', 49),
    ('C', 18, 1, 'Residential', 178),
    ('C', 18, 2, 'Residential', 109.5),
    ('C', 18, 3, 'Residential', 77.3),
    ('C', 18, 4, 'Residential', 77.2),
    ('C', 18, 5, 'Residential', 109.5),
    ('C', 18, 6, 'Residential', 177.7),
    ('C', 18, 7, 'Residential', 47.4),
    ('C', 19, 0, 'Residential', 49),
    ('C', 19, 1, 'Residential', 178),
    ('C', 19, 2, 'Residential', 109.5),
    ('C', 19, 3, 'Residential', 77.3),
    ('C', 19, 4, 'Residential', 77.2),
    ('C', 19, 5, 'Residential', 109.5),
    ('C', 19, 6, 'Residential', 177.7),
    ('C', 19, 7, 'Residential', 47.4),
    ('C', 20, 0, 'Penthouse', 161.8),
    ('C', 20, 1, 'Penthouse', 211.6),
    ('C', 20, 2, 'Penthouse', 228.2),
    ('C', 20, 3, 'Penthouse', 228.2)
  ) AS v(block, floor, slot, kind, area)
  JOIN "Buildings" b ON b."OrganizationId" = org AND b."BlockCode" = v.block
  JOIN "Floors" f ON f."BuildingId" = b."Id" AND f."Number" = v.floor
  JOIN "Apartments" a ON a."FloorId" = f."Id" AND a."PlanSlot" = v.slot AND a."Kind" = v.kind
  WHERE abs(a."Area" - v.area) > v.area * 0.03;
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'Форма блоков не применена: площадь квартир отличается от сида больше чем на 3 %%: %', bad;
  END IF;
  FOR r IN
    SELECT b."Id", b."Footprint" AS old_fp, b."Setbacks" AS old_sb, b."SitePosition" AS old_pos, b."Wings" AS old_wings,
           b."ElevatorsCount" AS old_lifts, b."EntrancesCount" AS old_entrances, b."LiftsPerEntrance" AS old_per, b."TourDataVerifiedAt" AS old_verified,
           v.fp, v.sb, v.pos, v.wings
    FROM (VALUES
      ('A', '[[0,5],[35.23,5],[35.23,0],[64.31,0],[64.31,16],[41.63,16],[41.63,14.5],[35.23,14.5],[35.23,19.5],[28.83,19.5],[28.83,21],[0,21]]'::jsonb, '[{"fromFloor":22,"footprint":[[6.96,4],[28.83,4],[28.83,5],[35.23,5],[35.23,0],[41.63,0],[41.63,-1],[63.93,-1],[63.93,17],[41.63,17],[41.63,14.5],[35.23,14.5],[35.23,19.5],[28.83,19.5],[28.83,22],[6.96,22]],"planDepth":8}]'::jsonb, '{"x":-98.39,"y":-0.66,"rotationDeg":-70}'::jsonb,
       '{"coreX":28.83,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":28.83,"front":[0,3,2],"back":[]},{"width":22.68,"front":[1,5,4],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":28.83,"front":[7,3],"back":[2,6,0,5]},{"width":22.68,"front":[4],"back":[1]}]},{"fromFloor":22,"depth":8,"wings":[{"width":21.87,"front":[3],"back":[0]},{"width":22.3,"front":[1],"back":[2]}]}]}'::jsonb),
      ('B', '[[0,5],[33.25,5],[33.25,0],[66.5,0],[66.5,16],[39.65,16],[39.65,14.5],[33.25,14.5],[33.25,19.5],[26.85,19.5],[26.85,21],[0,21]]'::jsonb, '[{"fromFloor":20,"footprint":[[3.85,4],[26.85,4],[26.85,5],[33.25,5],[33.25,0],[39.65,0],[39.65,-1],[62.65,-1],[62.65,17],[39.65,17],[39.65,14.5],[33.25,14.5],[33.25,19.5],[26.85,19.5],[26.85,22],[3.85,22]],"planDepth":8}]'::jsonb, '{"x":-36.25,"y":-71,"rotationDeg":0}'::jsonb,
       '{"coreX":26.85,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":26.85,"front":[0,1,2],"back":[]},{"width":26.85,"front":[3,4,5],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":26.85,"front":[7,5,0],"back":[6]},{"width":26.85,"front":[3,1,4],"back":[2]}]},{"fromFloor":20,"depth":8,"wings":[{"width":23,"front":[0],"back":[1]},{"width":23,"front":[2],"back":[3]}]}]}'::jsonb),
      ('C', '[[0,5],[38.56,5],[38.56,0],[74.04,0],[74.04,16],[44.96,16],[44.96,14.5],[38.56,14.5],[38.56,19.5],[32.16,19.5],[32.16,21],[0,21]]'::jsonb, '[{"fromFloor":20,"footprint":[[3.63,4],[32.16,4],[32.16,5],[38.56,5],[38.56,0],[44.96,0],[44.96,-1],[71.41,-1],[71.41,17],[44.96,17],[44.96,14.5],[38.56,14.5],[38.56,19.5],[32.16,19.5],[32.16,22],[3.63,22]],"planDepth":8}]'::jsonb, '{"x":75.15,"y":-70,"rotationDeg":70}'::jsonb,
       '{"coreX":32.16,"core":6.4,"shift":5,"corridor":2,"slab":{"fromFloor":3,"base":0.75,"amp":1.55,"waves":1.35,"end":1,"inner":0.2,"radius":2.9,"step":0.75,"rightPhase":1.7,"backPhase":2.2,"order":[0,1,2,3,2,1]},"floors":[{"fromFloor":1,"depth":16,"wings":[{"width":32.16,"front":[0,3,1],"back":[]},{"width":29.08,"front":[2,5,4],"back":[]}]},{"fromFloor":3,"depth":7,"wings":[{"width":32.16,"front":[6,7],"back":[2,5]},{"width":29.08,"front":[3,4,0],"back":[1]}]},{"fromFloor":20,"depth":8,"wings":[{"width":28.53,"front":[2],"back":[3]},{"width":26.45,"front":[1],"back":[0]}]}]}'::jsonb)
    ) AS v(block, fp, sb, pos, wings)
    JOIN "Buildings" b ON b."OrganizationId" = org AND b."BlockCode" = v.block
    WHERE b."Footprint" IS DISTINCT FROM v.fp OR b."Setbacks" IS DISTINCT FROM v.sb OR b."SitePosition" IS DISTINCT FROM v.pos
       OR b."Wings" IS DISTINCT FROM v.wings
  LOOP
    UPDATE "Buildings" SET "Footprint" = r.fp, "Setbacks" = r.sb, "SitePosition" = r.pos, "Wings" = r.wings,
      "ElevatorsCount" = 8, "EntrancesCount" = 2, "LiftsPerEntrance" = 4,
      "TourDataVerifiedAt" = NULL, "UpdatedAt" = ts WHERE "Id" = r."Id";
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', r."Id", 'Updated',
            jsonb_build_object('Footprint', r.old_fp, 'Setbacks', r.old_sb, 'SitePosition', r.old_pos, 'Wings', r.old_wings,
              'ElevatorsCount', r.old_lifts, 'EntrancesCount', r.old_entrances, 'LiftsPerEntrance', r.old_per, 'TourDataVerifiedAt', r.old_verified),
            jsonb_build_object('Footprint', r.fp, 'Setbacks', r.sb, 'SitePosition', r.pos, 'Wings', r.wings,
              'ElevatorsCount', 8, 'EntrancesCount', 2, 'LiftsPerEntrance', 4, 'TourDataVerifiedAt', NULL,
              'source', 'scripts/seed.sql', 'reason', 'форма «Мавҷ», два подъезда, решение владельца 25.12'), ts, NULL, ts, ts);
    changed := changed + 1;
  END LOOP;
  RAISE NOTICE 'Rich Tower: форма блоков — обновлено блоков: %', changed;
  UPDATE "Apartments" a SET "Entrance" = v.entrance, "UpdatedAt" = ts
  FROM (VALUES
    ('A', 1, 2, 0, 1),
    ('A', 1, 2, 1, 2),
    ('A', 1, 2, 2, 1),
    ('A', 1, 2, 3, 1),
    ('A', 1, 2, 4, 2),
    ('A', 1, 2, 5, 2),
    ('A', 3, 21, 0, 1),
    ('A', 3, 21, 1, 2),
    ('A', 3, 21, 2, 1),
    ('A', 3, 21, 3, 1),
    ('A', 3, 21, 4, 2),
    ('A', 3, 21, 5, 1),
    ('A', 3, 21, 6, 1),
    ('A', 3, 21, 7, 1),
    ('A', 22, 22, 0, 1),
    ('A', 22, 22, 1, 2),
    ('A', 22, 22, 2, 2),
    ('A', 22, 22, 3, 1),
    ('B', 1, 2, 0, 1),
    ('B', 1, 2, 1, 1),
    ('B', 1, 2, 2, 1),
    ('B', 1, 2, 3, 2),
    ('B', 1, 2, 4, 2),
    ('B', 1, 2, 5, 2),
    ('B', 3, 19, 0, 1),
    ('B', 3, 19, 1, 2),
    ('B', 3, 19, 2, 2),
    ('B', 3, 19, 3, 2),
    ('B', 3, 19, 4, 2),
    ('B', 3, 19, 5, 1),
    ('B', 3, 19, 6, 1),
    ('B', 3, 19, 7, 1),
    ('B', 20, 20, 0, 1),
    ('B', 20, 20, 1, 1),
    ('B', 20, 20, 2, 2),
    ('B', 20, 20, 3, 2),
    ('C', 1, 2, 0, 1),
    ('C', 1, 2, 1, 1),
    ('C', 1, 2, 2, 2),
    ('C', 1, 2, 3, 1),
    ('C', 1, 2, 4, 2),
    ('C', 1, 2, 5, 2),
    ('C', 3, 19, 0, 2),
    ('C', 3, 19, 1, 2),
    ('C', 3, 19, 2, 1),
    ('C', 3, 19, 3, 2),
    ('C', 3, 19, 4, 2),
    ('C', 3, 19, 5, 1),
    ('C', 3, 19, 6, 1),
    ('C', 3, 19, 7, 1),
    ('C', 20, 20, 0, 2),
    ('C', 20, 20, 1, 2),
    ('C', 20, 20, 2, 1),
    ('C', 20, 20, 3, 1)
  ) AS v(block, from_floor, to_floor, slot, entrance)
  JOIN "Buildings" b ON b."OrganizationId" = org AND b."BlockCode" = v.block
  JOIN "Floors" f ON f."BuildingId" = b."Id" AND f."Number" BETWEEN v.from_floor AND v.to_floor
  WHERE a."FloorId" = f."Id" AND a."PlanSlot" = v.slot AND a."Entrance" IS DISTINCT FROM v.entrance;
  GET DIAGNOSTICS doors = ROW_COUNT;
  IF doors > 0 THEN
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'ApartmentEntrancesSet', NULL,
            jsonb_build_object('source', 'scripts/seed.sql', 'reason', 'подъезды крыльев', 'units', doors), ts, NULL, ts, ts);
  END IF;
  RAISE NOTICE 'Rich Tower: подъезд указан у помещений: %', doors;
  SELECT "SitePlan" INTO old_plan FROM "Organizations" WHERE "Id" = org;
  UPDATE "Organizations" SET "SitePlan" = '{"boundary":[[-100,-75],[105,-75],[105,22],[-100,22]],"zones":[{"kind":"road","polygon":[[-115,25],[120,25],[120,37],[-115,37]],"nameRu":"\u0443\u043B. \u041D\u0435\u043C\u0430\u0442\u0430 \u041A\u0430\u0440\u0430\u0431\u0430\u0435\u0432\u0430","nameTg":"\u043A\u04EF\u0447\u0430\u0438 \u041D\u0435\u043C\u0430\u0442 \u049A\u0430\u0440\u0430\u0431\u043E\u0435\u0432","nameEn":"Nemat Karabaev Street","main":true,"until":null},{"kind":"road","polygon":[[-115,-90],[120,-90],[120,-78],[-115,-78]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[-115,-90],[-103,-90],[-103,37],[-115,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[108,-90],[120,-90],[120,37],[108,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"lawn","polygon":[[-56,-42],[54,-42],[54,4],[-56,4]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"football_field","polygon":[[-21,-30],[21,-30],[21,-8],[-21,-8]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"playground","polygon":[[-48,-33],[-30,-33],[-30,-19],[-48,-19]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"path","polygon":[[-72,8],[72,8],[72,12],[-72,12]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-78.61,6.54],[-65.71,-28.92],[-63.4,-28.08],[-76.31,7.38]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-68.94,-27.48],[-68.1,-29.79],[-65.75,-28.93],[-66.59,-26.63]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-71.24,-28.32],[-61.31,-55.6],[-59.01,-54.76],[-68.94,-27.48]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-69.8,-22.21],[-68.43,-25.97],[-65.61,-24.94],[-66.98,-21.18]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-72.3,-29.93],[-70.94,-33.69],[-68.12,-32.67],[-69.49,-28.91]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-36.25,-49.95],[-0.5,-49.95],[-0.5,-47.5],[-36.25,-47.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-2.95,-52.5],[-0.5,-52.5],[-0.5,-50],[-2.95,-50]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-2.95,-54.95],[30.25,-54.95],[30.25,-52.5],[-2.95,-52.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-8.2,-51.5],[-4.2,-51.5],[-4.2,-48.5],[-8.2,-48.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-1.8,-56.5],[2.2,-56.5],[2.2,-53.5],[-1.8,-53.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[55.37,-62.8],[69.41,-24.22],[67.11,-23.38],[53.07,-61.96]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[70.97,-27.39],[71.81,-25.09],[69.46,-24.23],[68.62,-26.54]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[73.27,-28.23],[85.39,5.06],[83.09,5.9],[70.97,-27.39]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[68.24,-31.98],[69.6,-28.22],[66.78,-27.2],[65.42,-30.96]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[75.12,-27.68],[76.49,-23.92],[73.67,-22.89],[72.3,-26.65]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"parking_ramp","polygon":[[56,14],[70,14],[70,22],[56,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"driveway","polygon":[[56,22],[70,22],[70,25],[56,25]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"fence","polygon":[[-100,-75],[105,-75],[105,22],[-100,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null}],"playgroundMinDistanceM":null}'::jsonb, "UpdatedAt" = ts
  WHERE "Id" = org AND "SitePlan" IN ('{"boundary":[[-100,-75],[105,-75],[105,22],[-100,22]],"zones":[{"kind":"football_field","polygon":[[-6,-30],[36,-30],[36,-8],[-6,-8]]},{"kind":"playground","polygon":[[-42,-32],[-24,-32],[-24,-18],[-42,-18]]},{"kind":"lawn","polygon":[[-46,-36],[48,-36],[48,6],[-46,6]]},{"kind":"path","polygon":[[-46,8],[48,8],[48,12],[-46,12]]},{"kind":"parking_ramp","polygon":[[-12,14],[2,14],[2,22],[-12,22]]}]}'::jsonb,
    '{"boundary":[[-100,-75],[105,-75],[105,22],[-100,22]],"zones":[{"kind":"road","polygon":[[-115,25],[120,25],[120,37],[-115,37]],"nameRu":"\u0443\u043B. \u041D\u0435\u043C\u0430\u0442\u0430 \u041A\u0430\u0440\u0430\u0431\u0430\u0435\u0432\u0430","nameTg":"\u043A\u04EF\u0447\u0430\u0438 \u041D\u0435\u043C\u0430\u0442 \u049A\u0430\u0440\u0430\u0431\u043E\u0435\u0432","nameEn":"Nemat Karabaev Street","main":true,"until":null},{"kind":"road","polygon":[[-115,-90],[120,-90],[120,-78],[-115,-78]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[-115,-90],[-103,-90],[-103,37],[-115,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"road","polygon":[[108,-90],[120,-90],[120,37],[108,37]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"lawn","polygon":[[-46,-36],[48,-36],[48,6],[-46,6]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"football_field","polygon":[[-6,-30],[36,-30],[36,-8],[-6,-8]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"playground","polygon":[[-53,-36],[-35,-36],[-35,-22],[-53,-22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"path","polygon":[[-46,8],[48,8],[48,12],[-46,12]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-56.8,-66],[-54.8,-66],[-54.8,-5],[-56.8,-5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[-30.8,-55],[30.8,-55],[30.8,-53],[-30.8,-53]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"sidewalk","polygon":[[54.8,-68],[56.8,-68],[56.8,2.4],[54.8,2.4]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-56.8,-37.5],[-53.8,-37.5],[-53.8,-33.5],[-56.8,-33.5]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[-2,-55],[2,-55],[2,-52],[-2,-52]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"entrance","polygon":[[53.8,-34.8],[56.8,-34.8],[56.8,-30.8],[53.8,-30.8]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"parking_ramp","polygon":[[-12,14],[2,14],[2,22],[-12,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"driveway","polygon":[[-12,22],[2,22],[2,25],[-12,25]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null},{"kind":"fence","polygon":[[-100,-75],[105,-75],[105,22],[-100,22]],"nameRu":null,"nameTg":null,"nameEn":null,"main":false,"until":null}],"playgroundMinDistanceM":null}'::jsonb);
  IF FOUND THEN
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'SitePlanUpdated', old_plan,
            jsonb_build_object('source', 'scripts/seed.sql', 'reason', 'форма «Мавҷ»: два подъезда у блока'), ts, NULL, ts, ts);
    RAISE NOTICE 'Rich Tower: генплан участка обновлён';
  END IF;
END $$;
-- END generated: Rich Tower form

-- Адрес ЖК (решение владельца 29.11): «г. Душанбе, ул. Немата Карабаева, 22» — у организации (сайт, карта, письма) и у
-- всех её домов (блоки A/B/C и прежние дома, в том числе скрытые с сайта). Каждый запуск: меняется только адрес, который
-- отличается; на каждое изменение — запись AddressUpdated в AuditLog (было/стало). Телефон, Telegram, почта, имя, цены,
-- квартиры, брони, сделки и платежи не трогаются. Повторный запуск — 0 изменений.
DO $$
DECLARE
  org  constant uuid := '01a20000-0000-7000-8000-000000000001';
  addr constant text := 'г. Душанбе, ул. Немата Карабаева, 22';
  old_addr text;
  b record;
  n int := 0;
BEGIN
  SELECT "Address" INTO old_addr FROM "Organizations" WHERE "Id" = org;
  IF FOUND AND old_addr IS DISTINCT FROM addr THEN
    UPDATE "Organizations" SET "Address" = addr, "UpdatedAt" = now() WHERE "Id" = org;
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Organization', org, 'AddressUpdated', jsonb_build_object('Address', old_addr),
            jsonb_build_object('Address', addr, 'source', 'scripts/seed.sql'), now(), NULL, now(), now());
    n := n + 1;
  END IF;

  FOR b IN SELECT "Id", "Address" FROM "Buildings" WHERE "OrganizationId" = org AND "Address" IS DISTINCT FROM addr
           ORDER BY "SortOrder", "Id" LOOP
    UPDATE "Buildings" SET "Address" = addr, "UpdatedAt" = now() WHERE "Id" = b."Id";
    INSERT INTO "AuditLog" ("Id", "UserId", "OrganizationId", "ImpersonatedById", "Entity", "EntityId", "Action", "Before", "After",
                            "At", "Ip", "CreatedAt", "UpdatedAt")
    VALUES (gen_random_uuid(), NULL, org, NULL, 'Building', b."Id", 'AddressUpdated', jsonb_build_object('Address', b."Address"),
            jsonb_build_object('Address', addr, 'source', 'scripts/seed.sql'), now(), NULL, now(), now());
    n := n + 1;
  END LOOP;

  RAISE NOTICE 'Адрес ЖК «%»: изменено записей — %', addr, n;
END $$;
