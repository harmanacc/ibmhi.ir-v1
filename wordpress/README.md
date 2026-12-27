# ایماژ | WordPress

The portable release contains a Persian WordPress site and a separate MariaDB seed. It runs independently of Next.js. Git contains the theme, plugin and tools. Keep the release, backups and credentials outside Git and outside the web root.

## Single server

Use a new empty directory on a Linux host with Docker Compose v2, Bash, OpenSSL, gzip and sha256sum. Allow access to Docker Hub for the Apache/PHP and MariaDB images. Do not install over an existing store.

```bash
mkdir imazh-site && cd imazh-site
tar xzf ../imazh-install.tar.gz
PORT=8186 SITE_URL=https://your-domain.example ADMIN_EMAIL=you@your-domain.example ./install.sh
```

Replace the example URL and email with real values. Use the final HTTPS origin without a path or trailing slash. For a local test use just `./install.sh` and open http://localhost:8186. The installer checks the archives, creates a unique Compose project and persistent volumes, imports the database, rewrites serialized URLs and sets a fresh password. Login at `/wp-admin/` as `imazh_editor` using WP_ADMIN_PASSWORD from the private .env file. Change the password in your profile and store it in a password manager. The file does not track later changes. Replace the placeholder email in Settings and your profile if omitted.

Expose only your TLS proxy. For Caddy on the same host, point DNS at the server, open 80 and 443 and use this Caddyfile with your real host.

```
your-domain.example {
    reverse_proxy 127.0.0.1:8186
}
```

Keep the proxy access restricted during staging. The site discourages indexing initially. This setting does not prevent public access. Run `docker compose ps` and `docker compose logs --tail 50 site` for diagnostics. Start an existing installation with `docker compose up -d`. Preserve .env and the volumes. Never use down -v on a store. After container replacement restore the CLI with `docker compose exec -T site sh -c 'cat >/tmp/wp-cli.phar && chmod 644 /tmp/wp-cli.phar' <wp-cli.phar`.

## Shared hosting or cPanel

1. Create a fresh MariaDB database and a dedicated user with access to that database. Use PHP 8.3 with mysqli, mbstring, GD or Imagick, curl, intl and HTTPS. Back up the existing site separately.
2. Extract **only** imazh-wordpress.tar.gz into the empty document root, including .htaccess. Keep imazh-database.sql.gz private and import it in phpMyAdmin or the MariaDB CLI. Create wp-config.php using your host credentials, unique salts and prefix wp_. The Docker config template is unused on shared hosting.
3. Before opening public access, run these commands in that root with the host's WP-CLI. Replace the URL and email. The seed login is deliberately locked. A host administrator with WP-CLI can set the first password.

```bash
wp search-replace http://localhost:8186 https://your-domain.example --precise --all-tables-with-prefix --skip-columns=guid --skip-plugins --skip-themes
wp user update 1 --user_email=you@your-domain.example --prompt=user_pass
wp option update admin_email you@your-domain.example
wp rewrite flush
wp cache flush
```

Use a serialization-aware migration tool if your hosting provider runs these steps for you. Never replace strings directly in the SQL. Enable pretty permalinks on the server. Check that uploads are writable.

## راهنمای مدیریت

- برای انتشار خبر، از پیشخوان ← نوشته تازه استفاده کنید. عنوان، متن و تصویر شاخص را وارد کنید. دسته «اخبار ایماژ» را انتخاب کنید. توضیح جست‌وجو را در Yoast بنویسید و قبل از انتشار، پیش‌نمایش موبایل را ببینید.
- برای بارگذاری عکس، از رسانه ← افزودن پرونده استفاده کنید. متن جایگزین را بنویسید. برای تغییر عکس یا سمت همکاران به برگه‌ها ← تیم ایماژ بروید. رزومه‌ها برگه‌های جداگانه هستند.
- برای تغییر محتوا به برگه‌ها و برای تغییر منو به نمایش ← فهرست‌ها بروید. کدهای کوتاه فرم، فروشگاه و تیم را حفظ کنید. طراحی صفحه اول در قالب است. خبرها، محصولات و رسانه‌ها از پایگاه داده و پوشه بارگذاری‌ها خوانده می‌شوند.
- در درخواست‌های مشاوره، شماره پیگیری، تلفن و وضعیت درخواست را بررسی کنید. پس از تماس، وضعیت را تغییر دهید و به‌روزرسانی را بزنید. این بخش مخصوص مدیر است. اطلاعات پزشکی را در آن نگهداری نکنید.
- برای مدیریت قیمت، تصویر و موجودی به محصولات بروید. مبلغ به تومان است. برای پیگیری خرید و ارسال، ووکامرس ← سفارش‌ها را باز کنید. پیش از ارسال، پرداخت را با گزارش درگاه تطبیق دهید.
- برای نویسندگان حساب جداگانه با حداقل دسترسی بسازید. از رمز مدیر برای ابزارهای هوش مصنوعی استفاده نکنید.

