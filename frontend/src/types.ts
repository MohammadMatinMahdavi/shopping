export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  discount_percent: number;
  effective_price: number;
  stock: number;
  category: string | null;
  weight_grams: number | null;
  image_url: string | null;
}

export interface CartLine {
  productId: number;
  quantity: number;
}

export interface QuoteItem {
  product_id: number;
  name: string;
  quantity: number;
  base_unit_price: number;
  discount_percent: number;
  unit_price: number;
  line_total: number;
}

export interface Quote {
  items: QuoteItem[];
  subtotal: number;
  discount_total: number;
  shipping_fee: number;
  min_order_amount: number;
  total: number;
}

export interface OrderResponse {
  order_id: number;
  status: string;
  shipping_status: string;
  subtotal: number;
  discount_total: number;
  shipping_fee: number;
  total: number;
}

export interface CreateOrderPayload {
  items: Array<{ product_id: number; quantity: number }>;
  recipient_name: string;
  recipient_phone: string;
  shipping_address: string;
}

export interface User {
  id: number;
  name: string;
  phone: string;
  created_at: string;
}

export interface StoreSettings {
  shipping_fee: number;
  min_order_amount: number;
  support_phone: string;
}

export interface Payment {
  id: number;
  order_id: number;
  status: string;
  amount_rial: number;
  environment: string;
  authority: string | null;
  ref_id?: number;
  created_at: string;
  updated_at: string;
  verified_at?: string;
  payment_url?: string;
}

export interface StartPaymentResponse {
  payment_id: number;
  order_id: number;
  status: string;
  amount_rial: number;
  environment: string;
  authority: string;
  payment_url: string;
}

export interface OrderPaymentResponse {
  order_id: number;
  order_status: string;
  payment: Payment | null;
}

export interface SavedOrderItem {
  productId: number;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl: string | null;
  weightGrams: number | null;
}

export interface SavedOrder {
  orderId: number;
  total: number;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  createdAt: string;
  recipientName: string;
  recipientPhone: string;
  userPhone: string;
  status: string;
  items: SavedOrderItem[];
  paymentId?: number;
  authority?: string;
  paymentStatus?: string;
  refId?: number;
}

export interface PendingPayment {
  orderId: number;
  paymentId: number | null;
  authority: string | null;
  paymentUrl?: string;
  amountRial: number;
  startedAt: string;
}

export interface CheckoutDraft {
  route: 'checkout' | 'quick' | null;
}

export interface ApiErrorData {
  error?: string;
  field?: string;
  product_id?: number;
  available_stock?: number;
  min_order_amount?: number;
  subtotal?: number;
  payment_id?: number;
  status?: string;
}

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';
export interface ToastMessage {
  id: number;
  title: string;
  description?: string;
  variant: ToastVariant;
  action?: { label: string; onClick: () => void };
}
export type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'stock' | 'discount';

export interface CategoryInfo {
  name: string;
  count: number;
}
