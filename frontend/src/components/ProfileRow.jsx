import { MapPin, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

import LanguagePill from "./LanguagePill";
import UserAvatar from "./UserAvatar";

const ProfileRow = ({ user, eyebrow, actions, children }) => (
  <article className="group flex flex-col gap-4 px-5 py-5 transition-colors hover:bg-muted/45 sm:flex-row sm:items-center">
    <UserAvatar user={user} className="size-14 shrink-0 ring-2 ring-card" />
    <div className="min-w-0 flex-1">
      {eyebrow && <p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-primary"><Sparkles className="size-3.5" />{eyebrow}</p>}
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <h2 className="truncate text-base font-bold">
          {user?.username ? <Link to={`/profile/${user.username}`} className="transition-colors hover:text-primary">{user?.fullName}</Link> : user?.fullName}
        </h2>
        {user?.username && <span className="truncate text-xs font-medium text-muted-foreground">@{user.username}</span>}
      </div>
      {user?.location && <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="size-3.5" aria-hidden="true" />{user.location}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <LanguagePill language={user?.nativeLanguage} label="Native" />
        <LanguagePill language={user?.learningLanguage} label="Learning" />
      </div>
      {children}
    </div>
    {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">{actions}</div>}
  </article>
);

export default ProfileRow;
