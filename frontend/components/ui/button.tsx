import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { Slot } from "radix-ui";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border border-transparent px-4 text-sm font-semibold leading-snug text-center transition-[background-color,color,transform,border-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:translate-y-px disabled:pointer-events-none disabled:opacity-55 [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline: "border-input bg-transparent text-foreground hover:bg-secondary",
        secondary: "bg-secondary text-foreground hover:bg-muted",
        ghost: "text-foreground hover:bg-secondary",
        destructive: "bg-danger-surface text-destructive hover:bg-destructive hover:text-card",
        link: "text-primary underline-offset-4 hover:underline px-1",
      },
      size: {
        default: "min-h-11 px-4 py-2.5",
        xs: "min-h-11 px-3 text-xs",
        sm: "min-h-11 px-3",
        lg: "min-h-12 px-6 py-3",
        icon: "size-11 p-0 shrink-0",
        "icon-xs": "size-11 p-0 shrink-0",
        "icon-sm": "size-11 p-0 shrink-0",
        "icon-lg": "size-12 p-0 shrink-0",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({ className, variant, size, asChild = false, type, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" data-variant={variant ?? "default"} data-size={size ?? "default"} className={cn(buttonVariants({ variant, size, className }))} {...(!asChild ? { type: type ?? "button" } : {})} {...props} />;
}
export { Button, buttonVariants };
