import type { OrderOut } from "@/api/types";
import { formatCents } from "@/lib/format";
import { OrderBadge } from "@/components/page-ui";

export function OrderCard({ order, productName }: { order: OrderOut; productName: (id: number) => string }) {
  return <li className="panel min-w-0 p-5 sm:p-6">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
      <h2 className="wrap-anywhere text-lg font-semibold">Order #{order.id}</h2>
      <OrderBadge status={order.status}/>
    </div>
    <ul className="divide-y">{order.items.map((item, index) => <li key={`${item.product_id}-${index}`} className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"><span className="min-w-20 flex-1 wrap-anywhere">{productName(item.product_id)} <span className="text-muted-foreground">× {item.qty}</span></span><span className="wrap-anywhere font-medium tabular-nums">{formatCents(item.unit_price_cents * item.qty)}</span></li>)}</ul>
    <div className="flex flex-wrap items-baseline justify-between gap-2 border-t pt-4"><span className="text-sm text-muted-foreground">Total</span><p className="wrap-anywhere font-semibold tabular-nums">{formatCents(order.total_cents)}</p></div>
  </li>;
}
