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

/** Convert Latin digits in a string to Persian digits. */
export function toPersianDigits(value: string | number): string {
  return String(value).replace(/\d/g, (digit) => FA_DIGITS[Number(digit)]);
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

const SHIPPING_STATUS_LABELS: Record<string, string> = {
  unfulfilled: 'در انتظار آماده‌سازی',
  processing: 'در حال آماده‌سازی',
  shipped: 'ارسال‌شده',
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
