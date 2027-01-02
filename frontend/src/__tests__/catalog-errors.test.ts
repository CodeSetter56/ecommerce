import { getProduct, getProducts } from "@/lib/products";
describe("server catalogue failure states", () => {
  beforeEach(() => vi.stubEnv("BACKEND_BASE_URL", "http://localhost:8000"));
  afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); });
  it("preserves empty successful lists", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ items: [], total: 0 }))));
    await expect(getProducts()).resolves.toEqual({ items: [], total: 0 });
  });
  it("only maps an actual product 404 to not found", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, {status: 404})));
    await expect(getProduct("123")).resolves.toBeNull();
  });
  it("does not misrepresent failed catalogue or detail requests as empty or missing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockImplementation(() => Promise.resolve(new Response(null, {status: 503}))));
    await expect(getProducts()).rejects.toMatchObject({ status: 503 });
    await expect(getProduct("123")).rejects.toMatchObject({ status: 503 });
  });
  it("handles offline backend separately", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("offline")));
    await expect(getProducts()).rejects.toThrow("Could not load products");
  });
});
