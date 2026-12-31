const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

const numberFormatter = new Intl.NumberFormat('fa-IR');

/** 25000 -> «۲۵٬۰۰۰» */
export function faNumber(value: number): string {
  return numberFormatter.format(value);
}

/** 25000 -> «۲۵٬۰۰۰ تومان» */
export function toman(value: number): string {
  return `${faNumber(value)} تومان`;
}

/** 5000 -> «۵ کیلوگرم» · 450 -> «۴۵۰ گرم» */
export function formatWeight(grams: number | null | undefined): string {
  if (!grams || grams <= 0) return '';
  if (grams >= 1000) {
    const kg = grams / 1000;
    const rounded = Number.isInteger(kg) ? kg : Number(kg.toFixed(2));
    return `${faNumber(rounded)} کیلوگرم`;
  }
  return `${faNumber(grams)} گرم`;
}

export type PackagingKind = 'carton' | 'bag' | 'other';

export interface PackagingInfo {
  kind: PackagingKind;
  label: string;
}

/** Classifies the packaging label so cards can show carton vs. bag clearly. */
export function packagingInfo(packaging: string | null | undefined): PackagingInfo {
  const label = (packaging ?? '').replace(/\s+/g, ' ').trim();
  if (!label) return { kind: 'other', label: '' };
  if (/کارتن|جعبه/.test(label)) return { kind: 'carton', label };
  if (/کیسه|پاکت|ساک/.test(label)) return { kind: 'bag', label };
  return { kind: 'other', label };
}

/** Convert Latin digits in a string to Persian digits. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)] ?? digit);
}

/** Convert Persian/Arabic digits to Latin digits (for phone numbers, etc.). */
export function toEnglishDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(FA_DIGITS.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(AR_DIGITS.indexOf(digit)));
}

/** Normalizes an Iranian mobile number to «09xxxxxxxxx». */
export function normalizePhone(value: string): string {
  let phone = toEnglishDigits(value).replace(/[\s\-()]/g, '');
  if (phone.startsWith('+98')) phone = `0${phone.slice(3)}`;
  else if (phone.startsWith('0098')) phone = `0${phone.slice(4)}`;
  else if (phone.startsWith('98') && phone.length === 12) phone = `0${phone.slice(2)}`;
  return phone;
}

/** Parses a backend timestamp (UTC) into a Date. */
export function parseBackendDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  let raw = value.trim();
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(raw)) raw = raw.replace(' ', 'T');
  if (!/[zZ]|[+-]\d{2}:?\d{2}$/.test(raw)) raw += 'Z';
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

const jalaliDate = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});

const jalaliDateTime = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

const jalaliTime = new Intl.DateTimeFormat('fa-IR', {
  hour: '2-digit',
  minute: '2-digit',
});

/** Formats a backend timestamp as a Persian (Jalali) date. */
export function formatJalali(value: string | null | undefined, withTime = false): string {
  const date = parseBackendDate(value);
  if (!date) return '—';
  return withTime ? jalaliDateTime.format(date) : jalaliDate.format(date);
}

export function formatJalaliTime(value: string | null | undefined): string {
  const date = parseBackendDate(value);
  if (!date) return '—';
  return jalaliTime.format(date);
}

/** YYYY-MM-DD key in local time for grouping by day. */
export function localDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: 'در انتظار پرداخت',
  paid: 'پرداخت‌شده',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  created: 'ایجادشده',
  pending: 'در انتظار پرداخت',
  verifying: 'در حال تأیید',
  verification_pending: 'در انتظار تأیید مجدد',
  request_unknown: 'وضعیت نامشخص',
  paid: 'پرداخت‌شده',
  failed: 'ناموفق',
  canceled: 'لغوشده',
};

// Admin-only shipping labels (customer views never call this — they cap the lifecycle at «confirmed»).
const SHIPPING_STATUS_LABELS: Record<string, string> = {
  unfulfilled: 'در انتظار برای تایید',
  processing: 'سفارش تایید شد منتظر تحویل باشید',
  shipped: 'ارسال شد',
};

export function orderStatusLabel(status: string): string {
  return ORDER_STATUS_LABELS[status] ?? status;
}

export function paymentStatusLabel(status: string): string {
  return PAYMENT_STATUS_LABELS[status] ?? status;
}

export function shippingStatusLabel(status: string): string {
  return SHIPPING_STATUS_LABELS[status] ?? status;
}

export type OrderLifecycleKey = 'unpaid' | 'awaiting_confirmation' | 'confirmed';

export interface OrderLifecycle {
  key: OrderLifecycleKey;
  /** Customer-facing headline for the current stage. */
  label: string;
  /** Short helper sentence under the headline. */
  hint: string;
  /** Zero-based index of the active stage in the 3-step progress bar. */
  step: number;
}

/**
 * Resolves the customer-facing order lifecycle from backend fields:
 * unpaid → paid (awaiting admin confirmation) → confirmed (awaiting delivery).
 * Admin confirmation moves shipping_status from «unfulfilled» to «processing».
 * Later fulfilment states (e.g. «shipped») remain capped at «confirmed» for customers.
 */
export function orderLifecycle(
  status: string | null | undefined,
  shippingStatus: string | null | undefined,
  paymentStatus?: string | null,
): OrderLifecycle {
  const paid = status === 'paid' || paymentStatus === 'paid';
  if (!paid) {
    return {
      key: 'unpaid',
      label: 'در انتظار پرداخت',
      hint: 'پس از پرداخت، سفارش برای بررسی و تایید فروشگاه ارسال می‌شود.',
      step: 0,
    };
  }
  if (shippingStatus === 'processing' || shippingStatus === 'shipped') {
    return {
      key: 'confirmed',
      label: 'سفارش تایید شد منتظر تحویل باشید',
      hint: 'سفارش شما توسط فروشگاه تایید شد و به‌زودی برای شما ارسال می‌شود.',
      step: 2,
    };
  }
  return {
    key: 'awaiting_confirmation',
    label: 'در انتظار برای تایید',
    hint: 'پرداخت شما با موفقیت ثبت شد؛ سفارش در صف بررسی و تایید فروشگاه است.',
    step: 1,
  };
}

export const ORDER_LIFECYCLE_STEPS: Array<{ key: Exclude<OrderLifecycleKey, 'unpaid'> | 'payment'; label: string }> = [
  { key: 'payment', label: 'ثبت سفارش و پرداخت' },
  { key: 'awaiting_confirmation', label: 'در انتظار برای تایید' },
  { key: 'confirmed', label: 'سفارش تایید شد منتظر تحویل باشید' },
];
