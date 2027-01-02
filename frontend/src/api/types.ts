// Hand-written mirrors of the backend pydantic schemas (backend/src/backend/features/*/schema.py).
// Keep in sync when a schema changes.

export type Role = "buyer" | "admin";

export interface UserOut {
  id: string; // UUID
  username: string;
  email: string;
  role: Role;
}

export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface ProductIn {
  name: string;
  description?: string;
  price_cents: number;
  stock_qty?: number;
}

/** All fields optional — the backend treats a missing field as "unchanged". */
export type ProductUpdate = Partial<ProductIn>;

export interface ProductOut {
  id: number;
  name: string;
  description: string;
  price_cents: number;
  stock_qty: number;
}

export interface OrderItemIn {
  product_id: number;
  qty: number;
}

export interface CheckoutIn {
  items: OrderItemIn[];
}

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

/** Statuses an admin may transition an order to (never back to `pending`). */
export type StatusChange = { status: Exclude<OrderStatus, "pending"> };

export interface OrderItemOut {
  product_id: number;
  qty: number;
  unit_price_cents: number;
}

export interface OrderOut {
  id: number;
  user_id: string; // UUID
  status: OrderStatus;
  total_cents: number;
  items: OrderItemOut[];
}

/** Uniform error body from the backend's global handler. */
export interface ApiErrorBody {
  detail: string;
  code: string;
}

/** Paged list envelope returned by all list endpoints (`{items, total}`). */
export interface Paged<T> {
  items: T[];
  total: number;
}

/** Envelope returned by every mutating endpoint (`{data, message}`); `message` is backend text. */
export interface Mutated<T> {
  data: T | null;
  message: string;
}
