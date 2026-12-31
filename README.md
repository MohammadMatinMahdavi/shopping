# پخش پرویز نیا 🍟

فروشگاه آنلاین خوراکی و اسنک با **Nuxt 4 (SSR) + Vue 3 + TypeScript + Tailwind CSS v4 + Pinia** در فرانت‌اند و **Flask + SQLAlchemy + SQLite + Flask-Admin** در بک‌اند.

```
snack-shop/
├─ backend/    ← API فروشگاه (Flask) روی پورت 5000
├─ frontend/   ← فروشگاه (Nuxt 4 SSR) روی پورت 3000
│  ├─ app/       ← صفحات، لایه‌ها، کامپوننت‌ها، استورهای Pinia، کامپوزبل‌های SEO
│  ├─ server/    ← مسیرهای Nitro برای sitemap، robots.txt و فید Google Merchant
│  ├─ public/    ← favicon.svg و logo.svg
│  └─ scripts/   ← scripts/check-seo.mjs برای بررسی خودکار SEO روی سرور در حال اجرا
└─ start.ps1   ← اجرای سریع بک‌اند و فرانت‌اند در ویندوز
```

## اجرا (ویندوز)

در PowerShell داخل پوشهٔ `snack-shop`:

```powershell
.\start.ps1
```

یا اجرای دستی:

**۱) بک‌اند**

```powershell
cd backend
$env:SHOP_SECRET_KEY='local-dev-secret-key-change-me-0123456789abcdef'
$env:SHOP_ADMIN_PASSWORD='admin123'
$env:ZARINPAL_MODE='sandbox'
$env:ZARINPAL_MERCHANT_ID='11111111-1111-1111-1111-111111111111'
$env:ZARINPAL_CALLBACK_URL='http://localhost:3000/payment/callback'
.\.venv\Scripts\python.exe -m flask --app app:app run --host 127.0.0.1 --port 5000
```

**۲) فرانت‌اند**

```powershell
cd frontend
npm install
npm run dev
```

آدرس فروشگاه: **http://localhost:3000**

## اجرای نسخهٔ تولیدی

```powershell
cd frontend
npm run build
$env:HOST='127.0.0.1'; $env:PORT='3000'
npm run preview   # معادل: node .output/server/index.mjs
```

پس از `npm run build` می‌توانید بررسی خودکار SEO را (با سرور در حال اجرا روی پورت 3000) اجرا کنید:

```powershell
node scripts/check-seo.mjs
```

## متغیرهای محیطی فرانت‌اند

| متغیر | پیش‌فرض | توضیح |
| --- | --- | --- |
| `NUXT_BACKEND_URL` | `http://127.0.0.1:5000` | آدرس داخلی بک‌اند Flask برای SSR و تولید sitemap. (پروکسی `/api/**`، `/uploads/**` و `/admin/**` در زمان build از همین مقدار ساخته می‌شود.) |
| `NUXT_PUBLIC_SITE_URL` | `http://localhost:3000` | دامنهٔ نهایی سایت (بدون اسلش انتهایی). در تولید حتماً روی دامنهٔ واقعی مثل `https://snackshop.ir` تنظیم شود؛ canonical، OG، sitemap و فید از آن ساخته می‌شوند. |
| `NUXT_PUBLIC_GA4_ID` | خالی (غیرفعال) | شناسهٔ واقعی GA4 مثل `G-XXXXXXXXXX`. تا وقتی خالی باشد هیچ اسکریپت گوگل آنالیتیکس بارگذاری نمی‌شود و بنر رضایت نمایش داده نمی‌شود. |
| `NUXT_PUBLIC_GSC_VERIFICATION` | خالی (غیرفعال) | کد تأیید مالکیت Google Search Console (متاتگ `google-site-verification`) که فقط در صورت تنظیم اضافه می‌شود. |

