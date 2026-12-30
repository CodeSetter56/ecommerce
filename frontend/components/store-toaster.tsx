"use client";
import { Toaster } from "sonner";
import { useTheme } from "next-themes";

export function StoreToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster position="bottom-right" theme={resolvedTheme === "dark" ? "dark" : "light"} closeButton toastOptions={{ style: { background: "var(--card)", color: "var(--foreground)", border: "1px solid var(--border)", fontFamily: "var(--font-geist-sans)" } }} />;
}
