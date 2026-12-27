#!/usr/bin/env bash
# Build from a clean public staging instance with the current theme already synced.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
dest=$(realpath "${1:?Pass the private release directory containing wp-cli.phar}")
test -s "$dest/wp-cli.phar"
stage=$(mktemp -d "$dest/.build-XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
mkdir -p "$stage/tools"
cp tools/{php.ini,wp} "$stage/tools/"
cp "$dest/wp-cli.phar" install.sh compose.yaml README.md "$stage/"
tools/export.sh "$stage"
python3 - "$stage" <<'PY'
from pathlib import Path
import sys, shutil, gzip
stage=Path(sys.argv[1])
data=gzip.open(stage/'imazh-database.sql.gz').read()
assert b'_imazh_course' in data
assert not any(line.split(b'=',1)[1] in data for line in Path('.env').read_bytes().splitlines() if b'PASSWORD=' in line)
for p in map(Path,['theme/imazh','plugins/imazh-core']):
    shutil.make_archive(str(stage/p.name),'zip',p.parent,p.name)
PY
(
 cd "$stage"
 sha256sum imazh-database.sql.gz imazh-wordpress.tar.gz wp-cli.phar > SHA256SUMS
 tar czf imazh-install.tar.gz README.md install.sh compose.yaml tools SHA256SUMS wp-cli.phar imazh-wordpress.tar.gz imazh-database.sql.gz
 tar tzf imazh-install.tar.gz
 sha256sum -c SHA256SUMS
)
mkdir -p "$dest/tools"
cp "$stage"/tools/* "$dest/tools/"
mv "$stage"/*.{gz,zip,md,yaml,sh} "$stage/SHA256SUMS" "$dest/"
