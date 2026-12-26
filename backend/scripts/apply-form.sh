#!/usr/bin/env bash
# Форма дома Rich Tower на работающем сервере: выполняет ТОЛЬКО блок «Rich Tower form» из backend/scripts/seed.sql
# (контуры, уступы, место, крылья, подъезды и лифты блоков A/B/C, подъезд квартиры, генплан участка). Остальной seed.sql — демо-данные, брони, доступы — не запускается.
# Форма берётся из seed.sql той версии кода, что лежит на сервере, поэтому всегда подходит к запущенному сайту.
#
# Из корня репозитория на сервере (/opt/sitora):
#   ./backend/scripts/apply-form.sh                      проверка: блок выполняется и откатывается, база не меняется
#   ./backend/scripts/apply-form.sh --apply              бэкап (backup.sh), файл отката, затем изменение
#   ./backend/scripts/apply-form.sh --rollback ФАЙЛ.sql  вернуть прежнюю форму (файл печатает --apply)
#
# Блок сам сверяет площади квартир (±3 %) и при расхождении ничего не меняет; пишет AuditLog; повторный запуск безвреден.
# Квартиры, цены, статусы, брони, сделки и платежи не трогаются. Сайт покажет новую форму через 15–30 с (кэш каталога).
# Переменные: COMPOSE_FILE (docker-compose.prod.yml), BACKUP_DIR (./backups), SEED_SQL (backend/scripts/seed.sql).
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
BACKUP_DIR="${BACKUP_DIR:-./backups}"
SEED_SQL="${SEED_SQL:-backend/scripts/seed.sql}"
export COMPOSE_FILE BACKUP_DIR
ORG="01a20000-0000-7000-8000-000000000001"

die() { echo "Ошибка: $*" >&2; exit 1; }
sql() { docker compose -f "$COMPOSE_FILE" exec -T db psql -X -q -v ON_ERROR_STOP=1 -U sitora -d sitora "$@"; }

mode="${1:-}"
case "$mode" in
    ""|--apply) [ $# -le 1 ] || die "лишние аргументы" ;;
    --rollback) [ $# -eq 2 ] && [ -s "$2" ] || die "укажите файл отката: --rollback backups/form-undo-….sql" ;;
    *) die "неизвестный аргумент $mode (без аргументов — проверка, --apply, --rollback ФАЙЛ)" ;;
esac
[ -f "$COMPOSE_FILE" ] || die "запускайте из корня репозитория на сервере (рядом $COMPOSE_FILE)"

# Блок между метками; ровно один и целый, иначе не запускаем ничего.
block() {
    tr -d '\r' < "$SEED_SQL" | awk '
        /^-- BEGIN generated: Rich Tower form /{ begins++; inside = 1 }
        inside { print }
        /^-- END generated: Rich Tower form$/{ if (inside) ends++; inside = 0 }
        END { if (begins != 1 || ends != 1) exit 1 }'
}

state() {
    sql <<SQL
SELECT "BlockCode" AS "Блок", jsonb_array_length("Footprint") AS "Точек контура",
       "SitePosition"->>'x' AS x, "SitePosition"->>'y' AS y, "SitePosition"->>'rotationDeg' AS "Поворот"
FROM "Buildings" WHERE "OrganizationId" = '$ORG' AND "BlockCode" IN ('A','B','C') ORDER BY 1;
SQL
}

# SQL, который вернёт нынешние значения всего, что меняет блок формы (и в версиях с крыльями и подъездами).
undo_sql() {
    echo 'BEGIN;'
    sql -At <<SQL
SELECT format('UPDATE "Buildings" SET %s, "UpdatedAt" = now() WHERE "Id" = %L;',
              string_agg(format('%I = %L::%s', c.column_name, to_jsonb(b) ->> c.column_name, c.udt_name), ', ' ORDER BY c.column_name), b."Id")
FROM "Buildings" b JOIN information_schema.columns c ON c.table_schema = 'public' AND c.table_name = 'Buildings'
     AND c.column_name IN ('Footprint', 'Setbacks', 'SitePosition', 'Wings', 'EntrancesCount', 'LiftsPerEntrance', 'ElevatorsCount')
WHERE b."OrganizationId" = '$ORG' AND b."BlockCode" IN ('A', 'B', 'C') GROUP BY b."Id";
SELECT format('UPDATE "Apartments" SET "Entrance" = %L::%s WHERE "Id" IN (%s);', to_jsonb(a) ->> 'Entrance', c.udt_name,
              string_agg(quote_literal(a."Id"), ','))
FROM "Apartments" a JOIN "Buildings" b ON b."Id" = a."BuildingId"
     JOIN information_schema.columns c ON c.table_schema = 'public' AND c.table_name = 'Apartments' AND c.column_name = 'Entrance'
WHERE b."OrganizationId" = '$ORG' AND b."BlockCode" IN ('A', 'B', 'C') GROUP BY to_jsonb(a) ->> 'Entrance', c.udt_name;
SELECT format('UPDATE "Organizations" SET "SitePlan" = %L::jsonb WHERE "Id" = %L;', "SitePlan", "Id") FROM "Organizations" WHERE "Id" = '$ORG';
SELECT format('INSERT INTO "AuditLog" ("Id", "OrganizationId", "Entity", "EntityId", "Action", "After", "At", "CreatedAt", "UpdatedAt")
VALUES (gen_random_uuid(), %L, ''Organization'', %L, ''BuildingFormRolledBack'', ''{"source": "scripts/apply-form.sh"}'', now(), now(), now());', '$ORG', '$ORG');
SQL
    echo 'COMMIT;'
}

if [ "$mode" = "--rollback" ]; then
    sql < "$2"
    echo "Прежняя форма возвращена:"
    state
    exit 0
fi

form="$(block)" || die "в $SEED_SQL нет целого блока «Rich Tower form»"
blocks="$(sql -At -c "SELECT count(DISTINCT \"BlockCode\") FROM \"Buildings\" WHERE \"OrganizationId\" = '$ORG' AND \"BlockCode\" IN ('A','B','C')")"
[ "$blocks" = "3" ] || die "в базе не найдены блоки A, B и C (найдено: $blocks)"

echo "Сейчас:"
state
echo "Проверка (изменения откатываются):"
printf 'BEGIN;\n%s\nROLLBACK;\n' "$form" | sql

if [ "$mode" != "--apply" ]; then
    echo "Проверка прошла, база не изменена. Применить: $0 --apply"
    exit 0
fi

./backend/scripts/backup.sh
umask 077
undo="$BACKUP_DIR/form-undo-$(date +%Y%m%d-%H%M%S).sql"
undo_sql > "$undo.tmp"
[ "$(grep -c '^UPDATE "Buildings"' "$undo.tmp")" = "3" ] || die "файл отката неполный, форма не менялась"
mv "$undo.tmp" "$undo"

printf 'BEGIN;\n%s\nCOMMIT;\n' "$form" | sql
echo "Готово. Стало:"
state
echo "Вернуть прежнюю форму: $0 --rollback $undo"
