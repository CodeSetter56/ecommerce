import { ApiError, productApi } from "@/api/client";

describe("401 retry", () => {
  afterEach(() => vi.unstubAllGlobals());
  it("retries protected requests only once after a successful token refresh", async () => {
    const unauthorized = () => new Response(JSON.stringify({ detail: "Unauthorized", code: "unauthorized" }), { status: 401 });
    const fetchMock = vi.fn()
      .mockImplementationOnce(unauthorized)
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockImplementationOnce(unauthorized);
    vi.stubGlobal("fetch", fetchMock);
    await expect(productApi.list()).rejects.toBeInstanceOf(ApiError);
    expect(fetchMock.mock.calls.map(([path]) => path)).toEqual(["/api/products", "/api/auth/refresh", "/api/products"]);
  });
  it("does not retry when refresh fails", async () => {
    const fetchMock = vi.fn().mockImplementation(() => Promise.resolve(new Response(null, { status: 401 })));
    vi.stubGlobal("fetch", fetchMock);
    await expect(productApi.list()).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
