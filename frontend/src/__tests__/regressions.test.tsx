import { render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import userEvent from "@testing-library/user-event";
import { Providers } from "@/providers";
import CheckoutPage from "@/app/checkout/page";
import AdminOrdersPage from "@/app/admin/orders/page";
import { AuthProvider, useAuth } from "@/auth/AuthProvider";
import { ApiError } from "@/api/client";
import type { UserOut } from "@/api/types";

const buyer: UserOut = { id: "u-1", username: "buyer", email: "buyer@example.com", role: "buyer" };
const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav, usePathname: () => "/admin/orders" }));
const api = vi.hoisted(() => ({ me: vi.fn(), list: vi.fn(), checkout: vi.fn(), listAll: vi.fn(), login: vi.fn(), logout: vi.fn() }));
vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>();
  return { ...actual, userApi: { me: api.me }, productApi: { list: api.list }, orderApi: { checkout: api.checkout, listAll: api.listAll }, authApi: { login: api.login, logout: api.logout } };
});
beforeEach(() => { vi.clearAllMocks(); api.me.mockResolvedValue(buyer); api.list.mockResolvedValue({ items: [], total: 0 }); });
describe("approved corrections", () => {
  it("prevents checkout if an item has no known price, without sending an order", async () => {
    localStorage.setItem("cart", JSON.stringify([{ product_id: 1, qty: 1 }]));
    render(<Providers><CheckoutPage/></Providers>);
    const button = await screen.findByRole("button", { name: /place order/i });
    expect(button).toBeDisabled();
    expect(screen.queryByText("$0.00")).not.toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("unavailable");
    expect(api.checkout).not.toHaveBeenCalled();
  });
  it("shows the access restriction rather than a blank page for logged-out admins", async () => {
    api.me.mockRejectedValue(new ApiError(401, "Unauthorized", "unauthorized"));
    render(<Providers><AdminOrdersPage/></Providers>);
    expect(await screen.findByText("This page is only available to admins.")).toBeInTheDocument();
    expect(api.listAll).not.toHaveBeenCalled();
  });
  it("clears private order and user caches on a successful session change", async () => {
    const qc = new QueryClient();
    qc.setQueryData(["orders", "me", "u-old"], ["old"]);
    qc.setQueryData(["users", "u-old"], ["old"]);
    qc.setQueryData(["products"], []);
    api.login.mockResolvedValue({ data: buyer, message: "Logged in" });
    function Harness() {
      const { login } = useAuth();
      return <button onClick={() => void login({email: buyer.email, password: "test"})}>Change session</button>;
    }
    render(<QueryClientProvider client={qc}><AuthProvider><Harness/></AuthProvider></QueryClientProvider>);
    await userEvent.click(screen.getByRole("button", {name: "Change session"}));
    await waitFor(() => expect(qc.getQueryData(["users", "u-old"])).toBeUndefined());
    expect(qc.getQueryData(["orders", "me", "u-old"])).toBeUndefined();
    expect(qc.getQueryData(["products"])).toEqual([]);
  });
});