> این متغیرها باید قبل از `npm run build` (و برای متغیرهای `NUXT_PUBLIC_*` در صورت نیاز هنگام اجرای سرور) تنظیم شوند؛ مقدار پیش‌فرض `NUXT_BACKEND_URL` در `nuxt.config.ts` تعریف شده است.

## آدرس‌ها و حساب‌های آزمایشی

| بخش | آدرس | توضیح |
| --- | --- | --- |
| فروشگاه | http://localhost:3000 | صفحهٔ اصلی، سبد خرید، حساب کاربری |
| محصولات | http://localhost:3000/products | فهرست محصولات با مرتب‌سازی |
| دسته‌بندی‌ها | http://localhost:3000/categories | فهرست دسته‌بندی‌ها |
| بازگشت از درگاه | http://localhost:3000/payment/callback | صفحهٔ نتیجهٔ پرداخت (noindex) |
| پنل مدیریت | http://localhost:3000/panel | ورود با `admin` / `admin123` (noindex) |
| Flask-Admin | http://localhost:5000/admin/ | پنل خام بک‌اند |
| API | http://localhost:5000/api/v1 | |
| سلامت سرویس | http://localhost:5000/api/v1/health | |
| robots.txt | http://localhost:3000/robots.txt | |
| نقشهٔ سایت | http://localhost:3000/sitemap.xml | به همراه `sitemap-pages.xml`، `sitemap-products.xml` و `sitemap-categories.xml` |
| فید Google Merchant | http://localhost:3000/feed/google-merchant.xml | |

- کاربر آزمایشی: `09123456789` / رمز `password123` (سارا محمدی)
- کاربر آزمایشی: `09351234567` / رمز `password123` (علی رضایی)
- درگاه پرداخت: زرین‌پال **Sandbox** (پرداخت واقعی انجام نمی‌شود)

> متغیرهای محیطی از فایل `.env` به‌صورت خودکار خوانده نمی‌شوند و باید قبل از اجرا تنظیم شوند. نمونهٔ آن‌ها در `backend/.env.example` است.

## امکانات

- **رندر سمت سرور (SSR):** محتوای صفحات (محصولات، دسته‌بندی‌ها، قیمت‌ها و موجودی) در HTML اولیه از بک‌اند واقعی خوانده می‌شود و سپس روی کلاینت هیدراته می‌شود؛ ناوبری داخلی با NuxtLink/NuxtPage بدون بارگذاری کامل صفحه انجام می‌شود.
- صفحهٔ اصلی با هیرو، دسته‌بندی‌ها، پیشنهادهای شگفت‌انگیز (OfferStrip) و کارت محصولات با نمایش قیمت پایه، قیمت مؤثر و درصد تخفیف
- جلوه‌های گرافیکی صفحهٔ اصلی: پس‌زمینهٔ aurora متحرک، ذرات درخشان، نوار پیشرفت اسکرول، تیلت سه‌بعدی هیرو، شمارنده‌های متحرک، درخشش دکمه‌ها و حاشیه‌های گرادیانی کارت‌ها (با پشتیبانی از `prefers-reduced-motion`)
- **صفحهٔ اختصاصی محصول** در `/products/<slug>`: توضیحات، مشخصات، قیمت و موجودی، محصولات مرتبط، مسیر راهنما (breadcrumb) و لینک به دسته‌بندی؛ محصولات ناموجود با وضعیت درست (`OutOfStock`) نمایش داده می‌شوند و آدرس آن‌ها حفظ می‌شود.
- **صفحهٔ دسته‌بندی** در `/categories/<category-slug>`: عنوان و توضیح، فهرست محصولات، لینک دسته‌بندی‌های دیگر، مرتب‌سازی و صفحه‌بندی
- سبد خرید با محاسبهٔ زندهٔ مبلغ از سرور (`POST /api/v1/cart/quote`) شامل تخفیف‌ها، هزینهٔ ارسال و کنترل موجودی؛ سبد و سفارش‌ها در `localStorage` مرورگر نگه داشته می‌شوند و بعد از هیدراته شدن بازیابی می‌شوند.
- **اتصال به درگاه پرداخت در مرحلهٔ تسویه حساب:** دکمهٔ «ادامه و ثبت اطلاعات گیرنده» در سبد خرید پنجرهٔ ثبت اطلاعات را باز می‌کند و پس از ثبت سفارش، مشتری به درگاه امن زرین‌پال منتقل می‌شود؛ این موضوع در همان بخش تسویه حساب به‌صورت واضح اطلاع‌رسانی شده است.
- ثبت‌نام / ورود کاربر با نشست Flask و ذخیرهٔ سفارش‌های کاربر در مرورگر (localStorage)
- ثبت سفارش و پرداخت آنلاین زرین‌پال (Sandbox) با صفحهٔ نتیجهٔ پرداخت، امکان تلاش دوباره و پیگیری وضعیت
- پنل مدیریت فارسی و حرفه‌ای در مسیر `/panel`: داشبورد با نمودار درآمد ۷ روزه و وضعیت پرداخت‌ها، مدیریت محصولات با جستجو/فیلتر/صفحه‌بندی و فرم محصول با پیش‌نمایش زنده و آپلود تصویر، مدیریت سفارش‌ها و ثبت کد رهگیری، گزارش پرداخت‌ها، کاربران و تنظیمات فروشگاه — همراه با ورود امن و محافظت از مسیرها (کل مسیر `/panel` با `X-Robots-Tag: noindex, nofollow` و متاتگ robots از ایندکس خارج است).
- **صفحهٔ 404 اختصاصی** با وضعیت واقعی HTTP 404 (برای محصول/دسته‌بندی/مسیر ناموجود) و `noindex, follow`

