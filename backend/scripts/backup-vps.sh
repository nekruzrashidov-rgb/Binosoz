#!/usr/bin/env bash
# Ежедневный бэкап базы на VPS: pg_dump → шифрование age → Cloudflare R2 (бакет файлов, префикс backups/).
# Cron пользователя deploy (03:30 по Душанбе, часовой пояс сервера — Asia/Dushanbe):
#   30 3 * * * cd /opt/sitora && ./backend/scripts/backup-vps.sh >> backups/backup.log 2>&1
#
# - Локально: backups/sitora-db-ДАТА.dump (custom-формат, уже сжат), хранятся 3 последних, chmod 600 —
#   для быстрого восстановления на этом же сервере (./backend/scripts/restore.sh backups/…dump).
# - В R2: тот же дамп, зашифрованный открытым ключом age (BACKUP_AGE_RECIPIENT, закрытый ключ только у владельца),
#   хранятся 14 дней. Без ключа age в R2 ничего не отправляется (в бакете нет открытых дампов).
# - Ключи R2 — те же STORAGE_S3_* из .env; значения не печатаются и не попадают в аргументы команд.
# Переменные (необязательно): COMPOSE_FILE, BACKUP_DIR, KEEP_LOCAL (3), KEEP_DAYS (14), R2_PREFIX (backups),
# BACKUP_AGE_RECIPIENT (иначе из .env). Восстановление из R2 — docs/DEPLOY.md, «Бэкапы на VPS».
set -euo pipefail

COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
BACKUP_DIR="${BACKUP_DIR:-backups}"
KEEP_LOCAL="${KEEP_LOCAL:-3}"
KEEP_DAYS="${KEEP_DAYS:-14}"
R2_PREFIX="${R2_PREFIX:-backups}"
RCLONE_IMAGE="${RCLONE_IMAGE:-rclone/rclone:1.68.2}"
compose() { docker compose -f "$COMPOSE_FILE" "$@"; }

# Значение из .env без source (в секретах бывают символы, которые shell понял бы по-своему).
envval() { grep -E "^$1=" .env | tail -1 | cut -d= -f2- || true; }

log() { echo "$(date '+%F %T') $*"; }

if [ ! -f "$COMPOSE_FILE" ] || [ ! -f .env ]; then
    echo "Запускайте из корня репозитория на сервере (рядом $COMPOSE_FILE и .env)" >&2
    exit 1
fi

BACKUP_AGE_RECIPIENT="${BACKUP_AGE_RECIPIENT:-$(envval BACKUP_AGE_RECIPIENT)}"
case "$BACKUP_AGE_RECIPIENT" in
    age1*) ;;
    *) echo "Ошибка: задайте BACKUP_AGE_RECIPIENT (открытый ключ age1…) в .env" >&2; exit 1 ;;
esac
command -v age >/dev/null || { echo "Ошибка: не установлен age (apt install age)" >&2; exit 1; }

umask 077
mkdir -p "$BACKUP_DIR"
chmod 700 "$BACKUP_DIR"
name="sitora-db-$(date +%Y%m%d-%H%M%S)"
dump="$BACKUP_DIR/$name.dump"
enc="$BACKUP_DIR/$name.dump.age"
trap 'rm -f "$dump.tmp" "$enc"' EXIT

log "Дамп базы…"
compose exec -T db pg_dump -U sitora -d sitora --format=custom --no-owner --no-acl > "$dump.tmp"
size=$(stat -c %s "$dump.tmp")
if [ "$size" -lt 4096 ]; then
    echo "Ошибка: дамп подозрительно мал ($size байт)" >&2
    exit 1
fi
# Проверка, что архив читается целиком (оглавление).
compose exec -T db pg_restore --list < "$dump.tmp" > /dev/null
mv "$dump.tmp" "$dump"
log "Локально: $dump ($(du -h "$dump" | cut -f1))"

age --encrypt --recipient "$BACKUP_AGE_RECIPIENT" --output "$enc" "$dump"

# rclone настраивается переменными окружения; в docker они передаются по имени (-e NAME), значения не в аргументах.
export RCLONE_CONFIG_R2_TYPE=s3
export RCLONE_CONFIG_R2_PROVIDER=Cloudflare
RCLONE_CONFIG_R2_ENDPOINT="$(envval STORAGE_S3_ENDPOINT)"; export RCLONE_CONFIG_R2_ENDPOINT
RCLONE_CONFIG_R2_ACCESS_KEY_ID="$(envval STORAGE_S3_ACCESS_KEY)"; export RCLONE_CONFIG_R2_ACCESS_KEY_ID
RCLONE_CONFIG_R2_SECRET_ACCESS_KEY="$(envval STORAGE_S3_SECRET_KEY)"; export RCLONE_CONFIG_R2_SECRET_ACCESS_KEY
export RCLONE_CONFIG_R2_REGION=auto
export RCLONE_CONFIG_R2_NO_CHECK_BUCKET=true
export RCLONE_CONFIG=/dev/null RCLONE_LOG_LEVEL=ERROR
bucket="$(envval STORAGE_S3_BUCKET)"
if [ -z "$bucket" ] || [ -z "$RCLONE_CONFIG_R2_ENDPOINT" ] || [ -z "$RCLONE_CONFIG_R2_ACCESS_KEY_ID" ]; then
    echo "Ошибка: в .env нет STORAGE_S3_BUCKET / STORAGE_S3_ENDPOINT / STORAGE_S3_ACCESS_KEY" >&2
    exit 1
fi
rclone() {
    docker run --rm -e RCLONE_CONFIG_R2_TYPE -e RCLONE_CONFIG_R2_PROVIDER -e RCLONE_CONFIG_R2_ENDPOINT \
        -e RCLONE_CONFIG_R2_ACCESS_KEY_ID -e RCLONE_CONFIG_R2_SECRET_ACCESS_KEY -e RCLONE_CONFIG_R2_REGION \
        -e RCLONE_CONFIG_R2_NO_CHECK_BUCKET -e RCLONE_CONFIG -e RCLONE_LOG_LEVEL -v "$PWD/$BACKUP_DIR:/backups" "$RCLONE_IMAGE" "$@"
}

log "Загрузка в R2: $R2_PREFIX/$name.dump.age…"
rclone copyto "/backups/$name.dump.age" "r2:$bucket/$R2_PREFIX/$name.dump.age" --s3-no-check-bucket
# Проверка: объект есть и размер совпадает.
remote_size=$(rclone size --json "r2:$bucket/$R2_PREFIX/$name.dump.age" | grep -oE '"bytes":[0-9]+' | cut -d: -f2)
local_size=$(stat -c %s "$enc")
if [ "$remote_size" != "$local_size" ]; then
    echo "Ошибка: размер в R2 ($remote_size) не совпадает с локальным ($local_size)" >&2
    exit 1
fi

# Старше KEEP_DAYS — удалить, только свои файлы sitora-db-* в префиксе бэкапов.
rclone delete "r2:$bucket/$R2_PREFIX" --min-age "${KEEP_DAYS}d" --include "sitora-db-*.dump.age"

# Локально — KEEP_LOCAL последних дампов.
ls -1t "$BACKUP_DIR"/sitora-db-*.dump 2>/dev/null | tail -n +"$((KEEP_LOCAL + 1))" | xargs -r rm -f

log "Готово: $name ($local_size байт в R2, локально $(ls -1 "$BACKUP_DIR"/sitora-db-*.dump | wc -l) дамп(ов))"
