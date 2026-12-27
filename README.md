# انستیتو مغز ایماژ

[Deployment, Persian dashboard, news publishing and EmDash MCP guide](docs/OPERATIONS.md)

Next.js, React, TypeScript, Vazirmatn, SQLite and Sharp. A single server runs the public site and a Persian RTL editor at `/admin/`. The site requires the separate Imazh content bundle on first installation. Git and the Docker image contain the application, branding and UI copy. Editorial records, biographies, news, original site media, drafts and user uploads live on the server.

## Single-server Docker installation

For the prebuilt distribution, unpack imazh-server.tar.gz into a stable directory, place imazh-image.tar.gz and imazh-content.tar.gz alongside compose.yaml and run sh install.sh. The installer creates private credentials in .env on first use. SITE_ORIGIN defaults to https://ibmhi.ir. Put a TLS reverse proxy in front of the local port. The following steps are the manual alternative.

Use Docker Compose v2 or newer with a persistent local disk. Keep the Compose project name stable so upgrades use the same volume. Run these commands next to compose.yaml. Keep the separately delivered imazh-content.tar.gz outside the checkout. The prebuilt imazh-image.tar.gz runs on Linux AMD64. For another architecture build from the repository.

Create a private .env once on the server. Keep the credentials in a password manager. Set SITE_ORIGIN to the exact HTTPS origin without a trailing slash. Replace the example domain for staging. The production canonical domain remains ibmhi.ir.

```sh
umask 077
( set -C
  printf 'SITE_ORIGIN=https://ibmhi.ir\nADMIN_PASSWORD=%s\nINGEST_TOKEN=%s\n' \
    "$(openssl rand -hex 32)" "$(openssl rand -hex 32)" > .env
)
# Load the supplied application image
docker load -i /srv/packages/imazh-image.tar.gz
# Or build from the source checkout
# docker compose build site

# First installation only. Use the trusted content package, never untrusted uploads here.
docker compose run --rm -T site sh -ec \
  'mkdir /tmp/import && tar xzf - -C /tmp/import && node scripts/content-import.mjs /tmp/import' \
  < /srv/packages/imazh-content.tar.gz
docker compose up -d --no-build
```

The import adds missing catalog records and verifies media. Repeating it keeps all live edits, drafts, users, requests and uploads. A conflicting file or route stops the import. The bundle has 172 route records, 17 team members and 180 media files. Original routes include the blog listing, 26 articles and taxonomy archives. Use the original bundle for a new installation. For an existing site move the complete persistent volume instead.

The application binds to 127.0.0.1 on port 3000 by default. Put a TLS reverse proxy in front, forward the original Host and protocol, and enforce an 11 MB request limit. Set PORT in .env if the local port is occupied. For local HTTP only use SECURE_COOKIES=0 and set SITE_ORIGIN to the actual local origin. Set TRUST_PROXY=1 only behind a proxy that overwrites X-Real-IP. Without it, clients share rate limits. The admin password is independent of visitor accounts. The admin session lasts eight hours. Rotate secrets by replacing .env values and recreating the container. For immediate revocation also clear the sessions table.

## Updates and backups

For a new application release, load the new image or rebuild and run `docker compose up -d --no-build --force-recreate`. Never remove the content volume. Do not reimport the seed on upgrades.

The volume at /var/lib/imazh contains site.sqlite, its WAL, media and uploads. Keep private encrypted backups off-host. This example takes the server offline for a consistent snapshot. Test a restore on an isolated project before relying on it.

```sh
umask 077
docker compose stop site
docker compose run --rm -T site tar -czf - -C /var/lib/imazh . > /srv/backups/imazh-$(date +%Y%m%d-%H%M%S).tar.gz
docker compose start site

# Restore only into a fresh, empty volume
# docker compose run --rm -T site tar -xzf - -C /var/lib/imazh < /srv/backups/backup.tar.gz
# docker compose up -d --no-build
```

