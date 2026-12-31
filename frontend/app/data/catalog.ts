import type { Product } from '../types';

export interface CatalogMeta {
  slug: string;
  description: string;
}

/** Editorial fallback copy keyed by the product image slug (the database is the source of truth). */
export const CATALOG: Record<string, CatalogMeta> = {
  'bani-pof-cheese-puffs': {
    slug: 'bani-pof-cheese-puffs',
    description: 'پفک پنیری ترد و خوش‌طعم بانی پف در بسته‌بندی دو کیلویی؛ انتخابی عالی برای دورهمی، پذیرایی و میان‌وعده.',
  },
  'banipof-popcorn': {
    slug: 'banipof-popcorn',
    description: 'پفیلا یا پاپ‌کورن حجیم بانی پف در دو طعم کچاپ و پنیری؛ سبک، ترد و مناسب هر لحظه از روز.',
  },
  'indian-puffs': {
    slug: 'indian-puffs',
    description: 'پفک هندی کلاسیک با بافت پفکی و طعم دلچسب؛ در کیسه دو کیلویی برای مصرف خانگی و فروشگاه‌ها.',
  },
  'ketchup-stick': {
    slug: 'ketchup-stick',
    description: 'استیک سیب‌زمینی بانی پف با طعم محبوب کچاپ؛ ترد، خوش‌رنگ و آماده برای دورهمی‌ها.',
  },
  'crunchy-snack': {
    slug: 'crunchy-snack',
    description: 'اسنک کرانچی بانی پف با بافت ترد و طعم‌های پنیری، کچاپ و فلفلی؛ در بسته‌بندی اقتصادی سه کیلویی.',
  },
  'colorful-snack': {
    slug: 'colorful-snack',
    description: 'اسنک رنگی المپیک با هشت طعم متنوع؛ از کچاپ و پنیری تا هالوپینو و باربیکیو، برای هر سلیقه‌ای.',
  },
  'raw-pellet': {
    slug: 'raw-pellet',
    description: 'پلت خام لوله‌ای بانی پف در بسته‌بندی ده کیلویی؛ مناسب پفک خانگی و مصارف فروشگاهی.',
  },
  'traditional-chips': {
    slug: 'traditional-chips',
    description: 'چیپس سنتی نمکی با برش‌های نازک و بافت ترد؛ در کیسه پنج کیلویی، مناسب مصرف خانوادگی و فروشگاهی.',
  },
  'oraman-chips': {
    slug: 'oraman-chips',
    description: 'چیپس اورامان در شش طعم جذاب؛ نمکی، کچاپ، پیاز جعفری، سرکه نمکی، ماست موسیر و فلفلی.',
  },
  'namnam-chips': {
    slug: 'namnam-chips',
    description: 'چیپس ۴۵۰ گرمی نام‌نام با کیفیت عالی و طعمی خوشمزه؛ هر بسته ۴۵۰ گرم، عرضه در کارتن هشت عددی.',
  },
  'french-fries': {
    slug: 'french-fries',
    description: 'سیب‌زمینی خلال تازه و خوش‌رنگ؛ مناسب انواع خورشت، رستوران و فست‌فود، در بسته‌بندی پنج کیلویی.',
  },
  'french-fries-900': {
    slug: 'french-fries-900',
    description: 'سیب‌زمینی خلال بسته‌بندی ۹۰۰ گرمی؛ مناسب رستوران‌ها، کترینگ‌ها و مصرف خانگی، عرضه در کارتن شش عددی.',
  },
  'organic-puffs': {
    slug: 'organic-puffs',
    description: 'پفک ارگانیک پاور پاف در طعم‌های پنیری، کچاپ و پیاز جعفری؛ خوشمزه، ترد و باکیفیت در بسته پنج کیلویی.',
  },
  'wooden-bugles': {
    slug: 'wooden-bugles',
    description: 'بیوگلز چوبی چوپی با هفت طعم جذاب؛ پیاز جعفری، کچاپ، پنیری، پنیر ناچو، باربیکیو، سرکه و فلفل.',
  },
  'gaggle-bugles': {
    slug: 'gaggle-bugles',
    description: 'بیوگلز قهقهه چوپی با هشت طعم پرطرفدار؛ پنیری، استیکی، پیاز جعفری، سرکه، باربیکیو، کچاپ، پنیر ناچو و هالوپینو.',
  },
  'coated-peanuts': {
    slug: 'coated-peanuts',
    description: 'بادام زمینی روکش‌دار چوپی در شش طعم خوش‌مزه؛ پنیری، کچاپ، پیاز جعفری، سرکه نمکی، باربیکیو و پیتزا؛ در کارتن پنج کیلویی.',
  },
  'choco-stick': {
    slug: 'choco-stick',
    description: 'شوکو استیک نخودی کیک ترد با پنج طعم خوش‌مزه؛ توت‌فرنگی، نارگیلی، شکلاتی، قهوه و سیب دارچین در کارتن پنج کیلویی.',
  },
  'choco-pillow': {
    slug: 'choco-pillow',
    description: 'شوکو استیک بالشتی (شوکو پیلو) با چهار طعم پرتقال، نارگیل، توت‌فرنگی و شکلات؛ بسته‌بندی پنج کیلویی.',
  },
  'choco-pop': {
    slug: 'choco-pop',
    description: 'شوکو پاپ، ویفر ترد و خوشمزه با پنج طعم توت‌فرنگی، شکلاتی، موزی، نارگیلی و پرتقالی؛ در کارتن چهار کیلویی.',
  },
  'choco-roll': {
    slug: 'choco-roll',
    description: 'شوکو رول رونیز با شش طعم خوشمزه؛ نارگیلی، توت‌فرنگی، موزی، پرتقالی، فندقی و شکلاتی در کارتن پنج کیلویی.',
  },
  'colorful-cereal': {
    slug: 'colorful-cereal',
    description: 'غلات رنگی صبحانه با شکل‌های شاد و رنگ‌های جذاب؛ صبحانه‌ای پرانرژی و خوشمزه برای کودکان و بزرگ‌ترها.',
  },
  'sweet-wheat': {
    slug: 'sweet-wheat',
    description: 'شیرین گندمک سنتی با طعم نوستالژی و بافت ترد؛ در کیسه ده کیلویی مناسب پخش و فروشگاه‌ها.',
  },
  'bai-biscuits': {
    slug: 'bai-biscuits',
    description: 'بیسکویت‌های بای با طعم شکلات و فندق؛ ترد و خوش‌عطر، در کارتن سه کیلویی مناسب پذیرایی و فروشگاهی.',
  },
  'fruity-wafer': {
    slug: 'fruity-wafer',
    description: 'ویفر میوه‌ای میکادو پناه با پنج طعم موز، توت‌فرنگی، پرتقال، طالبی و کاکائو؛ در کارتن سه کیلویی.',
  },
};