## Checkout and launch

* WooCommerce has one public book at 520,000 tomans. Confirm inventory, price, store address, taxes, privacy, terms, returns and shipping charges. Add an Iran zone and an actual method under WooCommerce → Settings → Shipping. No free shipping or offline payment is enabled.
* In WooCommerce → Settings → Payments open Zarinpal (زرین‌پال). The plugin is active, payment disabled and sandbox selected. Configure the merchant details in the dashboard only. Test with the provider's sandbox on a reachable staging domain. Verify a success, cancellation and return callback, the currency conversion and order status. Enable live mode only after the merchant account, domain and real credentials are verified. The original gateway settings were unavailable.
* Configure transactional mail and test reset and order emails. Review WordPress and plugin updates on staging, contact information, external media, linked PDFs, old course dates, canonical URLs and the Yoast sitemap at /sitemap_index.xml. At launch remove the search visibility restriction in Settings → Reading. Reconnect analytics if needed.
* This is a public-content migration. No historical customers, orders, private uploads, merchant secrets, paid page builders or license keys are included. If the existing store has orders, arrange a separate private migration and reconcile new orders before switching DNS. The theme replaces the original page builder. Some old external downloads and a missing source image could not be recovered.

## Publishing from automation

For an MCP client use a trusted WordPress REST connector configured with the HTTPS origin and a dedicated Author's application password stored in the connector's secret store. No MCP server or credentials are bundled. Limit it to media and draft posts. Ask it to find the news category through GET /wp-json/wp/v2/categories, upload an image with POST /wp-json/wp/v2/media, set alt_text, then POST /wp-json/wp/v2/posts with title, content, categories (IDs), featured_media (ID) and status set to draft. Review in نوشته‌ها ← پیش‌نویس‌ها. Revoke the application password from the profile when finished.

## Operations

For a private backup pause writes, run the following in the installation directory, then resume writes. Keep the two files and .env encrypted off-server. Backups can contain private information. Test recovery on isolated volumes before updates.

```bash
set -eo pipefail
umask 077
backup=$(mktemp -d ./backup.XXXXXXXX)
docker compose exec -T db sh -ec 'mariadb-dump --single-transaction --quick --no-tablespaces -u"$MARIADB_USER" -p"$MARIADB_PASSWORD" "$MARIADB_DATABASE"' | gzip > "$backup/db.sql.gz"
docker compose exec -T site tar czf - -C /var/www/html . > "$backup/site.tar.gz"
```

The portable seed is a point-in-time copy. Never reimport it to update a running store. After backing up, use tools/sync.sh from the source project with the correct local Compose .env to update the custom theme and plugin only. The original seed.php and menu.php are one-time archive migration utilities. They are unnecessary for restore. tools/export.sh is for the pristine local public seed only and does not anonymize a live database. Run the smoke test from the source repository with Node, Playwright Chromium and sharp installed using `node wordpress/tools/check.mjs`.

## میز کار و دوره‌ها

- در صفحه اصلی مدیریت، روی تعداد درخواست‌های باز، سفارش‌های در حال انجام، پیش‌نویس‌ها یا دیدگاه‌ها بزنید. پیوند «پیشخوان اصلی وردپرس» در پایین صفحه، ابزارک‌های پیش‌فرض را باز می‌کند. پیام‌های افزونه‌ها در بخش پیام‌های سیستم باقی می‌مانند.
- از «ساخت دوره یا برگه» عنوان و محتوای کارگاه را وارد کنید. در «مشخصات دوره» وضعیت، زمان، محل و مدرس را بنویسید. با انتشار برگه، کارگاه در فهرست دوره‌ها قرار می‌گیرد. بعد از برگزاری وضعیت را به «برگزار شده» تغییر دهید. فرم درخواست نام همان دوره را همراه پیام نشان می‌دهد.
- برای انتشار گزارش تصویری، نوشته تازه بسازید، دسته «رویدادها» و تصویر شاخص را انتخاب کنید. در گالری، پیوند عکس‌ها را روی پرونده رسانه بگذارید تا با انتخاب عکس، نمایش بزرگ و حرکت بین تصاویر فعال شود.

When updating the initial installation from Git, run `tools/sync.sh` then `tools/wp eval-file - <tools/course-data.php` in the wordpress directory once. This adds missing details for the three imported courses. The portable database already includes them. An existing installation running from the packaged folder needs the updated theme and plugin first.
