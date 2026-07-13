import { useQuery } from "@tanstack/react-query";
import { Navigate } from "react-router-dom";

import PageLoader from "@/components/PageLoader";
import { getUserFriendsPage } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const HomeRedirect = ({ authUser }) => {
  const connections = useQuery({
    queryKey: [...queryKeys.friends, "home"],
    queryFn: () => getUserFriendsPage({ limit: 1 }),
    enabled: Boolean(authUser?.isOnboarded && authUser?.accountStatus === "active"),
    staleTime: 60_000,
    retry: false,
  });

  if (!authUser) return <Navigate to="/login" replace />;
  if (authUser.accountStatus === "suspended") return <Navigate to="/account-suspended" replace />;
  if (!authUser.isOnboarded) return <Navigate to="/onboarding" replace />;
  if (connections.isLoading) return <PageLoader />;
  if (connections.isError) return <Navigate to="/discover" replace />;

  return <Navigate to={connections.data?.data?.length ? "/messages" : "/discover"} replace />;
};

export default HomeRedirect;
