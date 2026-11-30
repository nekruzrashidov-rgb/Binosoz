#!/usr/bin/env bash
# Перенос продакшен-базы с Render на VPS (docker-compose.prod.yml). БАЗА НА VPS БУДЕТ ЗАМЕНЕНА копией с Render.
# Запуск на сервере из корня репозитория (пользователь deploy или root):
#   cd /opt/sitora && ./backend/scripts/migrate-from-render.sh
# Скрипт спрашивает External Database URL из Render (Render → база → Connections) без эха; строка не попадает
# ни в историю shell, ни в список процессов, ни в лог. Шаги:
#   1. pg_dump -Fc --no-owner --no-acl клиентом postgres:18 в docker → backups/render-ДАТА.dump (chmod 600);
#   2. остановить webapi, поднять db, пересоздать базу sitora и восстановить дамп pg_restore;
#   3. docker compose run --rm migrate — миграции поверх (ожидается no-op: база Render уже на последней миграции).
# Повторный запуск (при переключении) делает всё заново со свежими данными. Render при этом только читается.
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
BACKUP_DIR="${BACKUP_DIR:-backups}"
PG_IMAGE="${PG_IMAGE:-postgres:18}"
compose() { docker compose -f "$COMPOSE_FILE" "$@"; }

if [ ! -f "$COMPOSE_FILE" ] || [ ! -f .env ]; then
    echo "Запускайте из корня репозитория на сервере (рядом $COMPOSE_FILE и .env)" >&2
    exit 1
fi

# Строка подключения — только в переменной этого процесса; в docker передаётся по имени (-e RENDER_DB_URL),
# поэтому значение не видно в `ps` и не пишется в историю.
read -r -s -p "External Database URL из Render (ввод не отображается): " RENDER_DB_URL
echo
if [[ ! "$RENDER_DB_URL" =~ ^postgres(ql)?:// ]]; then
    echo "Это не похоже на строку postgresql://… — отменено" >&2
    exit 1
fi
export RENDER_DB_URL
# Render принимает внешние подключения только по TLS.
export PGSSLMODE="${PGSSLMODE:-require}"

read -r -p "База sitora на ЭТОМ сервере будет заменена копией с Render. Продолжить? Введите «да»: " answer
if [ "$answer" != "да" ]; then
    echo "Отменено"
    exit 1
fi

mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
stamp="$(date +%Y%m%d-%H%M%S)"
dump="$BACKUP_DIR/render-$stamp.dump"

echo "1/4. Дамп базы Render ($PG_IMAGE, pg_dump -Fc)…"
umask 077
docker run --rm -e RENDER_DB_URL -e PGSSLMODE "$PG_IMAGE" \
    sh -c 'exec pg_dump --format=custom --no-owner --no-acl --dbname="$RENDER_DB_URL"' > "$dump"
unset RENDER_DB_URL
size="$(stat -c %s "$dump")"
if [ "$size" -lt 1024 ]; then
    echo "Дамп подозрительно маленький ($size байт): $dump — отменено" >&2
    exit 1
fi
echo "    $dump, $(du -h "$dump" | cut -f1)"

echo "2/4. Останавливаю API и поднимаю базу…"
compose stop webapi >/dev/null 2>&1 || true
compose up -d --wait db

echo "3/4. Пересоздаю базу sitora и восстанавливаю дамп…"
compose exec -T db psql -v ON_ERROR_STOP=1 -q -U sitora -d postgres <<'SQL'
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname = 'sitora' AND pid <> pg_backend_pid();
DROP DATABASE IF EXISTS sitora;
CREATE DATABASE sitora OWNER sitora;
SQL
log="$BACKUP_DIR/render-$stamp.restore.log"
set +e
compose exec -T db pg_restore -U sitora -d sitora --no-owner --no-acl < "$dump" 2> "$log"
rc=$?
set -e
errors="$(grep -c '^pg_restore: error' "$log" || true)"
if [ "$rc" -ne 0 ]; then
    echo "    pg_restore завершился с кодом $rc, ошибок: $errors (подробно — $log):"
    grep '^pg_restore: error' "$log" | head -20
    read -r -p "    Продолжить с миграциями? Введите «да»: " cont
    [ "$cont" = "да" ] || { echo "Остановлено: база восстановлена частично, API не запущен"; exit 1; }
else
    echo "    Восстановлено без ошибок"
fi

echo "4/4. Миграции поверх (ожидается без изменений)…"
compose run --rm migrate

echo
echo "Готово. Последняя миграция в базе:"
compose exec -T db psql -U sitora -d sitora -tAc \
    'SELECT "MigrationId" FROM "__EFMigrationsHistory" ORDER BY "MigrationId" DESC LIMIT 1'
echo "API не запущен. Запуск: docker compose -f $COMPOSE_FILE up -d"
