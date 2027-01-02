import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CartPage from "@/app/cart/page";
import { Providers } from "@/providers";
import { useCart } from "@/cart/CartProvider";
import type { ProductOut } from "@/api/types";

const api = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>();
  return { ...actual, productApi: { list: api.list } };
});

const products: ProductOut[] = [
  { id: 1, name: "Widget", description: "", price_cents: 999, stock_qty: 10 },
  { id: 2, name: "Gadget", description: "", price_cents: 500, stock_qty: 3 },
];

function seedCart(lines: { product_id: number; qty: number }[]) {
  localStorage.setItem("cart", JSON.stringify(lines));
}

beforeEach(() => {
  vi.clearAllMocks();
  api.list.mockResolvedValue({ items: products, total: products.length });
});

describe("cart page", () => {
  it("shows line and grand totals from product prices", async () => {
    seedCart([{ product_id: 1, qty: 2 }, { product_id: 2, qty: 1 }]);

    render(<Providers><CartPage /></Providers>);

    expect(await screen.findByText("$19.98")).toBeInTheDocument(); // Widget line total
    // qty 1: unit price and line total both render $5.00 — scope to the line-total element
    expect(screen.getByText("$5.00", { selector: '[aria-label="Gadget line total"]' })).toBeInTheDocument();
    expect(screen.getByText("$24.98")).toBeInTheDocument(); // grand total
  });

  it("updates quantity with the increase/decrease buttons; decreasing at qty 1 removes the line", async () => {
    seedCart([{ product_id: 1, qty: 1 }]);

    render(<Providers><CartPage /></Providers>);

    await userEvent.click(await screen.findByRole("button", { name: /increase widget quantity/i }));
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getAllByText("$19.98").length).toBe(2); // line total + grand total

    await userEvent.click(screen.getByRole("button", { name: /decrease widget quantity/i }));
    expect(screen.getByText("1")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /decrease widget quantity/i }));
    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it("removes a line with the Remove button and re-totals the rest", async () => {
    seedCart([{ product_id: 1, qty: 1 }, { product_id: 2, qty: 1 }]);

    render(<Providers><CartPage /></Providers>);

    await userEvent.click(await screen.findByRole("button", { name: /remove widget from cart/i }));

    expect(screen.queryByText("Widget")).not.toBeInTheDocument();
    // unit price, line total and grand total all render $5.00 — scope to the grand total
    expect(screen.getByText("$5.00", { selector: '[aria-label="Cart total"]' })).toBeInTheDocument();
  });
});

describe("cart add", () => {
  function AddHarness() {
    const { add } = useCart();
    return <button onClick={() => add(1, 10)}>add-widget</button>;
  }

  it("merges repeated adds of the same product into one line", async () => {
    render(<Providers><AddHarness /></Providers>);

    await userEvent.click(screen.getByText("add-widget"));
    await userEvent.click(screen.getByText("add-widget"));

    expect(JSON.parse(localStorage.getItem("cart") ?? "[]")).toEqual([{ product_id: 1, qty: 2 }]);
  });
});