## SEO پیاده‌سازی‌شده

- **URLهای خوانا و پایدار:** `/products/<slug>`، `/categories/<category-slug>`، `/products`، `/categories` و `/`؛ آدرس‌های قدیمی `/products/<id>` یا `p-<id>` با 301 به آدرس canonical همان محصول می‌روند. آدرس‌های دارای اسلش انتهایی یا اسلش تکراری یا نام دسته‌بندی با فاصله در **یک مرحله** 301 به شکل canonical هدایت می‌شوند.
- **مدیریت query string:** پارامترهای `sort` و فیلترها به URL تمیز (بدون query) canonical می‌شوند و ایندکس‌پذیر می‌مانند؛ `?page=N` برای صفحهٔ معتبر خودش canonical است؛ شمارهٔ صفحهٔ خارج از محدوده به صفحهٔ canonical برمی‌گردد و `noindex, follow` می‌گیرد؛ جستجوی داخلی (`?q=` یا `?search=`) همیشه `noindex, follow` است؛ سبد خرید، تسویه، پرداخت و پنل مدیریت noindex هستند.
- **متادیتای یکپارچه:** عنوان‌ها با پسوند «| پخش پرویز نیا»، توضیحات یکتا برای هر صفحه/محصول/دسته‌بندی، canonical، Open Graph، Twitter Card و robots از طریق `usePageSeo` و `useJsonLd`.
- **دادهٔ ساختاریافته (JSON-LD) فقط از دادهٔ واقعی:** `Organization` و `WebSite` (لایهٔ فروشگاه)، `ItemList` (صفحهٔ اصلی، فهرست محصولات و دسته‌بندی‌ها و محصولات مرتبط)، `Product` + `Offer` (قیمت به ریال IRR = تومان × ۱۰، وضعیت موجودی واقعی)، `BreadcrumbList` و `CollectionPage` برای صفحات دسته‌بندی. هیچ `aggregateRating`، نظر، برند یا تصویر ساختگی اضافه نمی‌شود؛ تصویر محصول فقط وقتی در اسکیما/OG می‌آید که فایل تصویر واقعی (آپلودی) موجود باشد.
- **sitemap و robots:** `/sitemap.xml` به‌صورت index با فرزندان داینامیک `sitemap-pages.xml`، `sitemap-products.xml` و `sitemap-categories.xml` از دادهٔ واقعی بک‌اند ساخته می‌شود (`lastmod` فقط در صورت وجود مقدار واقعی)؛ `robots.txt` مسیرهای `/panel/`، `/payment/`، `/cart`، `/checkout`، `/api/` و `/admin/` را می‌بندد و به sitemap اشاره می‌کند.
- **فید Google Merchant:** `/feed/google-merchant.xml` محصولات دارای تصویر واقعی و قیمت/موجودی معتبر را با قیمت IRR و `availability` درست منتشر می‌کند؛ محصولات فاقد تصویر واقعی حذف می‌شوند تا فید از ابتدا معتبر بماند.
- **آنالیتیکس و مانیتورینگ (آمادهٔ اتصال):** افزودن `NUXT_PUBLIC_GA4_ID` و `NUXT_PUBLIC_GSC_VERIFICATION` از طریق متغیر محیطی فعال می‌شود. تا زمان تنظیم شناسهٔ واقعی، هیچ اسکریپت رهگیری یا بنر رضایتی نمایش داده نمی‌شود. پس از فعال شدن، رویدادهای تجارت الکترونیک `view_item`، `select_item`، `add_to_cart`، `begin_checkout` و `purchase` (با `currency: 'IRR'`، یک‌بار برای هر سفارش و فقط پس از تأیید واقعی پرداخت) و صفحه‌دیدها با احترام به رضایت کاربر ارسال می‌شوند.
- **کارایی:** فشرده‌سازی gzip/brotli دارایی‌ها، هدرهای کش مناسب برای `/_nuxt/**` و صفحات فروشگاه، رندر سمت سرور محتوای اصلی، تصاویر رنگی محصول فعلاً به‌صورت آرت‌ورک SVG درون‌خطی هستند و عکس‌های آپلودی واقعی (در صورت وجود) با `alt` توصیفی و `loading="lazy"` نمایش داده می‌شوند (به‌جز تصویر اصلی صفحهٔ محصول که `eager` و `fetchpriority="high"` است).

