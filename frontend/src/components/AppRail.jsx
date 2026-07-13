import { Settings, ShieldCheck } from "lucide-react";
import { NavLink } from "react-router-dom";

import BrandMark from "@/components/BrandMark";
import ThemeToggle from "@/components/ThemeToggle";
import UserAvatar from "@/components/UserAvatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import useAuthUser from "@/hooks/useAuthUser";
import { primaryNav } from "@/lib/navigation";
import { cn } from "@/lib/utils";

const RailLink = ({ item }) => {
  const Icon = item.icon;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <NavLink
          to={item.to}
          aria-label={item.label}
          className={({ isActive }) => cn(
            "relative grid size-11 place-items-center rounded-lg text-sidebar-muted transition-colors duration-160 hover:bg-sidebar-accent hover:text-sidebar-foreground",
            isActive && "bg-cobalt text-cobalt-foreground"
          )}
        >
          <Icon className="size-5" strokeWidth={2.2} aria-hidden="true" />
        </NavLink>
      </TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
};

const AppRail = () => {
  const { authUser } = useAuthUser();

  return (
    <aside className="hidden h-dvh w-[68px] shrink-0 flex-col items-center border-r border-sidebar-border bg-sidebar py-3 text-sidebar-foreground md:flex lg:w-[72px]">
      <NavLink to="/" aria-label="MeetSphere home" className="mb-7 rounded-lg focus-visible:ring-offset-sidebar">
        <BrandMark inverse className="size-11 shadow-none" />
      </NavLink>

      <nav className="flex flex-1 flex-col items-center gap-2" aria-label="Primary navigation">
        {primaryNav.map((item) => <RailLink key={item.to} item={item} />)}
      </nav>

      <div className="flex flex-col items-center gap-2 border-t border-sidebar-border pt-3">
        {authUser?.role === "admin" && <RailLink item={{ to: "/admin", label: "Moderation", icon: ShieldCheck }} />}
        <ThemeToggle />
        <Tooltip>
          <TooltipTrigger asChild>
            <NavLink to="/settings" aria-label="Settings" className="grid size-11 place-items-center rounded-lg text-sidebar-muted transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground">
              <Settings className="size-5" aria-hidden="true" />
            </NavLink>
          </TooltipTrigger>
          <TooltipContent side="right">Settings</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <NavLink to="/profile" aria-label="Your profile" className="mt-1 rounded-full focus-visible:ring-offset-sidebar">
              <UserAvatar user={authUser} className="size-10 border-sidebar-foreground/40 shadow-none" />
            </NavLink>
          </TooltipTrigger>
          <TooltipContent side="right">{authUser?.fullName || "Profile"}</TooltipContent>
        </Tooltip>
      </div>
    </aside>
  );
};

export default AppRail;
