import type { Product } from '../types';

export interface CatalogMeta {
  slug: string;
  description: string;
}

/** Editorial copy that is not stored in the backend yet; keyed by the product image slug. */
export const CATALOG: Record<string, CatalogMeta> = {
  'chips-salt': {
    slug: 'chips-salt',
    description:
      'چیپس‌های نازک و ترد با طعم کلاسیک نمک دریایی؛ همان خوشمزگی اصیلی که برای هر دورهمی لازم است.',
  },
  'chips-vinegar': {
    slug: 'chips-vinegar',
    description:
      'ترکیب هیجان‌انگیز سرکه و نمک دریایی روی چیپس‌های ترد؛ ترشی دلچسبی که تا ته بسته دست نگه می‌داری!',
  },
  'chips-paprika': {
    slug: 'chips-paprika',
    description: 'چیپس‌های ترد با ادویه‌های مخصوص و فلفل قرمز؛ برای کسانی که طعم‌های تند و آتشین را دوست دارند.',
  },
  'chips-cheese': {
    slug: 'chips-cheese',
    description: 'چیپس‌های خوش‌عطر با پودر پنیر چدار و طعمی ملایم و دلچسب؛ میان‌وعده‌ای محبوب برای تمام سنین.',
  },
  'cheese-puffs': {
    slug: 'cheese-puffs',
    description: 'پفک‌های حجیم و سبک با پودر پنیر واقعی؛ میان‌وعده‌ای که انگشت‌هایت را هم خوشحال می‌کند.',
  },
  'puffs-salt': {
    slug: 'puffs-salt',
    description: 'پفک‌های ترد و پفکی با طعم کلاسیک نمک؛ سبک، خوش‌خوراک و مناسب برای هر لحظه از روز.',
  },
  'puffs-ketchup': {
    slug: 'puffs-ketchup',
    description: 'پفک‌های خوش‌رنگ با چاشنی گوجه‌فرنگی و طعمی ترش و شیرین؛ ترکیبی متفاوت و خوشمزه برای عاشقان کچاپ.',
  },
  'puffs-chili': {
    slug: 'puffs-chili',
    description: 'پفک‌های حجیم با ادویه‌های تند و فلفل قرمز؛ طعمی آتشین که تا آخرین ذره ادامه دارد.',
  },
  'dark-chocolate': {
    slug: 'dark-chocolate',
    description: 'شکلات تلخ ۷۰٪ با کاکائوی اصیل و طعمی عمیق و مخملی؛ انتخابی شیک برای لحظه‌های آرام.',
  },
  'milk-chocolate': {
    slug: 'milk-chocolate',
    description: 'شکلات شیری لطیف با مغز فندق کامل و برشته؛ ترکیبی که هیچ‌وقت از مد نمی‌افتد.',
  },
  wafer: {
    slug: 'wafer',
    description: 'ویفرهای چندلایه و ترد با کرم شکلاتی فراوان؛ سبک، خوش‌عطر و مناسب برای هر ساعت از روز.',
  },
  'mixed-nuts': {
    slug: 'mixed-nuts',
    description: 'مخلوطی از بادام، پسته، بادام هندی و گردو با رست و نمک ملایم؛ انرژی طبیعی برای روزهای پرمشغله.',
  },
  peanuts: {
    slug: 'peanuts',
    description: 'بادام زمینی درشت و تازه، رست‌شده با نمک دریایی؛ کرانچی بی‌نظیر برای تماشای فیلم و دورهمی.',
  },
  'orange-soda': {
    slug: 'orange-soda',
    description: 'نوشابه گازدار خنک با عطر و طعم پرتقال؛ حباب‌هایی که حال آدم را خوب می‌کنند.',
  },
  'pomegranate-juice': {
    slug: 'pomegranate-juice',
    description: 'آب انار طبیعی و گرفته‌شده از انارهای رسیده با طعمی ترش و شیرین؛ سرشار از آنتی‌اکسیدان.',
  },
  popcorn: {
    slug: 'popcorn',
    description: 'پاپ‌کورن تازه و پفکی با روکش کره و شکلات؛ شیرینی سبک و دلچسب برای شب‌های فیلم.',
  },
  lavashak: {
    slug: 'lavashak',
    description: 'لواشک آلو با طعم اصیل خانگی، ترشی حساب‌شده و بافتی نرم؛ خاطره‌ای که با هر لقمه زنده می‌شود.',
  },
};

export const UTILITY_HIGHLIGHTS = ['تازه و دست‌چین‌شده', 'بسته‌بندی بهداشتی', 'ارسال رایگان به سراسر کشور'];

/** Extracts the art slug from image_url like «/media/products/chips-salt.svg». */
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
  const category = product.category ? `دستهٔ ${product.category}` : 'تنقلات';
  return `${product.name} از ${category}، دست‌چین‌شده و آمادهٔ ارسال به سراسر کشور.`;
}

/**
 * Real image files are served from the database: `/media/products/<slug>.svg`, admin uploads under
 * `/media/uploads/...` or `/uploads/...`, plus absolute/data URLs. Any root-relative `/...` path is an
 * actual `<img>` source; only products with no image fall back to the inline `PackShot`.
 */
export function isUploadedImage(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return false;
  const url = imageUrl.trim();
  return url.startsWith('/') || /^https?:\/\//i.test(url) || url.startsWith('data:');
}
