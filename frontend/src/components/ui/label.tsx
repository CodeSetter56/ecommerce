import * as React from "react"
import * as RadixLabel from "radix-ui/label"
import { cn } from "cn"

const Label = React.forwardRef<HTMLLabelElement, React.ComponentProps<"label">>(
  ({ className, ...props }, ref) => (
    <RadixLabel.Root
      ref={ref}
      data-slot="label"
      className={cn(
        "flex select-none items-center gap-2 text-sm leading-none font-medium",
        "[&>svg]:size-4 [&>svg]:shrink-0",
        className,
      )}
      {...props}
    />
  ),
)
Label.displayName = "Label"

export { Label }
