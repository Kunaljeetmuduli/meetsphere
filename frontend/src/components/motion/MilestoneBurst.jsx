import { AnimatePresence, motion as Motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const pieces = [
  [0, -42, "bg-lime"], [30, -30, "bg-coral"], [44, 0, "bg-yellow"], [30, 30, "bg-violet"],
  [0, 42, "bg-cobalt"], [-30, 30, "bg-lime"], [-44, 0, "bg-coral"], [-30, -30, "bg-yellow"],
  [20, -44, "bg-violet"], [-20, 44, "bg-cobalt"],
];

const MilestoneBurst = ({ active, className }) => {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return null;

  return (
    <span className={cn("pointer-events-none absolute inset-0", className)} aria-hidden="true">
      <AnimatePresence>
        {active && pieces.map(([x, y, color], index) => (
          <Motion.span
            key={`${x}-${y}`}
            className={cn("absolute left-1/2 top-1/2 size-2 border border-foreground", index % 2 ? "rotate-45" : "rounded-full", color)}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0], x, y, scale: [0.4, 1, 0.8] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, delay: index * 0.012, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </AnimatePresence>
    </span>
  );
};

export default MilestoneBurst;
