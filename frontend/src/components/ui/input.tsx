import * as React from "react";
import { cn } from "@/lib/utils";
const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(({ className, type, ...props }, ref) => <input type={type} ref={ref} data-slot="input" className={cn("min-h-12 w-full min-w-0 rounded-md border border-input bg-card px-3.5 py-2.5 text-base text-foreground transition-colors placeholder:text-muted-foreground hover:border-primary focus-visible:border-ring disabled:opacity-55 aria-invalid:border-destructive", className)} {...props} />);
Input.displayName = "Input";
export { Input };
