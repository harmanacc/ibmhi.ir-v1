#!/usr/bin/env bash
# Only export the initial public seed, never a site accepting customer data.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
dest=${1:?Specify a private release directory}
mkdir -p "$dest"
tools/wp eval '
if (get_option("siteurl")!=="http://localhost:8186" || count_users()["total_users"]!==1 || wc_get_orders(["limit"=>1]) || get_posts(["post_type"=>"imazh_request","post_status"=>"any"]) || (get_option("woocommerce_WC_ZPal_settings")["enabled"]??"")!=="no") WP_CLI::error("Expected a clean local seed.");
'
docker compose exec -T db sh -ec 'exec mariadb-dump -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" --single-transaction --quick --skip-lock-tables --no-tablespaces --skip-dump-date --skip-extended-insert --ignore-table-data=imazh.wp_users --ignore-table-data=imazh.wp_woocommerce_sessions "$MARIADB_DATABASE"' |
  sed -e '1{/sandbox mode/d;}' -e "/^INSERT INTO .wp_usermeta. .*'session_tokens'/d" -e "/^INSERT INTO .wp_usermeta. .*'_application_passwords'/d" -e "/^INSERT INTO .wp_options. .*,'_\\(site_\\)\\?transient_/d" > "$dest/seed.sql"
cat >>"$dest/seed.sql" <<'SQL'
SET NAMES utf8mb4;
INSERT INTO wp_users (ID,user_login,user_pass,user_nicename,user_email,user_registered,display_name) VALUES (1,'imazh_editor','!','soltani','admin@example.invalid',UTC_TIMESTAMP(),'انستیتو مغز ایماژ');
SQL
gzip -c "$dest/seed.sql" > "$dest/imazh-database.sql.gz"
rm "$dest/seed.sql"
docker compose exec -T site tar -czf - --exclude=./wp-config.php --exclude=./wp-content/cache --exclude=./wp-content/uploads/wc-logs --exclude=./wp-content/debug.log -C /var/www/html . > "$dest/imazh-wordpress.tar.gz"
