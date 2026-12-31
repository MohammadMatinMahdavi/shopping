"""Idempotent seed for the real Eitaa catalog (24 products + DB-backed WebP images).

Run from the backend folder:
    .venv/Scripts/python.exe seed_catalog.py
Images are read from EITAA_MEDIA_DIR (defaults to the scraped media folder).

Pricing follows the printed price list:
- `price` is the carton/pack price (the main price shown in the store).
- `unit_price` is only written into the product description (per bag, pack or kg).
"""
import hashlib
import io
import os
import sys

from PIL import Image

from app import MediaAsset, OrderItem, Product, app, db

MEDIA_DIR = os.environ.get(
    "EITAA_MEDIA_DIR",
    r"C:\Users\LENOVO\AppData\Local\Temp\opencode\eitaa\media",
)

CAT_CIPS = "چیپس و سیب‌زمینی"
CAT_SNACK = "پفک و اسنک"
CAT_SWEET = "شکلات و بیسکویت"
CAT_CEREAL = "غلات و صبحانه"

_FA_DIGITS = str.maketrans("0123456789", "۰۱۲۳۴۵۶۷۸۹")


def fa_toman(value):
    return f"{value:,}".replace(",", "٬").translate(_FA_DIGITS)


def unit_price_note(unit_price, packaging):
    if "عددی" in packaging:
        return f"قیمت هر بسته: {fa_toman(unit_price)} تومان."
    if packaging.startswith("کیسه"):
        return f"قیمت هر کیسه: {fa_toman(unit_price)} تومان."
    return f"قیمت هر کیلوگرم: {fa_toman(unit_price)} تومان."


