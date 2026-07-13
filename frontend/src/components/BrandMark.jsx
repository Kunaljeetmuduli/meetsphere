import { cn } from "@/lib/utils";

const BrandMark = ({ className, inverse = false }) => (
  <span
    className={cn(
      "relative block size-10 shrink-0 overflow-hidden rounded-lg border-2 shadow-hard-sm",
      inverse ? "border-sidebar-foreground bg-yellow text-sidebar" : "border-foreground bg-yellow text-foreground",
      className
    )}
    aria-hidden="true"
  >
    <span className="absolute left-[5px] top-[6px] h-[17px] w-[22px] rounded-[5px] border-2 border-current bg-cobalt" />
    <span className="absolute bottom-[5px] right-[4px] h-[16px] w-[20px] rounded-[5px] border-2 border-current bg-lime" />
    <span className="absolute left-[10px] top-[11px] size-[5px] rounded-full bg-cobalt-foreground" />
    <span className="absolute right-[9px] top-[20px] size-[5px] rounded-full bg-lime-foreground" />
  </span>
);

export default BrandMark;
