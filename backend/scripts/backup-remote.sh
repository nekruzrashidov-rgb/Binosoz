#!/usr/bin/env bash
# Бэкап продакшен-базы из GitHub Actions: pg_dump → сразу шифрование age открытым ключом.
# Источник: VPS (задан VPS_HOST — дамп из контейнера db по SSH пользователем deploy) или внешняя база Render (PROD_DATABASE_URL).
# Открытого дампа на диске нет; расшифровать может только владелец закрытого ключа (он хранится вне GitHub).
# Репозиторий публичный, артефакты Actions видят все — поэтому без шифрования бэкап не создаётся.
#
#   PROD_DATABASE_URL=postgresql://… BACKUP_AGE_RECIPIENT=age1… ./backend/scripts/backup-remote.sh pre-deploy
#
# VPS: VPS_HOST, VPS_USER, VPS_SSH_KEY (секреты, как у деплоя), VPS_PORT (22), DEPLOY_PATH (/opt/sitora),
# VPS_KNOWN_HOSTS (необязательно: строка known_hosts сервера; без неё ключ хоста берётся ssh-keyscan).
# Render: PROD_DATABASE_URL (секрет). Общее: BACKUP_AGE_RECIPIENT (открытый ключ age — переменная репозитория),
# OUT_DIR (по умолчанию backups). Аргумент — метка в имени файла (daily, pre-deploy…).
# Восстановление — docs/DEPLOY.md, «Бэкапы базы на Render».
set -euo pipefail

if [ -z "${VPS_HOST:-}" ]; then
    : "${PROD_DATABASE_URL:?Не задан ни VPS_HOST, ни PROD_DATABASE_URL}"
fi
: "${BACKUP_AGE_RECIPIENT:?Не задан BACKUP_AGE_RECIPIENT (открытый ключ age)}"
case "$BACKUP_AGE_RECIPIENT" in
    age1*) ;;
    *) echo "Ошибка: BACKUP_AGE_RECIPIENT должен быть открытым ключом age (age1…)" >&2; exit 1 ;;
esac

OUT_DIR="${OUT_DIR:-backups}"
LABEL="${1:-manual}"
mkdir -p "$OUT_DIR"
out="$OUT_DIR/sitora-db-$(date -u +%Y%m%d-%H%M%S)-$LABEL.dump.age"
trap 'rm -f "$out.tmp"' EXIT

if ! command -v age >/dev/null; then
    sudo apt-get update -qq
    sudo apt-get install -y -qq age >/dev/null
fi

if [ -n "${VPS_HOST:-}" ]; then
    : "${VPS_USER:?Не задан VPS_USER}"
    : "${VPS_SSH_KEY:?Не задан VPS_SSH_KEY}"
    ssh_dir="$(mktemp -d)"
    trap 'rm -f "$out.tmp"; rm -rf "$ssh_dir"' EXIT
    printf '%s\n' "$VPS_SSH_KEY" > "$ssh_dir/key"
    chmod 600 "$ssh_dir/key"
    if [ -n "${VPS_KNOWN_HOSTS:-}" ]; then
        printf '%s\n' "$VPS_KNOWN_HOSTS" > "$ssh_dir/known_hosts"
    else
        ssh-keyscan -p "${VPS_PORT:-22}" -t ed25519 "$VPS_HOST" > "$ssh_dir/known_hosts" 2>/dev/null
    fi
    # Порт базы наружу не открыт: pg_dump внутри контейнера db, поток идёт по SSH и сразу шифруется здесь.
    ssh -i "$ssh_dir/key" -p "${VPS_PORT:-22}" -o BatchMode=yes -o IdentitiesOnly=yes \
        -o UserKnownHostsFile="$ssh_dir/known_hosts" -o StrictHostKeyChecking=yes "$VPS_USER@$VPS_HOST" \
        "cd '${DEPLOY_PATH:-/opt/sitora}' && docker compose -f docker-compose.prod.yml exec -T db pg_dump -U sitora -d sitora --format=custom --no-owner --no-acl" \
        | age --encrypt --recipient "$BACKUP_AGE_RECIPIENT" --output "$out.tmp"
else
    # pg_dump той же версии, что и сервер (PostgreSQL 18): клиент раннера может быть старше и откажется делать дамп.
    # Строка подключения передаётся через окружение, а не аргументом команды. Render принимает внешние подключения по TLS.
    export DB_URL="$PROD_DATABASE_URL"
    docker run --rm -e DB_URL -e PGSSLMODE=require -e PGCONNECT_TIMEOUT=30 postgres:18 \
        sh -c 'exec pg_dump --format=custom --no-owner --no-privileges "$DB_URL"' \
        | age --encrypt --recipient "$BACKUP_AGE_RECIPIENT" --output "$out.tmp"
fi

# Зашифрованный пустой поток — пара сотен байт; настоящий дамп даже пустой схемы больше.
size=$(stat -c %s "$out.tmp")
if [ "$size" -lt 4096 ]; then
    echo "Ошибка: дамп подозрительно мал ($size байт)" >&2
    exit 1
fi
mv "$out.tmp" "$out"
echo "Бэкап: $out ($size байт, зашифрован age)"
if [ -n "${GITHUB_OUTPUT:-}" ]; then
    echo "file=$out" >> "$GITHUB_OUTPUT"
fi