# (name, carton_price, category, weight_grams, packaging, flavors, source image, slug, description, unit_price)
PRODUCTS = [
    (
        "پفک بانی پف", 880000, CAT_SNACK, 2000, "کیسه دو کیلویی", ["پنیری"], "214_1.jpg", "bani-pof-cheese-puffs",
        "پفک پنیری ترد و خوش‌طعم بانی پف در بسته‌بندی دو کیلویی؛ انتخابی عالی برای دورهمی، پذیرایی و میان‌وعده.",
        440000,
    ),
    (
        "پفیلا بانی پف", 1890000, CAT_SNACK, 3000, "کیسه سه کیلویی", ["کچاپ", "پنیری"], "126_0.jpg", "banipof-popcorn",
        "پفیلا یا پاپ‌کورن حجیم بانی پف در دو طعم کچاپ و پنیری؛ سبک، ترد و مناسب هر لحظه از روز.",
        630000,
    ),
    (
        "پفک هندی", 900000, CAT_SNACK, 2000, "کیسه دو کیلویی", [], "56_0.jpg", "indian-puffs",
        "پفک هندی کلاسیک با بافت پفکی و طعم دلچسب؛ در کیسه دو کیلویی برای مصرف خانگی و فروشگاه‌ها.",
        450000,
    ),
    (
        "استیک با طعم کچاپ", 900000, CAT_CIPS, 2000, "کیسه دو کیلویی", ["کچاپ"], "217_0.jpg", "ketchup-stick",
        "استیک سیب‌زمینی بانی پف با طعم محبوب کچاپ؛ ترد، خوش‌رنگ و آماده برای دورهمی‌ها.",
        450000,
    ),
    (
        "اسنک کرانچی", 1350000, CAT_SNACK, 3000, "کیسه سه کیلویی", ["پنیری", "کچاپ", "فلفلی"], "242_0.jpg", "crunchy-snack",
        "اسنک کرانچی بانی پف با بافت ترد و طعم‌های پنیری، کچاپ و فلفلی؛ در بسته‌بندی اقتصادی سه کیلویی.",
        450000,
    ),
    (
        "اسنک رنگی", 1140000, CAT_SNACK, 2000, "کارتن دو کیلویی",
        ["کچاپ", "پنیری", "سرکه نمکی", "پیاز جعفری", "هالوپینو", "باربیکیو", "پنیر ناچو", "استیکی"],
        "194_0.jpg", "colorful-snack",
        "اسنک رنگی المپیک با هشت طعم متنوع؛ از کچاپ و پنیری تا هالوپینو و باربیکیو، برای هر سلیقه‌ای.",
        570000,
    ),
    (
        "پلت خام", 2200000, CAT_SNACK, 10000, "کیسه ده کیلویی", [], "186_0.jpg", "raw-pellet",
        "پلت خام لوله‌ای بانی پف در بسته‌بندی ده کیلویی؛ مناسب پفک خانگی و مصارف فروشگاهی.",
        220000,
    ),
    (
        "چیپس سنتی", 2900000, CAT_CIPS, 5000, "کیسه پنج کیلویی", ["نمکی"], "187_0.jpg", "traditional-chips",
        "چیپس سنتی نمکی با برش‌های نازک و بافت ترد؛ در کیسه پنج کیلویی، مناسب مصرف خانوادگی و فروشگاهی.",
        580000,
    ),
    (
        "چیپس اورامان", 4260000, CAT_CIPS, 6000, "کیسه شش کیلویی",
        ["نمکی", "کچاپ", "پیاز جعفری", "سرکه نمکی", "ماست موسیر", "فلفلی"],
        "188_0.jpg", "oraman-chips",
        "چیپس اورامان در شش طعم جذاب؛ نمکی، کچاپ، پیاز جعفری، سرکه نمکی، ماست موسیر و فلفلی.",
        710000,
    ),
    (
        "چیپس ۴۵۰ گرمی نام‌نام", 3600000, CAT_CIPS, 450, "کارتن ۸ عددی", [], "227_0.jpg", "namnam-chips",
        "چیپس ۴۵۰ گرمی نام‌نام با کیفیت عالی و طعمی خوشمزه؛ هر بسته ۴۵۰ گرم، عرضه در کارتن هشت عددی.",
        450000,
    ),
    (
        "سیب زمینی خلال", 2800000, CAT_CIPS, 5000, "کیسه پنج کیلویی", [], "240_0.jpg", "french-fries",
        "سیب‌زمینی خلال تازه و خوش‌رنگ؛ مناسب انواع خورشت، رستوران و فست‌فود، در بسته‌بندی پنج کیلویی.",
        560000,
    ),
    (
        "سیب زمینی خلال ۹۰۰ گرمی", 4200000, CAT_CIPS, 900, "کارتن ۶ عددی", [], "204_0.jpg", "french-fries-900",
        "سیب‌زمینی خلال بسته‌بندی ۹۰۰ گرمی؛ مناسب رستوران‌ها، کترینگ‌ها و مصرف خانگی، عرضه در کارتن شش عددی.",
        700000,
    ),
    (
        "پفک ارگانیک", 3400000, CAT_SNACK, 5000, "کیسه پنج کیلویی", ["پنیری", "کچاپ", "پیاز جعفری"], "191_0.jpg", "organic-puffs",
        "پفک ارگانیک پاور پاف در طعم‌های پنیری، کچاپ و پیاز جعفری؛ خوشمزه، ترد و باکیفیت در بسته پنج کیلویی.",
        680000,
    ),
    (
        "بیوگلز چوبی", 1120000, CAT_SNACK, 2000, "کارتن دو کیلویی",
        ["پیاز جعفری", "کچاپ", "پنیری", "پنیر ناچو", "باربیکیو", "سرکه", "فلفل"],
        "195_0.jpg", "wooden-bugles",
        "بیوگلز چوبی چوپی با هفت طعم جذاب؛ پیاز جعفری، کچاپ، پنیری، پنیر ناچو، باربیکیو، سرکه و فلفل.",
        560000,
    ),
    (
        "بیوگلز قهقهه", 1120000, CAT_SNACK, 2000, "کارتن دو کیلویی",
        ["پنیری", "استیکی", "پیاز جعفری", "سرکه", "باربیکیو", "کچاپ", "پنیر ناچو", "هالوپینو"],
        "193_0.jpg", "gaggle-bugles",
        "بیوگلز قهقهه چوپی با هشت طعم پرطرفدار؛ پنیری، استیکی، پیاز جعفری، سرکه، باربیکیو، کچاپ، پنیر ناچو و هالوپینو.",
        560000,
    ),
    (
        "بادام زمینی روکش دار", 2950000, CAT_SWEET, 5000, "کارتن پنج کیلویی",
        ["پنیری", "کچاپ", "پیاز جعفری", "سرکه نمکی", "باربیکیو", "پیتزا"],
        "249_0.jpg", "coated-peanuts",
        "بادام زمینی روکش‌دار چوپی در شش طعم خوش‌مزه؛ پنیری، کچاپ، پیاز جعفری، سرکه نمکی، باربیکیو و پیتزا؛ در کارتن پنج کیلویی.",
        590000,
    ),
    (
        "شوکو استیک", 2450000, CAT_SWEET, 5000, "کارتن پنج کیلویی",
        ["توت‌فرنگی", "نارگیلی", "شکلاتی", "قهوه", "سیب دارچین"], "250_0.jpg", "choco-stick",
        "شوکو استیک نخودی کیک ترد با پنج طعم خوش‌مزه؛ توت‌فرنگی، نارگیلی، شکلاتی، قهوه و سیب دارچین در کارتن پنج کیلویی.",
        490000,
    ),
    (
        "شوکو استیک بالشتی", 1950000, CAT_SWEET, 5000, "کارتن پنج کیلویی",
        ["پرتقال", "نارگیل", "توت‌فرنگی", "شکلات"], "76_0.jpg", "choco-pillow",
        "شوکو استیک بالشتی (شوکو پیلو) با چهار طعم پرتقال، نارگیل، توت‌فرنگی و شکلات؛ بسته‌بندی پنج کیلویی.",
        390000,
    ),
    (
        "شوکو پاپ", 1680000, CAT_SWEET, 4000, "کارتن چهار کیلویی",
        ["توت‌فرنگی", "شکلاتی", "موزی", "نارگیلی", "پرتقالی"], "251_0.jpg", "choco-pop",
        "شوکو پاپ، ویفر ترد و خوشمزه با پنج طعم توت‌فرنگی، شکلاتی، موزی، نارگیلی و پرتقالی؛ در کارتن چهار کیلویی.",
        420000,
    ),
    (
        "شوکو رول", 2450000, CAT_SWEET, 5000, "کارتن پنج کیلویی",
        ["نارگیلی", "توت‌فرنگی", "موزی", "پرتقالی", "فندقی", "شکلاتی"], "252_0.jpg", "choco-roll",
        "شوکو رول رونیز با شش طعم خوشمزه؛ نارگیلی، توت‌فرنگی، موزی، پرتقالی، فندقی و شکلاتی در کارتن پنج کیلویی.",
        490000,
    ),
    (
        "غلات رنگی صبحانه", 4080000, CAT_CEREAL, 6000, "کارتن شش کیلویی", [], "253_0.jpg", "colorful-cereal",
        "غلات رنگی صبحانه با شکل‌های شاد و رنگ‌های جذاب؛ صبحانه‌ای پرانرژی و خوشمزه برای کودکان و بزرگ‌ترها.",
        680000,
    ),
    (
        "شیرین گندمک", 2700000, CAT_CEREAL, 10000, "کیسه ده کیلویی", [], "243_0.jpg", "sweet-wheat",
        "شیرین گندمک سنتی با طعم نوستالژی و بافت ترد؛ در کیسه ده کیلویی مناسب پخش و فروشگاه‌ها.",
        270000,
    ),
    (
        "بیسکویت‌های بای", 1050000, CAT_SWEET, 3000, "کارتن سه کیلویی", [], "233_0.jpg", "bai-biscuits",
        "بیسکویت‌های بای با طعم شکلات و فندق؛ ترد و خوش‌عطر، در کارتن سه کیلویی مناسب پذیرایی و فروشگاهی.",
        350000,
    ),
    (
        "ویفر میوه‌ای", 990000, CAT_SWEET, 3000, "کارتن سه کیلویی",
        ["موز", "توت‌فرنگی", "پرتقال", "طالبی", "کاکائو"], "125_0.jpg", "fruity-wafer",
        "ویفر میوه‌ای میکادو پناه با پنج طعم موز، توت‌فرنگی، پرتقال، طالبی و کاکائو؛ در کارتن سه کیلویی.",
        330000,
    ),
]

