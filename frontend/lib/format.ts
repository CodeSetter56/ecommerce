const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Format integer cents for display, e.g. 1299 → "$12.99". */
export function formatCents(cents: number): string {
  return usd.format(cents / 100);
}
