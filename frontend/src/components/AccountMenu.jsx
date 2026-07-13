import { LoaderCircle, LogOut, Settings, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import UserAvatar from "@/components/UserAvatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useLogout from "@/hooks/useLogout";
import { cn } from "@/lib/utils";

const AccountMenu = ({ user, side = "bottom", align = "end", className, avatarClassName }) => {
  const navigate = useNavigate();
  const { logoutMutation, isPending } = useLogout();

  const handleSignOut = () => {
    logoutMutation(undefined, {
      onSuccess: () => {
        navigate("/login", { replace: true });
        toast.success("Signed out");
      },
      onError: (error) => toast.error(error?.response?.data?.message || "Could not sign out"),
    });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className={cn("rounded-full transition-opacity hover:opacity-85", className)}
          aria-label="Open account menu"
        >
          <UserAvatar user={user} className={cn("shadow-none", avatarClassName)} />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side={side} align={align} sideOffset={8} className="w-60">
        <DropdownMenuLabel className="min-w-0 px-3 py-2">
          <span className="block truncate text-sm font-semibold">{user?.fullName || "Your account"}</span>
          {user?.username && <span className="mt-0.5 block truncate text-xs font-normal text-muted-foreground">@{user.username}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link to="/profile"><UserRound />Profile</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link to="/settings"><Settings />Settings</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          disabled={isPending}
          onSelect={handleSignOut}
          className="text-destructive focus:bg-destructive/10 focus:text-destructive"
        >
          {isPending ? <LoaderCircle className="animate-spin" /> : <LogOut />}
          {isPending ? "Signing out" : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AccountMenu;
