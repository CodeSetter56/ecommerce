import type {
  ApiErrorBody,
  CheckoutIn,
  LoginRequest,
  Mutated,
  OrderOut,
  Paged,
  ProductIn,
  ProductOut,
  ProductUpdate,
  RegisterRequest,
  StatusChange,
  UserOut,
} from "./types";

/** Error for any non-2xx response; `code` mirrors the backend's uniform error body. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, detail: string, code: string) {
    super(detail);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/** The only user-facing fallback: shown when the backend sent no readable error text (network down, non-JSON body). */
export const NETWORK_ERROR = "Something went wrong. Please try again.";

/** Endpoints where a 401 is final (bad credentials / no session), not an expired access token. */
const NO_RETRY_401 = new Set(["/api/auth/login", "/api/auth/register", "/api/auth/refresh"]);

let refreshInFlight: Promise<boolean> | null = null;

/** POST /auth/refresh once; concurrent 401s share the same in-flight call. */
function tryRefresh(): Promise<boolean> {
  if (refreshInFlight === null) {
    const attempt = fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
      .then((res) => res.ok)
      .catch(() => false);
    refreshInFlight = attempt.finally(() => {
      refreshInFlight = null;
    });
  }
  return refreshInFlight;
}

async function toApiError(res: Response): Promise<ApiError> {
  let detail = NETWORK_ERROR;
  let code = `http_${res.status}`;
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>;
    if (typeof body.detail === "string") detail = body.detail;
    if (typeof body.code === "string") code = body.code;
  } catch {
    // Non-JSON error body — keep the generic fallback.
  }
  return new ApiError(res.status, detail, code);
}

async function request<T>(path: string, init?: RequestInit, retried = false): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { credentials: "include", ...init });
  } catch {
    throw new ApiError(0, NETWORK_ERROR, "network_error");
  }
  if (res.status === 401 && !retried && !NO_RETRY_401.has(path)) {
    // Access token expired — rotate via refresh cookie, then retry once.
    if (await tryRefresh()) return request<T>(path, init, true);
  }
  if (!res.ok) throw await toApiError(res);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function jsonInit(body: unknown, method: "POST" | "PUT" = "POST"): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

/** Query params for list endpoints (backend defaults: page=1, limit=20). */
export interface PageParams {
  page?: number;
  limit?: number;
}

/** Query params for /products (backend defaults: page=1, limit=20). */
export interface ProductListParams extends PageParams {
  q?: string;
  stock?: "in" | "low" | "out";
}

function pagedPath(path: string, params?: ProductListParams): string {
  if (!params) return path;
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) qs.set(key, String(value));
  }
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

/** Fetch every page of a paged list endpoint (100 items per request). */
export async function fetchAllPages<T>(fetchPage: (page: number, limit: number) => Promise<Paged<T>>): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  for (;;) {
    const res = await fetchPage(page, 100);
    items.push(...res.items);
    if (items.length >= res.total || res.items.length === 0) break;
    page += 1;
  }
  return items;
}

export const authApi = {
  register: (body: RegisterRequest) => request<Mutated<UserOut>>("/api/auth/register", jsonInit(body)),
  login: (body: LoginRequest) => request<Mutated<UserOut>>("/api/auth/login", jsonInit(body)),
  refresh: () => request<Mutated<UserOut>>("/api/auth/refresh", { method: "POST" }),
  logout: () => request<Mutated<null>>("/api/auth/logout", { method: "POST" }),
};

export const userApi = {
  me: () => request<UserOut>("/api/users/me"),
  list: (params?: PageParams) => request<Paged<UserOut>>(pagedPath("/api/users", params)),
};

export const productApi = {
  list: (params?: ProductListParams) => request<Paged<ProductOut>>(pagedPath("/api/products", params)),
  get: (id: number) => request<ProductOut>(`/api/products/${id}`),
  create: (body: ProductIn) => request<Mutated<ProductOut>>("/api/products", jsonInit(body)),
  update: (id: number, body: ProductUpdate) =>
    request<Mutated<ProductOut>>(`/api/products/${id}`, jsonInit(body, "PUT")),
  remove: (id: number) => request<Mutated<null>>(`/api/products/${id}`, { method: "DELETE" }),
};

export const orderApi = {
  checkout: (body: CheckoutIn) => request<Mutated<OrderOut>>("/api/orders", jsonInit(body)),
  mine: (params?: PageParams) => request<Paged<OrderOut>>(pagedPath("/api/orders/me", params)),
  listAll: (params?: PageParams) => request<Paged<OrderOut>>(pagedPath("/api/orders", params)),
  get: (id: number) => request<OrderOut>(`/api/orders/${id}`),
  changeStatus: (id: number, status: StatusChange["status"]) =>
    request<Mutated<OrderOut>>(`/api/orders/${id}/status`, jsonInit({ status })),
};
