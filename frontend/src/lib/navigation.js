import { Bell, Compass, MessageCircleMore, UserRound, UsersRound } from "lucide-react";

export const primaryNav = [
  { to: "/messages", label: "Messages", icon: MessageCircleMore },
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/connections", label: "Connections", icon: UsersRound },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/profile", label: "Profile", icon: UserRound },
];
