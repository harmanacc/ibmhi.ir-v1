#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
if [[ -e .env || -n ${COMPOSE_PROJECT_NAME:-} ]]; then
  echo "Use a new directory with no .env or exported COMPOSE_PROJECT_NAME." >&2
  exit 1
fi
for f in imazh-wordpress.tar.gz imazh-database.sql.gz wp-cli.phar tools/php.ini; do
  test -s "$f" || { echo "Missing $f from release" >&2; exit 1; }
done
if [[ -f SHA256SUMS ]]; then sha256sum --check SHA256SUMS; fi
PORT=${PORT:-8186}
SITE_URL=${SITE_URL:-http://localhost:$PORT}
[[ "$PORT" =~ ^[0-9]{1,5}$ && "$SITE_URL" =~ ^https?://[a-zA-Z0-9.-]+(:[0-9]+)?$ ]] || { echo "Use a domain without a path or trailing slash and a numeric port."; exit 1; }
unset DB_PASSWORD DB_ROOT_PASSWORD WP_ADMIN_PASSWORD
docker compose version >/dev/null
cat >.env <<VARS
COMPOSE_PROJECT_NAME=imazh$(openssl rand -hex 8)
PORT=$PORT
DB_PASSWORD=$(openssl rand -hex 24)
DB_ROOT_PASSWORD=$(openssl rand -hex 32)
WP_ADMIN_PASSWORD=$(openssl rand -hex 24)
VARS
source .env
docker compose up -d --wait db
docker compose run --rm --no-deps -T --entrypoint sh site -ec '
  cd /var/www/html
  test ! -e wp-load.php && test ! -e wp-config.php || exit 1
  tar xzf -
  chown -R www-data:www-data .
' < imazh-wordpress.tar.gz
gzip -dc imazh-database.sql.gz | docker compose exec -T db sh -ec 'exec mariadb -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"'
docker compose up -d site
docker compose exec -T site sh -ec 'for i in $(seq 1 60); do test -s wp-config.php && exit 0; sleep 1; done; exit 1'
docker compose exec -T site sh -ec 'cat > /tmp/wp-cli.phar && chmod 644 /tmp/wp-cli.phar' < wp-cli.phar
if [[ "$SITE_URL" != http://localhost:8186 ]]; then
  tools/wp search-replace http://localhost:8186 "$SITE_URL" --all-tables-with-prefix --precise --skip-columns=guid --skip-plugins --skip-themes --report-changed-only
fi
printf '%s' "$WP_ADMIN_PASSWORD" | tools/wp eval 'wp_set_password(trim(stream_get_contents(STDIN)),1);'
if [[ -n ${ADMIN_EMAIL:-} ]]; then
  tools/wp user update 1 --user_email="$ADMIN_EMAIL"
  tools/wp option update admin_email "$ADMIN_EMAIL"
fi
tools/wp rewrite flush
tools/wp cache flush
echo "Open $SITE_URL/wp-admin/ as imazh_editor. Password is WP_ADMIN_PASSWORD in .env."
