import { render, screen } from "@testing-library/react";
import CheckoutPage from "@/app/checkout/page";
import MyOrdersPage from "@/app/orders/me/page";
import { Providers } from "@/providers";
import { ApiError } from "@/api/client";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

const api = vi.hoisted(() => ({ me: vi.fn(), list: vi.fn(), mine: vi.fn() }));
vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>();
  return { ...actual, userApi: { me: api.me }, productApi: { list: api.list }, orderApi: { mine: api.mine } };
});

beforeEach(() => {
  vi.clearAllMocks();
  // No valid session — the pages must redirect to /login.
  api.me.mockRejectedValue(new ApiError(401, "Unauthorized", "unauthorized"));
  api.list.mockResolvedValue([]);
  api.mine.mockResolvedValue([]);
});

describe("protected routes", () => {
  it("redirects /checkout to /login when logged out", async () => {
    render(<Providers><CheckoutPage /></Providers>);

    expect(await screen.findByText(/signed in/i)).toBeInTheDocument();
    expect(nav.replace).toHaveBeenCalledWith("/login");
  });

  it("redirects /orders/me to /login when logged out", async () => {
    render(<Providers><MyOrdersPage /></Providers>);

    expect(await screen.findByText(/signed in/i)).toBeInTheDocument();
    expect(nav.replace).toHaveBeenCalledWith("/login");
  });
});
