import type {
  ApiErrorBody,
  CheckoutIn,
  LoginRequest,
  OrderOut,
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
  let detail = `Request failed with status ${res.status}`;
  let code = `http_${res.status}`;
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>;
    if (typeof body.detail === "string") detail = body.detail;
    else if (Object.keys(body).length > 0) detail = JSON.stringify(body);
    if (typeof body.code === "string") code = body.code;
  } catch {
    // Non-JSON error body — keep the fallback message.
  }
  return new ApiError(res.status, detail, code);
}

async function request<T>(path: string, init?: RequestInit, retried = false): Promise<T> {
  const res = await fetch(path, { credentials: "include", ...init });
  if (res.status === 401 && !retried && !NO_RETRY_401.has(path)) {
    // Access token expired — rotate via refresh cookie, then retry once.
    if (await tryRefresh()) return request<T>(path, init, true);
  }
  if (!res.ok) throw await toApiError(res);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

function jsonInit(body: unknown, method: "POST" | "PUT" = "POST"): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

export const authApi = {
  register: (body: RegisterRequest) => request<UserOut>("/api/auth/register", jsonInit(body)),
  login: (body: LoginRequest) => request<UserOut>("/api/auth/login", jsonInit(body)),
  refresh: () => request<UserOut>("/api/auth/refresh", { method: "POST" }),
  logout: () => request<void>("/api/auth/logout", { method: "POST" }),
};

export const userApi = {
  me: () => request<UserOut>("/api/users/me"),
  list: () => request<UserOut[]>("/api/users"),
};

export const productApi = {
  list: () => request<ProductOut[]>("/api/products"),
  get: (id: number) => request<ProductOut>(`/api/products/${id}`),
  create: (body: ProductIn) => request<ProductOut>("/api/products", jsonInit(body)),
  update: (id: number, body: ProductUpdate) =>
    request<ProductOut>(`/api/products/${id}`, jsonInit(body, "PUT")),
  remove: (id: number) => request<void>(`/api/products/${id}`, { method: "DELETE" }),
};

export const orderApi = {
  checkout: (body: CheckoutIn) => request<OrderOut>("/api/orders", jsonInit(body)),
  mine: () => request<OrderOut[]>("/api/orders/me"),
  listAll: () => request<OrderOut[]>("/api/orders"),
  get: (id: number) => request<OrderOut>(`/api/orders/${id}`),
  changeStatus: (id: number, status: StatusChange["status"]) =>
    request<OrderOut>(`/api/orders/${id}/status`, jsonInit({ status })),
};
