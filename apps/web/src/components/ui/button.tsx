import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 pb-0.5 text-sm leading-[21px] font-medium tracking-[-0.14px] whitespace-nowrap shadow-xs transition-[background-color,color,box-shadow,transform] duration-150 ease-[cubic-bezier(0,0,0.2,1)] outline-none select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] disabled:pointer-events-none disabled:opacity-50 aria-invalid:ring-2 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg:first-child]:translate-y-px",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground ring-1 ring-emphasis-ring shadow-xs hover:bg-[#1447e6] focus-visible:ring-emphasis-ring",
        outline:
          "bg-card text-foreground ring-1 ring-border hover:bg-muted aria-expanded:bg-muted",
        secondary:
          "bg-muted text-foreground ring-1 ring-border hover:bg-[#ececec] dark:hover:bg-[#303030] aria-expanded:bg-muted",
        ghost: "text-foreground shadow-none hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "bg-card text-destructive ring-1 ring-border hover:bg-destructive/10",
        link: "text-link shadow-none underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-3 has-[>svg:first-child]:pl-2.5",
        xs: "h-7 gap-1 px-2 text-xs has-[>svg:first-child]:pl-2",
        sm: "h-9 gap-1.5 px-3 has-[>svg:first-child]:pl-2.5",
        lg: "h-9 px-4 has-[>svg:first-child]:pl-3.5",
        icon: "size-9 p-0 pb-0",
        "icon-xs": "size-7 p-0 pb-0",
        "icon-sm": "size-8 p-0 pb-0",
        "icon-lg": "size-10 p-0 pb-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
