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
  'cheese-puffs': {
    slug: 'cheese-puffs',
    description: 'پفک‌های حجیم و سبک با پودر پنیر واقعی؛ میان‌وعده‌ای که انگشت‌هایت را هم خوشحال می‌کند.',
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

export const UTILITY_HIGHLIGHTS = ['تازه و دست‌چین‌شده', 'بسته‌بندی بهداشتی', 'ارسال سریع به سراسر کشور'];

/** Extracts the art slug from image_url like «/products/chips-salt.svg». */
export function getImageSlug(imageUrl: string | null | undefined): string | null {
  if (!imageUrl) return null;
  const match = /\/products\/([\w-]+)\.(?:svg|png|jpe?g|webp|avif)/i.exec(imageUrl);
  return match ? match[1] : null;
}

export function getProductDescription(product: Product): string {
  const fromBackend = product.description?.trim();
  if (fromBackend) return fromBackend;
  const slug = getImageSlug(product.image_url);
  if (slug && CATALOG[slug]) return CATALOG[slug].description;
  const category = product.category ? `دستهٔ ${product.category}` : 'تنقلات';
  return `${product.name} از ${category}، دست‌چین‌شده و آمادهٔ ارسال به سراسر کشور.`;
}

/** Uploaded product photos are served from `/uploads/...`; the built-in art uses `/products/<slug>.svg`. */
export function isUploadedImage(imageUrl: string | null | undefined): boolean {
  if (!imageUrl) return false;
  return /^\/uploads\//.test(imageUrl) || /^https?:\/\//.test(imageUrl) || imageUrl.startsWith('data:');
}
