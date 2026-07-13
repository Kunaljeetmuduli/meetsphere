import { motion as Motion, useReducedMotion } from "motion/react";

import { getPageMotion } from "@/components/motion/pageMotion";
import { cn } from "@/lib/utils";

const MotionPage = ({ children, className }) => {
  const reduceMotion = useReducedMotion();
  const pageMotion = getPageMotion(reduceMotion);

  return (
    <Motion.div
      className={cn(className)}
      {...pageMotion}
    >
      {children}
    </Motion.div>
  );
};

export default MotionPage;
