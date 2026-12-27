#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
umask 077
if [ ! -f .env ]; then
  origin=${SITE_ORIGIN:-https://ibmhi.ir}
  printf 'SITE_ORIGIN=%s\nADMIN_PASSWORD=%s\nINGEST_TOKEN=%s\n' "$origin" "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
  echo 'Created private credentials in .env'
fi
docker load -i imazh-image.tar.gz
docker compose run --rm -T site sh -ec 'mkdir /tmp/import && tar xzf - -C /tmp/import && node scripts/content-import.mjs /tmp/import' < imazh-content.tar.gz
docker compose up -d --no-build
