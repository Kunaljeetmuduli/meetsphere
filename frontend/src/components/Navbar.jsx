import { Bell } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import BrandLogo from "@/components/BrandLogo";
import BrandMark from "@/components/BrandMark";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import useAuthUser from "@/hooks/useAuthUser";
import { getNotifications } from "@/lib/api";
import { primaryNav } from "@/lib/navigation";
import { queryKeys } from "@/lib/queryKeys";
import { cn } from "@/lib/utils";

const routeLabels = { "/settings": "Settings", "/admin": "Moderation" };

const Navbar = ({ standalone = false }) => {
  const { authUser } = useAuthUser();
  const { pathname } = useLocation();
  const { data } = useQuery({ queryKey: queryKeys.notifications, queryFn: getNotifications, enabled: Boolean(authUser) });
  const unreadCount = data?.unreadCount || 0;
  const item = primaryNav.find((route) => pathname === route.to || pathname.startsWith(`${route.to}/`));
  const title = routeLabels[pathname] || item?.label || (pathname.startsWith("/call/") ? "Live call" : "MeetSphere");

  if (!authUser) {
    return (
      <header className={cn("flex h-16 items-center border-b bg-card px-4", standalone ? "flex" : "md:hidden")}>
        <BrandLogo />
        <Button size="sm" className="ml-auto" asChild><Link to="/login">Sign in</Link></Button>
      </header>
    );
  }

  return (
    <header className={cn("h-[60px] shrink-0 items-center border-b bg-card px-4", standalone ? "flex" : "flex md:hidden")}>
      <BrandMark className="size-8 border shadow-none" />
      <h1 className="ml-3 truncate font-display text-base font-bold">{title}</h1>
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="icon" className="relative" asChild>
          <Link to="/notifications" aria-label={`${unreadCount} unread notifications`}>
            <Bell />
            {unreadCount > 0 && <span className="absolute right-1 top-1 size-2 rounded-full bg-coral" />}
          </Link>
        </Button>
        <Link to="/profile" aria-label="Your profile"><UserAvatar user={authUser} className="size-8 shadow-none" /></Link>
      </div>
    </header>
  );
};

export default Navbar;
