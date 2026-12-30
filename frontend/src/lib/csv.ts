import type { ProductOut } from "@/api/types";

/** Quote every cell, and defuse text that a spreadsheet would run as a formula. */
function cell(value: string | number) {
  const text = String(value);
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
}

export function productsToCsv(products: ProductOut[]) {
  const rows = [["id", "name", "description", "price_cents", "stock_qty"], ...products.map((p) => [p.id, p.name, p.description, p.price_cents, p.stock_qty])];
  return rows.map((row) => row.map(cell).join(",")).join("\r\n");
}
