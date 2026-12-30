
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

export interface CartLine {
  product_id: number;
  qty: number;
}

interface CartContextValue {
  hydrated: boolean;
  lines: CartLine[];
  add: (productId: number, stock?: number, qty?: number) => void;
  setQty: (productId: number, qty: number, stock?: number) => void;
  remove: (productId: number) => void;
  clear: () => void;
}

const STORAGE_KEY = "cart";

const CartContext = createContext<CartContextValue | null>(null);

function isLine(value: unknown): value is CartLine {
  if (typeof value !== "object" || value === null) return false;

  const line = value as Record<string, unknown>;

  return (
    typeof line.product_id === "number" &&
    Number.isInteger(line.product_id) &&
    line.product_id > 0 &&
    typeof line.qty === "number" &&
    Number.isInteger(line.qty) &&
    line.qty > 0
  );
}

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);

    return Array.isArray(parsed) ? parsed.filter(isLine) : [];
  } catch {
    return [];
  }
}

function mergeLines(stored: CartLine[], pending: CartLine[]): CartLine[] {
  const lines = [...stored];

  for (const line of pending) {
    const index = lines.findIndex(
      (l) => l.product_id === line.product_id,
    );

    if (index >= 0) lines[index] = line;
    else lines.push(line);
  }

  return lines;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate cart after mounting, keeping any changes made before hydration.
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setLines((prev) => mergeLines(load(), prev));
      setHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  // Persist cart changes.
  useEffect(() => {
    if (hydrated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
      } catch {
        // Keep the in-memory cart usable when storage is blocked or full.
      }
    }
  }, [lines, hydrated]);

  // Add product without exceeding available stock.
  const add = useCallback(
    (productId: number, stock?: number, qty = 1) => {
      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(qty) ||
        qty <= 0
      ) {
        return;
      }

      if (stock !== undefined && (!Number.isInteger(stock) || stock < 0)) {
        return;
      }

      setLines((prev) => {
        const existing = prev.find(
          (line) => line.product_id === productId,
        );

        const cap = stock ?? Number.MAX_SAFE_INTEGER;
        const currentQty = existing?.qty ?? 0;

        if (currentQty >= cap) return prev;

        const newQty = Math.min(currentQty + qty, cap);

        if (existing) {
          return prev.map((line) =>
            line.product_id === productId
              ? { ...line, qty: newQty }
              : line,
          );
        }

        return [...prev, { product_id: productId, qty: newQty }];
      });
    },
    [],
  );

  // Update quantity without exceeding stock.
  const setQty = useCallback(
    (productId: number, qty: number, stock?: number) => {
      if (!Number.isInteger(qty)) return;

      if (stock !== undefined && !Number.isInteger(stock)) return;

      setLines((prev) => {
        if (qty <= 0) {
          return prev.filter((line) => line.product_id !== productId);
        }

        const cap = stock ?? Number.MAX_SAFE_INTEGER;
        const newQty = Math.min(qty, Math.max(0, cap));

        if (newQty === 0) {
          return prev.filter((line) => line.product_id !== productId);
        }

        return prev.map((line) =>
          line.product_id === productId
            ? { ...line, qty: newQty }
            : line,
        );
      });
    },
    [],
  );

  const remove = useCallback((productId: number) => {
    setLines((prev) =>
      prev.filter((line) => line.product_id !== productId),
    );
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(
    () => ({ hydrated, lines, add, setQty, remove, clear }),
    [hydrated, lines, add, setQty, remove, clear],
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);

  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }

  return ctx;
}