## انتشار و مدیریت

۱. در بخش نوشته‌ها «نوشته تازه» را انتخاب کنید و عنوان، دسته‌بندی و متن را بنویسید.

۲. تصویر را روی کادر رها کنید یا از دستگاه و کتابخانه انتخاب کنید. نخستین تصویر، تصویر اصلی است. توضیح کوتاهی برای آن بنویسید. فقط تصاویر قابل انتشار را بارگذاری کنید. هر کسی با نشانی مستقیم تصویر می‌تواند آن را ببیند.

۳. پیش‌نمایش را ببینید. با ذخیره پیش‌نویس، نسخه عمومی قبلی تغییر نمی‌کند. برای نمایش در سایت «انتشار» را بزنید. «لغو انتشار» نوشته را از سایت برمی‌دارد و متن را نگه می‌دارد.

۴. پیش‌نویس‌های ارسال‌شده با هوش مصنوعی در بخش نوشته‌ها قرار می‌گیرند. پیش از انتشار، متن و تصاویر را بررسی کنید.

۵. در بخش درخواست‌ها وضعیت پیگیری مشاوره یا سفارش را تغییر دهید. در بخش دیدگاه‌ها، نظرهای بازدیدکنندگان را قبل از نمایش بررسی کنید.

## AI and bulk imports

Use the sender script with Node 24 or send HTTPS POST requests to `/api/ingest/` with `Authorization: Bearer <INGEST_TOKEN>`. Give this token to trusted server-side automation only. Do not paste it into prompts or use the staff password. Leaving INGEST_TOKEN unset disables the endpoint. Tokens must have at least 32 characters.

Set SITE_ORIGIN and INGEST_TOKEN in the sender's environment. The sender needs no project dependencies.

```sh
node scripts/submit.mjs /path/to/photo.jpg
node scripts/submit.mjs /path/to/articles.json
```

1. Optional image upload uses multipart field `file`, up to 10 MiB per request. Accepted images are converted to WebP. Use the returned path in the images array. Uploaded images are public by URL immediately, even for drafts. Never upload patient information.
2. Submit one JSON object or an array of 1–50 objects. A minimal example follows.

```json
[
  {
    "title": "عنوان خبر",
    "slug": "example-news",
    "category": "news",
    "body": "بند نخست\nبند دوم",
    "images": [],
    "alt": ""
  }
]
```

Only title and plain text body are required. Categories are news, event and course (free courses). Slugs are optional and must be unique. A 201 response lists created drafts. Duplicate slugs cause a 409 with no database writes for that batch. Existing images remain in the library. There is no publishing, editing, deletion or private data access through this token. Staff review in /admin/. Publication updates the public pages, search and sitemap without a build.

## Local development and tests

Run npm ci with Node 24. Extract the content archive outside the checkout. Set CONTENT_DIR in .env.local to the absolute path of the directory containing content.json and media/. Also set a random ADMIN_PASSWORD in that private file. Run npm run content:import and npm run dev. By default runtime data stays in ignored .storage. Set STORAGE_DIR for a different disk.

Run npm run build followed by npm test. The test suite uses CONTENT_DIR and creates a temporary SQLite database, imports the bundle twice, checks all public routes, and exercises image uploads, draft isolation, moderation workflows, mobile layouts and checkout. Install Chromium with npx playwright install chromium if needed.

## Scope

Checkout registers an order for staff follow-up. Consultation requests enter a queue. No payment gateway, automated email, legacy private accounts or password recovery is connected. Staff use one shared editor credential. Structural navigation, service descriptions, store pricing and team roster layout remain code-managed. Content slots are stable template identifiers. EmDash plugins are not supported by this custom CMS.

The original CV and two institutional catalogue links depend on dl.ibmhi.ir, which had an invalid certificate during migration. The study links to Synapse. Three hosted videos and two product brochures are local. Aparat embeds require network access.
