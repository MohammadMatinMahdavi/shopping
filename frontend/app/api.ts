import type {
  ApiErrorData,
  CreateOrderPayload,
  OrderPaymentResponse,
  OrderResponse,
  Product,
  Quote,
  ServerOrder,
  StartPaymentResponse,
  StoreSettings,
  User,
} from './types';

const BASE = '/api/v1';

export class ApiError extends Error {
  status: number;
  data: ApiErrorData;

  constructor(message: string, status: number, data: ApiErrorData = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${BASE}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init?.headers ?? {}),
      },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError('ارتباط با سرور برقرار نشد. لطفاً از فعال بودن بک‌اند مطمئن شوید.', 0);
  }

  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const data = (payload ?? {}) as ApiErrorData;
    throw new ApiError(data.error || 'خطایی غیرمنتظره رخ داد. لطفاً دوباره تلاش کنید.', response.status, data);
  }

  return payload as T;
}

/* --------------------------------- catalog -------------------------------- */
export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const data = await request<{ products: Product[] }>('/products', { signal });
  return Array.isArray(data.products) ? data.products : [];
}

export async function fetchSettings(signal?: AbortSignal): Promise<StoreSettings> {
  return request<StoreSettings>('/settings', { signal });
}

/* ---------------------------------- cart ---------------------------------- */
export function fetchQuote(
  items: Array<{ product_id: number; quantity: number }>,
  signal?: AbortSignal,
): Promise<Quote> {
  return request<Quote>('/cart/quote', {
    method: 'POST',
    body: JSON.stringify({ items }),
    signal,
  });
}

/* --------------------------------- orders --------------------------------- */
export function submitOrder(payload: CreateOrderPayload): Promise<OrderResponse> {
  return request<OrderResponse>('/orders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Signed-in customer's orders with live status, items and latest payment. */
export async function fetchMyOrders(signal?: AbortSignal): Promise<ServerOrder[]> {
  const data = await request<{ orders: ServerOrder[] }>('/orders', { signal });
  return Array.isArray(data.orders) ? data.orders : [];
}

/* ---------------------------------- auth ---------------------------------- */
export function fetchMe(signal?: AbortSignal): Promise<{ user: User }> {
  return request<{ user: User }>('/auth/me', { signal });
}

export function registerUser(payload: { name: string; phone: string; password: string }): Promise<{ user: User }> {
  return request<{ user: User }>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: { phone: string; password: string }): Promise<{ user: User }> {
  return request<{ user: User }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutUser(): Promise<{ ok: boolean }> {
  return request<{ ok: boolean }>('/auth/logout', { method: 'POST' });
}

/* -------------------------------- payments -------------------------------- */
export function startPayment(orderId: number): Promise<StartPaymentResponse> {
  return request<StartPaymentResponse>('/payments', {
    method: 'POST',
    body: JSON.stringify({ order_id: orderId }),
  });
}

export function fetchOrderPayment(orderId: number, signal?: AbortSignal): Promise<OrderPaymentResponse> {
  return request<OrderPaymentResponse>(`/orders/${orderId}/payment`, { signal });
}

/**
 * Triggers the backend's Zarinpal callback handler (which performs the
 * server-side verify call). The gateway redirects the browser to the frontend
 * callback page, which then calls this endpoint with the same query params.
 */
export function processZarinpalCallback(authority: string, status: string): Promise<{ status: string }> {
  const query = new URLSearchParams({ Authority: authority, Status: status });
  return request<{ status: string }>(`/payments/zarinpal/callback?${query.toString()}`);
}
