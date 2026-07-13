import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

const initials = (name = "") =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "MS";

const UserAvatar = ({ user, className }) => (
  <Avatar className={cn("size-10 border border-border bg-muted shadow-sm", className)}>
    <AvatarImage src={user?.profilePic || undefined} alt={user?.fullName || "Profile"} />
    <AvatarFallback className="bg-yellow text-xs font-bold text-yellow-foreground [background-image:linear-gradient(135deg,transparent_45%,oklch(var(--coral)/0.4)_45%,oklch(var(--coral)/0.4)_55%,transparent_55%)]">
      {initials(user?.fullName)}
    </AvatarFallback>
  </Avatar>
);

export default UserAvatar;
