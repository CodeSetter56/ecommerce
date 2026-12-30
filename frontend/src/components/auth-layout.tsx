import { ProductImage } from "@/components/product-image";

export function AuthLayout({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <div className="site-container page-section">
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-soft)] lg:grid-cols-[.9fr_1fr]">
      <aside className="hidden flex-col items-center justify-center bg-tile p-10 text-center lg:flex">
        <ProductImage className="h-56 w-full" />
        <h2 className="mt-6 text-2xl font-bold tracking-tight">Your account</h2>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">Shop the catalogue, place orders and view your order history.</p>
      </aside>
      <section className="px-6 py-9 sm:p-12">
        <h1 className="page-title">{title}</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  </div>;
}
