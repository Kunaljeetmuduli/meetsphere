import { motion as Motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export const MotionListItem = ({ children, className }) => (
  <Motion.div className={cn(className)} variants={{ hidden: { opacity: 0, y: 6 }, visible: { opacity: 1, y: 0 } }}>
    {children}
  </Motion.div>
);

const MotionList = ({ children, className }) => {
  const reduceMotion = useReducedMotion();
  return (
    <Motion.div
      className={cn(className)}
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.045 } } }}
    >
      {children}
    </Motion.div>
  );
};

export default MotionList;
