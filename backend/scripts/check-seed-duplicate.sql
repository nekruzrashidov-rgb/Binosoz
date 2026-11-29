-- Только чтение. Что висит на доме-дубле 58da2d98… (создан «Seed prod» 29.11): можно ли его удалить.
WITH h AS (SELECT "Id", "NameRu", "IsPublished", "CreatedAt" FROM "Buildings" WHERE "Id"::text LIKE '58da2d98%')
SELECT h."Id", h."NameRu", h."IsPublished", h."CreatedAt",
  (SELECT count(*) FROM "Floors" f WHERE f."BuildingId" = h."Id")                                            AS floors,
  (SELECT count(*) FROM "Apartments" a JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = h."Id") AS apartments,
  (SELECT count(*) FROM "Deals" d JOIN "Apartments" a ON a."Id" = d."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId"
     WHERE f."BuildingId" = h."Id")                                                                             AS deals,
  (SELECT count(*) FROM "Bookings" b JOIN "Apartments" a ON a."Id" = b."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId"
     WHERE f."BuildingId" = h."Id")                                                                             AS bookings,
  (SELECT count(*) FROM "Bookings" b JOIN "Apartments" a ON a."Id" = b."ApartmentId" JOIN "Floors" f ON f."Id" = a."FloorId"
     WHERE f."BuildingId" = h."Id" AND b."Status" = 'Active')                                                   AS active_bookings,
  (SELECT count(*) FROM "Payments" p JOIN "Deals" d ON d."Id" = p."DealId" JOIN "Apartments" a ON a."Id" = d."ApartmentId"
     JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = h."Id")                                     AS payments,
  (SELECT count(*) FROM "Documents" doc JOIN "Deals" d ON d."Id" = doc."DealId" JOIN "Apartments" a ON a."Id" = d."ApartmentId"
     JOIN "Floors" f ON f."Id" = a."FloorId" WHERE f."BuildingId" = h."Id")                                     AS documents,
  (SELECT count(*) FROM "Leads" l WHERE l."BuildingId" = h."Id")                                                AS leads,
  (SELECT count(*) FROM "Leads" l WHERE l."BuildingId" = h."Id" AND l."Comment" NOT LIKE 'Демо-данные%')      AS leads_not_demo
FROM h;