export const UTILITY_HIGHLIGHTS = [
  'بسته‌بندی اصلی و بهداشتی',
  'ارسال رایگان به سراسر کشور',
  'پرداخت امن با زرین‌پال',
];

/** Extracts the product slug from image_url like «/media/products/oraman-chips.webp». */
export function getImageSlug(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  const match = /\/products\/([\w-]+)\.(?:svg|png|jpe?g|webp|avif)/i.exec(imageUrl);
  return match?.[1] ?? null;
}

export function getProductDescription(product: Product): string {
  const fromBackend = product.description?.trim();
  if (fromBackend) return fromBackend;
  const slug = getImageSlug(product.image_url);
  if (slug && CATALOG[slug]) return CATALOG[slug].description;
  const category = product.category ? `دستهٔ ${product.category}` : 'محصولات';
  return `${product.name} از ${category}؛ آمادهٔ ارسال به سراسر کشور.`;
}

/**
 * Real image files are served from the database: `/media/products/<slug>.webp`, admin uploads under
 * `/media/uploads/...` or `/uploads/...`, plus absolute/data URLs.
 */
export function isUploadedImage(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return false;
  const url = imageUrl.trim();
  return url.startsWith('/') || /^https?:\/\//i.test(url) || url.startsWith('data:');
}