DEFAULT_STOCK = 25


def optimize_image(src_path):
    with Image.open(src_path) as image:
        image = image.convert("RGB")
        image.thumbnail((900, 900), Image.LANCZOS)
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=82, method=6)
        return buffer.getvalue(), image.size


def main():
    if not os.path.isdir(MEDIA_DIR):
        print("Media dir not found:", MEDIA_DIR)
        sys.exit(1)

    with app.app_context():
        # Remove previous product media (old fake SVG art and any earlier seed images).
        MediaAsset.query.filter(MediaAsset.key.like("products/%")).delete(
            synchronize_session=False
        )

        for index, row in enumerate(PRODUCTS, start=1):
            (
                name, price, category, weight, packaging, flavors, src_name,
                slug, base_description, unit_price,
            ) = row
            description = f"{unit_price_note(unit_price, packaging)} {base_description}"
            src_path = os.path.join(MEDIA_DIR, src_name)
            data, _size = optimize_image(src_path)
            key = f"products/{slug}.webp"
            db.session.add(
                MediaAsset(
                    key=key,
                    filename=f"{slug}.webp",
                    mime_type="image/webp",
                    data=data,
                    size_bytes=len(data),
                    sha256=hashlib.sha256(data).hexdigest(),
                    alt_text=name,
                )
            )

            product = db.session.get(Product, index)
            if product is None:
                product = Product(id=index)
                db.session.add(product)
            product.name = name
            product.description = description
            product.price = price
            product.stock = DEFAULT_STOCK
            product.low_stock_threshold = 5
            product.discount_percent = 0
            product.is_active = True
            product.category = category
            product.weight_grams = weight
            product.packaging = packaging
            product.flavors = "\n".join(flavors) or None
            product.image_url = f"/media/{key}"
            print(f"{index:2d}. {name} <- {src_name} ({len(data) // 1024} KB) | {fa_toman(price)}")

        # Remove leftover products beyond the 24 real ones (none expected, kept for safety).
        extra = Product.query.filter(Product.id > len(PRODUCTS)).all()
        if extra:
            extra_ids = [p.id for p in extra]
            OrderItem.query.filter(OrderItem.product_id.in_(extra_ids)).delete(
                synchronize_session=False
            )
            Product.query.filter(Product.id.in_(extra_ids)).delete(
                synchronize_session=False
            )

        db.session.commit()
        print(f"Seeded {len(PRODUCTS)} products and media assets.")


if __name__ == "__main__":
    main()
