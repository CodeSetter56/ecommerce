import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function AuthLayout({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <div className="site-container page-section">
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-xl border bg-card shadow-[var(--shadow-soft)] lg:grid-cols-[.85fr_1fr]">
      <aside className="hero-art hidden flex-col justify-between gap-12 p-10 lg:flex">
        <Link href="/" className="flex min-h-11 items-start font-serif text-2xl font-semibold">E-commerce<span aria-hidden="true">.</span></Link>
        <div><h2 className="font-serif text-5xl font-medium leading-[1.05] tracking-tight">Your account.</h2><p className="mt-5 max-w-xs text-sm leading-relaxed text-[#d5e6dc]">Shop the catalogue, place orders and view your order history.</p></div>
        <Link href="/" className="flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline focus-visible:outline-white">Browse products <ArrowUpRight className="size-4"/></Link>
      </aside>
      <section className="px-6 py-9 sm:p-12">
        <h1 className="page-title">{title}</h1><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{description}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  </div>;
}
