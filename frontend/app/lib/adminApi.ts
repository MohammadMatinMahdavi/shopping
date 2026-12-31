import { toEnglishDigits } from './format';

/* -------------------------------------------------------------------------- */
/*                                   types                                    */
/* -------------------------------------------------------------------------- */

export type AdminErrorKind = 'auth' | 'network' | 'validation' | 'csrf' | 'server' | 'notfound';

export class AdminError extends Error {
  status: number;
  kind: AdminErrorKind;
  errors: Record<string, string>;

  constructor(message: string, status: number, kind: AdminErrorKind, errors: Record<string, string> = {}) {
    super(message);
    this.name = 'AdminError';
    this.status = status;
    this.kind = kind;
    this.errors = errors;
  }
}

export interface AdminAlert {
  type: 'success' | 'danger' | 'warning' | 'info' | string;
  text: string;
}

export interface AdminProduct {
  id: number;
  name: string;
  imageUrl: string | null;
  price: number;
  effectivePrice: number;
  discountPercent: number;
  stock: number;
  lowStockThreshold: number;
  category: string | null;
  weightGrams: number | null;
  packaging: string | null;
  flavors: string[];
  isActive: boolean;
}

function parseFlavorList(raw: string): string[] {
  return raw
    .split(/[\n,،]+/)
    .map((item) => item.replace(/\s+/g, ' ').trim())
    .filter((item, index, list) => item.length > 0 && list.indexOf(item) === index);
}

export interface AdminOrder {
  id: number;
  userId: number | null;
  status: string;
  shippingStatus: string;
  trackingCode: string | null;
  shippedAt: string | null;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  total: number;
  recipientName: string;
  recipientPhone: string;
}

export interface AdminPayment {
  id: number;
  orderId: number;
  amountRial: number;
  status: string;
  environment: string;
  authority: string | null;
  refId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  verifiedAt: string | null;
}

export interface AdminUser {
  id: number;
  name: string;
  phone: string;
  createdAt: string | null;
}

export interface AdminSettings {
  shippingFee: number;
  minOrderAmount: number;
  supportPhone: string;
  announcementText: string;
  announcementEnabled: boolean;
}

export interface AdminOrderItem {
  productId: number | null;
  productName: string;
  flavor: string | null;
  quantity: number;
  baseUnitPrice: number | null;
  discountPercent: number;
  unitPrice: number | null;
  lineTotal: number | null;
}

export interface AdminOrderPayment {
  id: number;
  status: string;
  amountRial: number;
  environment: string;
  authority: string | null;
  refId: string | null;
}

export interface AdminOrderDetails {
  id: number;
  status: string;
  shippingStatus: string;
  userId: number | null;
  recipientName: string;
  recipientPhone: string;
  shippingAddress: string;
  subtotal: number | null;
  discountTotal: number | null;
  shippingFee: number | null;
  total: number | null;
  trackingCode: string | null;
  shippedAt: string | null;
  items: AdminOrderItem[];
  payments: AdminOrderPayment[];
  shippingAction: 'processing' | 'shipped' | null;
  shippingCsrf: string | null;
  shippingNotice: AdminAlert | null;
  flashes: AdminAlert[];
}

export interface ProductFormValues {
  name: string;
  description: string;
  price: string;
  discount_percent: string;
  stock: string;
  low_stock_threshold: string;
  category: string;
  weight_grams: string;
  packaging: string;
  flavors: string;
  is_active: boolean;
  image_url: string;
}

export interface ProductFormData {
  csrfToken: string;
  values: ProductFormValues;
  fieldErrors: Record<string, string>;
  alerts: AdminAlert[];
}

export interface ProductSaveInput extends ProductFormValues {}

export interface SettingsSaveInput {
  shipping_fee: string;
  min_order_amount: string;
  support_phone: string;
  announcement_text: string;
  announcement_enabled: boolean;
}

export interface SaveResult {
  ok: boolean;
  message: string;
  fieldErrors: Record<string, string>;
  alerts: AdminAlert[];
}

export const ADMIN_NEEDS_REVIEW_STATUSES = ['created', 'verifying', 'verification_pending', 'request_unknown'] as const;

