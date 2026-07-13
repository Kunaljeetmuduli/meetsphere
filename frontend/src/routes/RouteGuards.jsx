import { Navigate } from "react-router-dom";

export const ProtectedRoute = ({ authUser, children }) => {
  if (!authUser) return <Navigate to="/login" replace />;
  if (authUser.accountStatus === "suspended") return <Navigate to="/account-suspended" replace />;
  if (!authUser.isOnboarded) return <Navigate to="/onboarding" replace />;

  return children;
};

export const GuestRoute = ({ authUser, children }) => {
  if (authUser?.accountStatus === "suspended") return <Navigate to="/account-suspended" replace />;
  if (authUser) return <Navigate to={authUser.isOnboarded ? "/" : "/onboarding"} replace />;

  return children;
};

export const OnboardingRoute = ({ authUser, children }) => {
  if (!authUser) return <Navigate to="/login" replace />;
  if (authUser.accountStatus === "suspended") return <Navigate to="/account-suspended" replace />;
  if (authUser.isOnboarded) return <Navigate to="/" replace />;

  return children;
};

export const AdminRoute = ({ authUser, children }) => {
  if (!authUser) return <Navigate to="/login" replace />;
  if (authUser.accountStatus === "suspended") return <Navigate to="/account-suspended" replace />;
  if (!authUser.isOnboarded) return <Navigate to="/onboarding" replace />;
  if (authUser.role !== "admin") return <Navigate to="/discover" replace />;

  return children;
};

export const SuspendedRoute = ({ authUser, children }) => {
  if (!authUser) return <Navigate to="/login" replace />;
  if (authUser.accountStatus !== "suspended") return <Navigate to={authUser.isOnboarded ? "/discover" : "/onboarding"} replace />;

  return children;
};
