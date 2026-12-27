#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
docker compose cp theme/imazh site:/var/www/html/wp-content/themes/
docker compose cp plugins/imazh-core site:/var/www/html/wp-content/plugins/
docker compose exec -T site chown -R www-data:www-data wp-content/themes/imazh wp-content/plugins/imazh-core