/* -------------------------------------------------------------------------- */
/*                              auth / transport                              */
/* -------------------------------------------------------------------------- */

const TOKEN_KEY = 'snack-shop:admin-token:v2';

let authToken: string | null = null;
let cachedCsrf: string | null = null;

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function loadAdminToken(): string | null {
  authToken = readStoredToken();
  return authToken;
}

export function isAdminAuthed(): boolean {
  if (!authToken) authToken = readStoredToken();
  return !!authToken;
}

function encodeBasic(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

export function clearAdminToken(): void {
  authToken = null;
  cachedCsrf = null;
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export async function adminLogin(password: string): Promise<void> {
  const candidate = encodeBasic('admin', password);
  const previous = authToken;
  authToken = candidate;
  cachedCsrf = null;
  try {
    const { doc } = await fetchHtml('/admin/product/new/');
    const hasForm = !!doc.querySelector('input[name="csrf_token"]');
    if (!hasForm) throw new AdminError('ورود ناموفق بود. دوباره تلاش کن.', 401, 'auth');
  } catch (error) {
    authToken = previous;
    throw error;
  }
  try {
    sessionStorage.setItem(TOKEN_KEY, candidate);
  } catch {
    /* ignore */
  }
}

export function adminLogout(): void {
  clearAdminToken();
}

async function fetchHtml(path: string, init?: RequestInit): Promise<{ html: string; res: Response; doc: Document }> {
  let res: Response;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 20000);
  try {
    res = await fetch(path, {
      ...init,
      credentials: 'include',
      signal: controller.signal,
      headers: {
        ...(authToken ? { Authorization: `Basic ${authToken}` } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new AdminError('ارتباط با سرور برقرار نشد. مطمئن شو بک‌اند در حال اجراست.', 0, 'network');
  } finally {
    window.clearTimeout(timer);
  }

  let html = '';
  try {
    html = await res.text();
  } catch {
    html = '';
  }

  if (res.status === 401) {
    throw new AdminError('نشست مدیریت معتبر نیست. لطفاً دوباره وارد شو.', 401, 'auth');
  }
  if (!res.ok) {
    if (res.status === 400 && /csrf/i.test(html)) {
      throw new AdminError('اعتبار امنیتی فرم منقضی شده؛ دوباره تلاش کن.', 400, 'csrf');
    }
    throw new AdminError(`خطای غیرمنتظره از سرور (کد ${res.status}).`, res.status, 'server');
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  return { html, res, doc };
}

async function fetchCsrfToken(force = false): Promise<string> {
  if (cachedCsrf && !force) return cachedCsrf;
  const { doc } = await fetchHtml('/admin/product/new/');
  const token = doc.querySelector<HTMLInputElement>('input[name="csrf_token"]')?.value ?? '';
  if (!token) throw new AdminError('توکن امنیتی فرم دریافت نشد. دوباره تلاش کن.', 500, 'server');
  cachedCsrf = token;
  return token;
}

async function postForm(
  path: string,
  formData: FormData,
  retryOnCsrf = true,
): Promise<{ html: string; res: Response; doc: Document }> {
  try {
    return await fetchHtml(path, { method: 'POST', body: formData });
  } catch (error) {
    if (retryOnCsrf && error instanceof AdminError && error.kind === 'csrf') {
      cachedCsrf = null;
      const fresh = await fetchCsrfToken(true);
      const retry = new FormData();
      formData.forEach((value, key) => {
        if (key === 'csrf_token') retry.append('csrf_token', fresh);
        else retry.append(key, value);
      });
      return fetchHtml(path, { method: 'POST', body: retry });
    }
    throw error;
  }
}

/* -------------------------------------------------------------------------- */
/*                                html helpers                                */
/* -------------------------------------------------------------------------- */

function clean(value: string | null | undefined): string {
  return (value ?? '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function intFrom(value: string | null | undefined): number | null {
  const digits = toEnglishDigits(value ?? '').replace(/[^\d-]/g, '');
  if (!digits || digits === '-') return null;
  const parsed = Number(digits);
  return Number.isFinite(parsed) ? parsed : null;
}

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function faDigits(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

function nullIfDash(value: string): string | null {
  const text = clean(value);
  return !text || text === '—' || text === '-' ? null : text;
}

function collectAlerts(scope: ParentNode): AdminAlert[] {
  return Array.from(scope.querySelectorAll('.alert'))
    .map((el) => {
      const cls = el.className;
      const type = cls.includes('alert-success')
        ? 'success'
        : cls.includes('alert-danger')
          ? 'danger'
          : cls.includes('alert-warning')
            ? 'warning'
            : 'info';
      // Flask-Admin alerts include a dismiss button («×») whose text must not leak into the message.
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.close, button, [data-dismiss]').forEach((node) => node.remove());
      return { type, text: clean(clone.textContent) };
    })
    .filter((alert) => !!alert.text);
}

function parseFieldErrors(doc: Document): Record<string, string> {
  const errors: Record<string, string> = {};
  doc.querySelectorAll('.form-group').forEach((group) => {
    const feedback = group.querySelector('.invalid-feedback');
    const control = group.querySelector('.is-invalid, [aria-invalid="true"]');
    if (!feedback && !control) return;
    const key =
      control?.getAttribute('name') ||
      control?.getAttribute('id') ||
      group.querySelector('label[for]')?.getAttribute('for') ||
      '';
    if (!key) return;
    const items = Array.from(feedback?.querySelectorAll('li') ?? [])
      .map((el) => clean(el.textContent))
      .filter(Boolean);
    const message = items.length > 0 ? items.join(' ') : clean(feedback?.textContent);
    if (message) errors[key] = message;
  });
  return errors;
}

function translateAlert(text: string): string {
  const lower = text.toLowerCase();
  if (lower.includes('successfully created')) return 'محصول با موفقیت ایجاد شد.';
  if (lower.includes('successfully updated')) return 'اطلاعات با موفقیت به‌روزرسانی شد.';
  if (lower.includes('failed to create') || lower.includes('failed to update')) {
    return 'ذخیرهٔ اطلاعات ناموفق بود؛ خطاهای فرم را بررسی کن.';
  }
  return text;
}

function fieldValue(doc: Document, name: string): string {
  const el = doc.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(`[name="${name}"]`);
  return el ? el.value ?? '' : '';
}

function textareaValue(doc: Document, name: string): string {
  const el = doc.querySelector<HTMLTextAreaElement>(`textarea[name="${name}"]`);
  if (!el) return '';
  const raw = el.textContent ?? '';
  return raw || el.value || '';
}

/* -------------------------------------------------------------------------- */
/*                              list scraping                                 */
/* -------------------------------------------------------------------------- */

function parseListTable(doc: Document): Array<Record<string, string>> {
  const table = doc.querySelector('table.model-list');
  if (!table) return [];
  const rows: Array<Record<string, string>> = [];
  table.querySelectorAll('tr').forEach((tr) => {
    const cells = Array.from(tr.children).filter(
      (el): el is HTMLTableCellElement => el.tagName === 'TD',
    );
    if (cells.length === 0) return;
    const row: Record<string, string> = {};
    for (const cell of cells) {
      const cls = Array.from(cell.classList).find((name) => name.startsWith('col-'));
      if (!cls) continue;
      const key = cls.slice(4);
      if (key === 'image_url') {
        row[key] = cell.querySelector('img')?.getAttribute('src') ?? '';
        continue;
      }
      if (key === 'is_active') {
        const title = cell.querySelector('[title]')?.getAttribute('title') ?? '';
        row[key] = /true/i.test(title) ? 'true' : 'false';
        continue;
      }
      row[key] = clean(cell.textContent);
    }
    rows.push(row);
  });
  return rows;
}

const PAGE_SIZE = 20;

async function fetchAllPages(basePath: string): Promise<Array<Record<string, string>>> {
  const rows: Array<Record<string, string>> = [];
  const seen = new Set<string>();
  for (let page = 0; page < 60; page += 1) {
    const { doc } = await fetchHtml(`${basePath}?page=${page}`);
    const pageRows = parseListTable(doc);
    if (pageRows.length === 0) break;
    let added = 0;
    for (const row of pageRows) {
      const key = row.id ?? JSON.stringify(row);
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push(row);
      added += 1;
    }
    if (pageRows.length < PAGE_SIZE || added === 0) break;
  }
  return rows;
}

/* --------------------------------- products -------------------------------- */

export async function adminFetchProducts(): Promise<AdminProduct[]> {
  const rows = await fetchAllPages('/admin/product/');
  const products: AdminProduct[] = [];
  for (const row of rows) {
    const id = intFrom(row.id);
    if (id === null) continue;
    const priceText = (row.price ?? '').replace(/مؤثر\s*:/, 'مؤثر:');
    const match = /([\d,]+)\s*\/\s*مؤثر:\s*([\d,]+)/.exec(priceText);
    const baseMatch = /^\s*([\d,]+)/.exec(priceText);
    const price = match ? intFrom(match[1]) ?? 0 : baseMatch ? intFrom(baseMatch[1]) ?? 0 : 0;
    const effectivePrice = match ? intFrom(match[2]) ?? price : price;
    products.push({
      id,
      name: row.name || `محصول #${faDigits(id)}`,
      imageUrl: nullIfDash(row.image_url ?? ''),
      price,
      effectivePrice,
      discountPercent: intFrom(row.discount_percent) ?? 0,
      stock: intFrom(row.stock) ?? 0,
      lowStockThreshold: intFrom(row.low_stock_threshold) ?? 0,
      category: nullIfDash(row.category ?? ''),
      weightGrams: intFrom(row.weight_grams),
      packaging: nullIfDash(row.packaging ?? ''),
      flavors: parseFlavorList(row.flavors ?? ''),
      isActive: row.is_active === 'true',
    });
  }
  return products.sort((a, b) => b.id - a.id);
}

function parseProductForm(doc: Document): ProductFormData {
  return {
    csrfToken: fieldValue(doc, 'csrf_token'),
    values: {
      name: fieldValue(doc, 'name'),
      description: fieldValue(doc, 'description'),
      price: fieldValue(doc, 'price'),
      discount_percent: fieldValue(doc, 'discount_percent'),
      stock: fieldValue(doc, 'stock'),
      low_stock_threshold: fieldValue(doc, 'low_stock_threshold'),
      category: fieldValue(doc, 'category'),
      weight_grams: fieldValue(doc, 'weight_grams'),
      packaging: fieldValue(doc, 'packaging'),
      flavors: textareaValue(doc, 'flavors'),
      is_active: !!doc.querySelector<HTMLInputElement>('input[name="is_active"]')?.checked,
      image_url: fieldValue(doc, 'image_url'),
    },
    fieldErrors: parseFieldErrors(doc),
    alerts: collectAlerts(doc),
  };
}

export async function adminFetchProductForm(id: number | null): Promise<ProductFormData> {
  const path = id === null ? '/admin/product/new/' : `/admin/product/edit/?id=${id}`;
  const { doc } = await fetchHtml(path);
  if (!doc.querySelector('form.admin-form')) {
    throw new AdminError(
      id === null ? 'فرم افزودن محصول در دسترس نیست.' : 'محصول مورد نظر پیدا نشد.',
      404,
      'notfound',
    );
  }
  return parseProductForm(doc);
}

export async function adminSaveProduct(
  id: number | null,
  input: ProductSaveInput,
  upload: File | null,
): Promise<SaveResult> {
  let csrf = cachedCsrf ?? (await fetchCsrfToken());
  const build = (token: string): FormData => {
    const fd = new FormData();
    fd.append('csrf_token', token);
    fd.append('name', input.name.trim());
    fd.append('description', input.description);
    fd.append('price', input.price);
    fd.append('discount_percent', input.discount_percent);
    fd.append('stock', input.stock);
    fd.append('low_stock_threshold', input.low_stock_threshold);
    fd.append('category', input.category);
    fd.append('weight_grams', input.weight_grams);
    fd.append('packaging', input.packaging);
    fd.append('flavors', input.flavors);
    fd.append('image_url', input.image_url);
    if (input.is_active) fd.append('is_active', 'y');
    if (upload) fd.append('image_upload', upload, upload.name);
    return fd;
  };

  const path = id === null ? '/admin/product/new/' : `/admin/product/edit/?id=${id}`;
  const { doc } = await postForm(path, build(csrf));
  const alerts = collectAlerts(doc);
  const fieldErrors = parseFieldErrors(doc);
  const success = alerts.find((alert) => alert.type === 'success' || /successfully/i.test(alert.text));
  if (success) {
    const message = translateAlert(success.text);
    return { ok: true, message, fieldErrors: {}, alerts };
  }
  const danger = alerts.find((alert) => alert.type === 'danger');
  const token = parseProductForm(doc).csrfToken;
  if (token) csrf = token;
  return {
    ok: false,
    message: translateAlert(danger?.text ?? 'ذخیرهٔ محصول ناموفق بود. خطاهای فرم را بررسی کن.'),
    fieldErrors,
    alerts,
  };
}

/* --------------------------------- settings -------------------------------- */

export async function adminFetchSettings(): Promise<AdminSettings> {
  const { doc } = await fetchHtml('/admin/store_settings/edit/?id=1');
  if (!doc.querySelector('form.admin-form')) {
    throw new AdminError('تنظیمات فروشگاه پیدا نشد.', 404, 'notfound');
  }
  return {
    shippingFee: intFrom(fieldValue(doc, 'shipping_fee')) ?? 0,
    minOrderAmount: intFrom(fieldValue(doc, 'min_order_amount')) ?? 0,
    supportPhone: clean(fieldValue(doc, 'support_phone')),
    announcementText: clean(textareaValue(doc, 'announcement_text')),
    announcementEnabled: !!doc.querySelector<HTMLInputElement>('input[name="announcement_enabled"]')?.checked,
  };
}

export async function adminSaveSettings(input: SettingsSaveInput): Promise<SaveResult> {
  const csrf = await fetchCsrfToken();
  const fd = new FormData();
  fd.append('csrf_token', csrf);
  fd.append('shipping_fee', input.shipping_fee);
  fd.append('min_order_amount', input.min_order_amount);
  fd.append('support_phone', input.support_phone.trim());
  fd.append('announcement_text', input.announcement_text);
  if (input.announcement_enabled) fd.append('announcement_enabled', 'y');
  const { doc } = await postForm('/admin/store_settings/edit/?id=1', fd);
  const alerts = collectAlerts(doc);
  const fieldErrors = parseFieldErrors(doc);
  const success = alerts.find((alert) => alert.type === 'success' || /successfully/i.test(alert.text));
  if (success) {
    const message = /updated/i.test(success.text)
      ? 'تنظیمات فروشگاه با موفقیت ذخیره شد.'
      : translateAlert(success.text);
    return { ok: true, message, fieldErrors: {}, alerts };
  }
  const danger = alerts.find((alert) => alert.type === 'danger');
  return {
    ok: false,
    message: danger?.text ?? 'ذخیرهٔ تنظیمات ناموفق بود. خطاهای فرم را بررسی کن.',
    fieldErrors,
    alerts,
  };
}

/* ---------------------------------- orders --------------------------------- */

export async function adminFetchOrders(): Promise<AdminOrder[]> {
  const rows = await fetchAllPages('/admin/order/');
  const orders: AdminOrder[] = [];
  for (const row of rows) {
    const id = intFrom(row.id);
    if (id === null) continue;
    orders.push({
      id,
      userId: intFrom(row.user_id),
      status: row.status || 'pending',
      shippingStatus: row.shipping_status || 'unfulfilled',
      trackingCode: nullIfDash(row.tracking_code ?? ''),
      shippedAt: nullIfDash(row.shipped_at ?? ''),
      subtotal: intFrom(row.subtotal) ?? 0,
      discountTotal: intFrom(row.discount_total) ?? 0,
      shippingFee: intFrom(row.shipping_fee) ?? 0,
      total: intFrom(row.total) ?? 0,
      recipientName: clean(row.recipient_name ?? ''),
      recipientPhone: clean(row.recipient_phone ?? ''),
    });
  }
  return orders.sort((a, b) => b.id - a.id);
}

function parseOrderDetails(doc: Document): AdminOrderDetails {
  const root = doc.querySelector('div[dir="rtl"]');
  const tables = Array.from(doc.querySelectorAll('table.table-bordered'));
  const summary = new Map<string, string>();
  if (tables[0]) {
    tables[0].querySelectorAll('tr').forEach((tr) => {
      const th = tr.querySelector('th');
      const td = tr.querySelector('td');
      if (th && td) summary.set(clean(th.textContent), clean(td.textContent));
    });
  }

  const items: AdminOrderItem[] = [];
  const payments: AdminOrderPayment[] = [];
  tables.forEach((table, index) => {
    if (index === 0) return;
    const headers = Array.from(table.querySelectorAll('thead th')).map((th) => clean(th.textContent));
    const bodyRows = Array.from(table.querySelectorAll('tbody tr'));
    if (headers.some((header) => header.includes('قیمت پایه واحد'))) {
      const hasFlavorColumn = headers.some((header) => header === 'طعم' || header.includes('طعم'));
      for (const tr of bodyRows) {
        const cells = Array.from(tr.querySelectorAll('td')).map((td) => clean(td.textContent));
        if (cells.length < 6) continue;
        const nameCell = cells[0] ?? '';
        const match = /^(.*?)\s*\(#(\d+)\)\s*$/.exec(nameCell);
        const offset = hasFlavorColumn ? 1 : 0;
        items.push({
          productName: match?.[1] ?? nameCell,
          productId: match?.[2] ? Number(match[2]) : null,
          flavor: hasFlavorColumn ? nullIfDash(cells[1] ?? '') : null,
          quantity: intFrom(cells[1 + offset] ?? '') ?? 0,
          baseUnitPrice: intFrom(cells[2 + offset] ?? ''),
          discountPercent: intFrom(cells[3 + offset] ?? '') ?? 0,
          unitPrice: intFrom(cells[4 + offset] ?? ''),
          lineTotal: intFrom(cells[5 + offset] ?? ''),
        });
      }
    } else if (headers.some((header) => header.includes('Authority'))) {
      for (const tr of bodyRows) {
        const cells = Array.from(tr.querySelectorAll('td')).map((td) => clean(td.textContent));
        if (cells.length < 6) continue;
        payments.push({
          id: intFrom(cells[0] ?? '') ?? 0,
          status: cells[1] ?? '',
          amountRial: intFrom(cells[2] ?? '') ?? 0,
          environment: cells[3] ?? '',
          authority: nullIfDash(cells[4] ?? ''),
          refId: nullIfDash(cells[5] ?? ''),
        });
      }
    }
  });

  const shippingForm = doc.querySelector<HTMLFormElement>('form[action*="/order/shipping/"]');
  const actionInput = shippingForm?.querySelector<HTMLInputElement>('input[name="action"]');
  const actionValue = actionInput?.getAttribute('value') ?? actionInput?.value ?? '';
  const shippingAction: 'processing' | 'shipped' | null =
    actionValue === 'processing' || actionValue === 'shipped' ? actionValue : null;
  const shippingCsrf = shippingForm?.querySelector<HTMLInputElement>('input[name="csrf_token"]')?.value ?? null;

  const allAlerts = collectAlerts(doc);
  const rootAlerts = root ? collectAlerts(root) : [];
  const rootTexts = new Set(rootAlerts.map((alert) => alert.text));
  const flashes = allAlerts.filter((alert) => !rootTexts.has(alert.text));
  const shippingNotice = root ? collectAlerts(root)[0] ?? null : null;

  const heading = doc.querySelector('h2')?.textContent ?? '';
  const headingMatch = /#\s*(\d+)/.exec(heading);
  const id = headingMatch ? Number(headingMatch[1]) : 0;

  const get = (label: string): string | null => {
    const value = summary.get(label);
    return value === undefined ? null : nullIfDash(value);
  };
  const num = (label: string): number | null => {
    const value = summary.get(label);
    return value === undefined ? null : intFrom(value);
  };

  return {
    id,
    status: get('وضعیت پرداخت') ?? 'pending',
    shippingStatus: get('وضعیت ارسال') ?? 'unfulfilled',
    userId: num('کاربر'),
    recipientName: get('نام گیرنده') ?? '',
    recipientPhone: get('تلفن گیرنده') ?? '',
    shippingAddress: get('آدرس گیرنده') ?? '',
    subtotal: num('جمع کالاها (تومان)'),
    discountTotal: num('تخفیف (تومان)'),
    shippingFee: num('هزینهٔ بسته‌بندی (تومان)') ?? num('هزینهٔ ارسال (تومان)'),
    total: num('مبلغ نهایی (تومان)'),
    trackingCode: get('کد رهگیری'),
    shippedAt: get('زمان ارسال'),
    items,
    payments,
    shippingAction,
    shippingCsrf,
    shippingNotice,
    flashes,
  };
}

export async function adminFetchOrderDetails(orderId: number): Promise<AdminOrderDetails> {
  let result: { doc: Document };
  try {
    result = await fetchHtml(`/admin/order/details/${orderId}`);
  } catch (error) {
    if (error instanceof AdminError && error.status === 404) {
      throw new AdminError('سفارش مورد نظر پیدا نشد.', 404, 'notfound');
    }
    throw error;
  }
  const doc = result.doc;
  const details = parseOrderDetails(doc);
  if (!doc.querySelector('div[dir="rtl"]')) {
    throw new AdminError('جزئیات سفارش در دسترس نیست.', 404, 'notfound');
  }
  if (!details.id) details.id = orderId;
  return details;
}

export async function adminUpdateShipping(
  orderId: number,
  payload: { mode: 'processing'; csrfToken?: string | null } | { mode: 'shipped'; trackingCode: string; csrfToken?: string | null },
): Promise<{ ok: boolean; message: string; details: AdminOrderDetails }> {
  const token = payload.csrfToken || (await fetchCsrfToken());
  const fd = new FormData();
  fd.append('csrf_token', token);
  fd.append('action', payload.mode);
  if (payload.mode === 'shipped') fd.append('tracking_code', payload.trackingCode.trim());

  const { doc } = await postForm(`/admin/order/shipping/${orderId}`, fd);
  const details = parseOrderDetails(doc);
  if (!details.id) details.id = orderId;
  const successTexts = [
    'سفارش تایید شد و در انتظار تحویل است',
    'سفارش در حال آماده‌سازی شد',
    'ارسال سفارش ثبت شد',
  ];
  const flashes = details.flashes;
  const success =
    flashes.find((alert) => alert.type === 'success') ??
    flashes.find((alert) => successTexts.some((text) => alert.text.includes(text)));
  if (success) return { ok: true, message: success.text, details };
  const failure = flashes[0]?.text ?? 'تغییر وضعیت سفارش ناموفق بود. صفحه را دوباره بارگذاری کن.';
  return { ok: false, message: failure, details };
}

/* -------------------------------- payments --------------------------------- */

export async function adminFetchPayments(): Promise<AdminPayment[]> {
  const rows = await fetchAllPages('/admin/payment/');
  const payments: AdminPayment[] = [];
  for (const row of rows) {
    const id = intFrom(row.id);
    if (id === null) continue;
    const orderId = intFrom(row.order_id) ?? 0;
    payments.push({
      id,
      orderId,
      amountRial: intFrom(row.amount_rial) ?? 0,
      status: row.status || 'created',
      environment: row.environment || '—',
      authority: nullIfDash(row.authority ?? ''),
      refId: nullIfDash(row.ref_id ?? ''),
      createdAt: nullIfDash(row.created_at ?? ''),
      updatedAt: nullIfDash(row.updated_at ?? ''),
      verifiedAt: nullIfDash(row.verified_at ?? ''),
    });
  }
  return payments.sort((a, b) => b.id - a.id);
}

/* ---------------------------------- users ---------------------------------- */

export async function adminFetchUsers(): Promise<AdminUser[]> {
  const rows = await fetchAllPages('/admin/user/');
  const users: AdminUser[] = [];
  for (const row of rows) {
    const id = intFrom(row.id);
    if (id === null) continue;
    users.push({
      id,
      name: clean(row.name ?? '') || `کاربر #${faDigits(id)}`,
      phone: clean(row.phone ?? ''),
      createdAt: nullIfDash(row.created_at ?? ''),
    });
  }
  return users.sort((a, b) => b.id - a.id);
}
