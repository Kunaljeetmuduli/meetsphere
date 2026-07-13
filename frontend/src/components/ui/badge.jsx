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
        cobalt: "border-transparent bg-cobalt/12 text-primary dark:bg-cobalt/20 dark:text-foreground",
        lime: "border-transparent bg-lime/25 text-lime-foreground dark:bg-lime/18 dark:text-foreground",
        coral: "border-transparent bg-coral/18 text-coral-foreground dark:bg-coral/20 dark:text-foreground",
        violet: "border-transparent bg-violet/15 text-accent-foreground dark:bg-violet/20 dark:text-foreground",
        warning: "border-transparent bg-yellow/35 text-yellow-foreground dark:bg-yellow/20 dark:text-foreground",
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
