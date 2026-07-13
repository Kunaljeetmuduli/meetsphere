import { Link } from "react-router-dom";

import BrandMark from "@/components/BrandMark";
import { cn } from "@/lib/utils";

const BrandLogo = ({ compact = false, compactOnTablet = false, inverse = false }) => (
  <Link
    to="/discover"
    className={cn(
      "inline-flex min-h-11 items-center gap-3 rounded-md focus-visible:ring-offset-sidebar",
      inverse ? "text-sidebar-foreground" : "text-foreground"
    )}
    aria-label="MeetSphere discover"
  >
    <BrandMark inverse={inverse} />
    {!compact && (
      <span className={cn("min-w-0", compactOnTablet && "hidden lg:block")}>
        <span className="block font-display text-[18px] font-bold leading-5">MeetSphere</span>
        <span className={cn("mt-0.5 block text-[10px] font-bold uppercase", inverse ? "text-sidebar-muted" : "text-muted-foreground")}>
          Conversation playground
        </span>
      </span>
    )}
  </Link>
);

export default BrandLogo;
