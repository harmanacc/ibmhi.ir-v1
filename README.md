# انستیتو مغز ایماژ

Persian RTL public site and staff workspace built with Next.js, React, TypeScript, local Vazirmatn, Node SQLite and Sharp. The public archive is versioned. Live edits and uploads are stored separately.

## Run locally

Use Node 24 and npm. Run npm ci, then create a private .env.local in the repository root if one does not exist. This command refuses to overwrite it.

```sh
node -e 'require("fs").writeFileSync(".env.local","ADMIN_PASSWORD="+require("crypto").randomBytes(24).toString("base64url")+"\n",{mode:384,flag:"wx"})'
npm run dev
```

Open http://localhost:3000/ and http://localhost:3000/admin/. Sign in with ADMIN_PASSWORD. There is no shipped credential. The management UI uses a single staff password, independent of visitor registration.

## انتشار خبر

۱. در بخش نوشته‌ها «نوشته تازه» را انتخاب کنید و عنوان، دسته‌بندی و متن را بنویسید.

۲. تصویر را روی کادر رها کنید یا از دستگاه و کتابخانه انتخاب کنید. نخستین تصویر، تصویر اصلی است. توضیح کوتاهی برای آن بنویسید.

۳. پیش‌نمایش را ببینید. با ذخیره پیش‌نویس، نسخه عمومی قبلی تغییر نمی‌کند. برای نمایش در سایت «انتشار» را بزنید. «لغو انتشار» نوشته را از سایت برمی‌دارد و متن را نگه می‌دارد.

۴. در بخش درخواست‌ها وضعیت پیگیری مشاوره یا سفارش را تغییر دهید. در بخش دیدگاه‌ها، نظرهای بازدیدکنندگان را قبل از نمایش بررسی کنید.

## Production

Run npm run build then npm start. Set SITE_ORIGIN to the exact public origin without a trailing slash, SECURE_COOKIES=1 on HTTPS, a private random ADMIN_PASSWORD and an absolute writable STORAGE_DIR on a persistent disk outside the checkout. The canonical domain is https://ibmhi.ir. Set TRUST_PROXY=1 only behind a trusted proxy that overwrites X-Real-IP. Otherwise rate limits are shared. Enforce an 11 MB request cap at the proxy. Restarting with a new admin password does not invalidate existing eight-hour sessions. Clear the sessions table if revocation is needed.

Use a single Node host. Schedule SQLite online backups and separate copies of the uploads directory. Restore both together. Uploaded images are public by URL, including images attached to drafts. Use editorial images only. No medical records. Limit staff access and configure retention and encrypted disk backups before collecting real inquiries. Multiple replicas will require shared media and database storage.

## Content and verification

- The initial import covers the 170 unique sitemap paths. The post sitemap includes the blog listing and 26 individual posts. Two extra service pages come from the original homepage. Theme demo landing redirects to About. Old empty magazine and course categories point to relevant listings. Empty legacy profile photos are omitted. Course prices are archival.
- data/pages.json is an ordered seed. Keep positions stable because site navigation, imported profiles and archive mappings reference those positions. The admin supports news, events, free courses, text pages, media, feedback and request status. Structural navigation, team roster and store pricing are code-managed.
- Product checkout creates a callback order. No payment gateway, email delivery, historical user accounts, order database or password recovery is connected. Consultation requests are queued, not confirmed time slots.
- The original CV and two institutional catalogue links use dl.ibmhi.ir, which returned an invalid certificate during migration. The product PDFs and three hosted videos are local. The dataset page uses the Synapse access process from the research paper. Aparat embeds still require network access.
- npm test after a production build starts an isolated server and disposable database, verifies every route and local media reference, then runs Playwright against the admin and mobile purchasing workflows. Install Chromium with npx playwright install chromium if needed.
- For a deliberate reimport in a clean checkout, install Python packages requests, beautifulsoup4, lxml and pillow. Run python scripts/fetch-snapshots.py, python scripts/import.py and node scripts/finish-import.mjs. Review changes to the seed before shipping. Preserve the optimized local videos. Running a fresh import overwrites curated text and media metadata.
