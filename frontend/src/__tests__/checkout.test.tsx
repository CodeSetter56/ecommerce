import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CheckoutPage from "@/app/checkout/page";
import { Providers } from "@/providers";
import { ApiError } from "@/api/client";
import type { OrderOut, ProductOut, UserOut } from "@/api/types";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

const api = vi.hoisted(() => ({ me: vi.fn(), list: vi.fn(), checkout: vi.fn() }));
vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>();
  return { ...actual, userApi: { me: api.me }, productApi: { list: api.list }, orderApi: { checkout: api.checkout } };
});

const buyer: UserOut = { id: "u-1", username: "buyer", email: "buyer@example.com", role: "buyer" };
const products: ProductOut[] = [
  { id: 1, name: "Widget", description: "", price_cents: 999, stock_qty: 10 },
  { id: 2, name: "Gadget", description: "", price_cents: 500, stock_qty: 3 },
];

function seedCart(lines: { product_id: number; qty: number }[]) {
  localStorage.setItem("cart", JSON.stringify(lines));
}

beforeEach(() => {
  vi.clearAllMocks();
  // Logged-in session — no redirect for these tests.
  api.me.mockResolvedValue(buyer);
  api.list.mockResolvedValue({ items: products, total: products.length });
});

describe("checkout submit", () => {
  it("places the order, clears the cart and navigates to /orders/me", async () => {
    seedCart([{ product_id: 1, qty: 2 }, { product_id: 2, qty: 1 }]);
    const order: OrderOut = {
      id: 7,
      user_id: buyer.id,
      status: "pending",
      total_cents: 2498,
      items: [
        { product_id: 1, qty: 2, unit_price_cents: 999 },
        { product_id: 2, qty: 1, unit_price_cents: 500 },
      ],
    };
    api.checkout.mockResolvedValue({ data: order, message: "Order placed" });

    render(<Providers><CheckoutPage /></Providers>);

    await userEvent.click(await screen.findByRole("button", { name: /place order/i }));

    // Re-render after clear() proves the mutation succeeded.
    expect(await screen.findByText(/nothing to check out/i)).toBeInTheDocument();
    expect(api.checkout).toHaveBeenCalledWith({ items: [{ product_id: 1, qty: 2 }, { product_id: 2, qty: 1 }] });
    expect(nav.push).toHaveBeenCalledWith("/orders/me");
    await waitFor(() => expect(localStorage.getItem("cart")).toBe("[]"));
  });

  it("shows the API error message when checkout fails", async () => {
    seedCart([{ product_id: 1, qty: 2 }]);
    api.checkout.mockRejectedValue(new ApiError(409, "Insufficient stock for Widget", "insufficient_stock"));

    render(<Providers><CheckoutPage /></Providers>);

    await userEvent.click(await screen.findByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Insufficient stock for Widget");
  });
});
