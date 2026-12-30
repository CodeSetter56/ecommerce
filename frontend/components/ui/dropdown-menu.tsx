"use client";
import { DropdownMenu as Primitive } from "radix-ui";
import { cn } from "@/lib/utils";
export const DropdownMenu = Primitive.Root;
export const DropdownMenuTrigger = Primitive.Trigger;
export function DropdownMenuContent({ className, ...props }: React.ComponentProps<typeof Primitive.Content>) {
  return <Primitive.Portal><Primitive.Content align="end" sideOffset={8} collisionPadding={12} className={cn("z-50 min-w-56 max-w-[calc(100vw-24px)] rounded-lg border bg-card p-1.5 shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in data-[state=closed]:fade-out duration-150", className)} {...props} /></Primitive.Portal>;
}
export function DropdownMenuItem({ className, ...props }: React.ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item className={cn("flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-sm px-3 py-2 text-sm outline-none data-[highlighted]:bg-secondary data-[disabled]:opacity-50", className)} {...props} />;
}
export const DropdownMenuSeparator = Primitive.Separator;
