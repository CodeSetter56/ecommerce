import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Providers } from "@/providers";
import { Catalog, CATALOG_PAGE_SIZE } from "@/components/catalog";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { productsToCsv } from "@/lib/csv";

const nav = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));
vi.mock("@/api/client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/api/client")>()),
  userApi: { me: vi.fn().mockReturnValue(new Promise(() => {})) },
}));

const products = Array.from({ length: 14 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}`, description: "", price_cents: 100, stock_qty: i === 13 ? 0 : 9 }));
const pageItems = (page: number) => products.slice((page - 1) * CATALOG_PAGE_SIZE, page * CATALOG_PAGE_SIZE);

describe("storefront", () => {
  beforeEach(() => localStorage.clear());
  it("renders one server page and links the next one", async () => {
    const { rerender } = render(<Providers><Catalog items={pageItems(1)} total={products.length} page={1} /></Providers>);
    expect(screen.queryByText("Item 13")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Next page" })).toHaveAttribute("href", "/products?page=2");
    rerender(<Providers><Catalog items={pageItems(2)} total={products.length} page={2} /></Providers>);
    expect(screen.getByText("Item 13")).toBeInTheDocument();
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Item 14 is out of stock" })).toBeDisabled();
  });
  it("links filters and search to the server query string", () => {
    render(<Providers><Catalog items={[products[11]]} total={1} page={1} q="item 12" /></Providers>);
    expect(screen.getByText("Item 12")).toBeInTheDocument();
    expect(screen.queryByText("Item 1")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Out of stock" })).toHaveAttribute("href", "/products?q=item+12&stock=out");
    expect(screen.getByRole("link", { name: "Clear search" })).toHaveAttribute("href", "/products");
  });
  it("buy now adds the chosen quantity, capped at stock, and opens checkout", async () => {
    render(<Providers><AddToCartButton productId={1} stock={2} /></Providers>);
    await userEvent.click(await screen.findByRole("button", { name: "Increase quantity" }));
    expect(screen.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Buy now" }));
    expect(JSON.parse(localStorage.getItem("cart") ?? "[]")).toEqual([{ product_id: 1, qty: 2 }]);
    expect(nav.push).toHaveBeenCalledWith("/checkout");
  });
  it("defuses spreadsheet formulas in exported names", () => {
    expect(productsToCsv([{ ...products[0], name: '=1+"x"' }])).toContain(`"'=1+""x"""`);
  });
});
