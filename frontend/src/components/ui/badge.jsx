/* eslint-disable react-refresh/only-export-components */
import * as React from "react"
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex min-h-6 items-center rounded-md border px-2.5 py-0.5 text-xs font-bold transition-colors duration-160 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground",
        destructive:
          "border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80",
        outline: "text-foreground",
        cobalt: "border-transparent bg-cobalt/10 text-foreground dark:bg-cobalt/20",
        lime: "border-transparent bg-lime/25 text-foreground dark:bg-lime/20",
        coral: "border-transparent bg-coral/20 text-foreground",
        violet: "border-transparent bg-violet/20 text-foreground",
        warning: "border-transparent bg-yellow/30 text-foreground dark:bg-yellow/20",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  ...props
}) {
  return (<div className={cn(badgeVariants({ variant }), className)} {...props} />);
}

export { Badge, badgeVariants }
