import { NavLink } from "react-router-dom";

import { primaryNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const MobileNav = () => (
  <nav className="safe-bottom fixed inset-x-0 bottom-0 z-40 grid h-[calc(4.25rem+env(safe-area-inset-bottom))] grid-cols-5 border-t bg-card px-1.5 pt-1.5 md:hidden" aria-label="Primary navigation">
    {primaryNav.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink key={item.to} to={item.to} className={({ isActive }) => cn("relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-md px-1 text-[10px] font-bold text-muted-foreground transition-colors duration-160", isActive && "bg-primary/10 text-primary")}>
          <Icon className="size-[19px]" strokeWidth={2.2} /><span className="max-w-full truncate">{item.label}</span>
        </NavLink>
      );
    })}
  </nav>
);

export default MobileNav;
