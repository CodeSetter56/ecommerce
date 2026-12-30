import * as React from "react";
import { Label as RadixLabel } from "radix-ui";
import { cn } from "@/lib/utils";
const Label = React.forwardRef<HTMLLabelElement, React.ComponentProps<"label">>(({ className, ...props }, ref) => <RadixLabel.Root ref={ref} data-slot="label" className={cn("flex items-center gap-2 text-sm font-medium leading-relaxed", className)} {...props} />);
Label.displayName = "Label";
export { Label };