## نکات فنی

- پروکسی معکوس در `frontend/nuxt.config.ts` (routeRules نیترو): مسیرهای `/api/**`، `/uploads/**` و `/admin/**` به `NUXT_BACKEND_URL` (پیش‌فرض `http://127.0.0.1:5000`) هدایت می‌شوند؛ پاسخ‌های API با `cache-control: no-store` برمی‌گردند.
- کد بک‌اند در `backend/` نسخهٔ اصلی مخزن مرجع است و تغییری در آن داده نشده است.
- دیتابیس آمادهٔ SQLite همراه مخزن در `backend/instance/shop.db` قرار دارد و شامل ۲۴ محصول و همهٔ تصاویر (۲۴ عکس محصول + لوگو، تصویر هیرو و تصویر برندشو) است؛ پس برای دیدن کامل سایت نیازی به اجرای `seed_catalog.py` یا داشتن پوشهٔ عکس‌ها نیست.
- اگر قبل از `git pull` یک فایل `backend/instance/shop.db` قدیمی/خالی روی سیستم ساخته شده باشد، ابتدا آن را حذف کنید و بعد `git pull origin main` بزنید تا دیتابیس همراه مخزن جایگزین شود.
- فایل‌های قدیمی Vite SPA (`src/`، `vite.config.ts`، `index.html`، `dist/`) حذف شده‌اند؛ نسخهٔ قدیمی در تاریخچهٔ Git باقی است.
- برای ساخت خروجی تولیدی: `cd frontend && npm run build` و سپس `npm run preview` (پورت پیش‌فرض 3000).
- برای بررسی سلامت تایپ‌ها: `cd frontend && npm run typecheck`.
