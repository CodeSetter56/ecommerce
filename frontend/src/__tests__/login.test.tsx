import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LoginPage from "@/app/login/page";
import { Providers } from "@/providers";
import { ApiError } from "@/api/client";
import type { UserOut } from "@/api/types";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => nav }));

const api = vi.hoisted(() => ({ login: vi.fn(), me: vi.fn() }));
vi.mock("@/api/client", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/api/client")>();
  return { ...actual, authApi: { login: api.login }, userApi: { me: api.me } };
});

const buyer: UserOut = { id: "u-1", username: "buyer", email: "buyer@example.com", role: "buyer" };

beforeEach(() => {
  vi.clearAllMocks();
  // Logged-out session restore — the normal state for these tests.
  api.me.mockRejectedValue(new ApiError(401, "Unauthorized", "unauthorized"));
});

describe("login form", () => {
  it("submits credentials and navigates home on success", async () => {
    api.login.mockResolvedValue({ data: buyer, message: "Logged in" });

    render(<Providers><LoginPage /></Providers>);

    await userEvent.type(screen.getByLabelText("Email"), "buyer@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "secret123");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(api.login).toHaveBeenCalledWith({ email: "buyer@example.com", password: "secret123" });
    expect(nav.push).toHaveBeenCalledWith("/");
  });

  it("shows the API error message when credentials are rejected", async () => {
    api.login.mockRejectedValue(new ApiError(401, "Invalid credentials", "invalid_credentials"));

    render(<Providers><LoginPage /></Providers>);

    await userEvent.type(screen.getByLabelText("Email"), "buyer@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "wrong-pass");
    await userEvent.click(screen.getByRole("button", { name: /log in/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials");
  });
});
