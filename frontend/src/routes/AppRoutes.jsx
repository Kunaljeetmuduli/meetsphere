import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "@/components/Layout";
import PageLoader from "@/components/PageLoader";
import HomeRedirect from "@/routes/HomeRedirect";
import { AdminRoute, GuestRoute, OnboardingRoute, ProtectedRoute, SuspendedRoute } from "./RouteGuards";

const DiscoverPage = lazy(() => import("@/features/discover/pages/DiscoverPage"));
const ConnectionsPage = lazy(() => import("@/features/connections/pages/ConnectionsPage"));
const MessagingWorkspace = lazy(() => import("@/features/messaging/pages/MessagingWorkspace"));
const NotificationsPage = lazy(() => import("@/features/notifications/pages/NotificationsPage"));
const ProfilePage = lazy(() => import("@/features/profiles/pages/ProfilePage"));
const SettingsPage = lazy(() => import("@/features/settings/pages/SettingsPage"));
const AdminPage = lazy(() => import("@/features/admin/pages/AdminPage"));
const ForgotPasswordPage = lazy(() => import("@/features/auth/pages/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("@/features/auth/pages/ResetPasswordPage"));
const LegalPage = lazy(() => import("@/features/legal/pages/LegalPage"));
const SuspendedAccountPage = lazy(() => import("@/features/account/pages/SuspendedAccountPage"));
const SignUpPage = lazy(() => import("@/features/auth/pages/SignUpPage"));
const LoginPage = lazy(() => import("@/features/auth/pages/LoginPage"));
const CallPage = lazy(() => import("@/features/calls/pages/CallPage"));
const OnboardingPage = lazy(() => import("@/features/onboarding/pages/OnboardingPage"));

const AppRoutes = ({ authUser }) => {
  const defaultRoute = authUser?.accountStatus === "suspended"
    ? "/account-suspended"
    : authUser
      ? "/"
      : "/login";
  const protectedPage = (page, { showSidebar = true } = {}) => (
    <ProtectedRoute authUser={authUser}>
      <Layout showSidebar={showSidebar}>{page}</Layout>
    </ProtectedRoute>
  );

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/" element={<HomeRedirect authUser={authUser} />} />
        <Route path="/discover" element={protectedPage(<DiscoverPage />)} />
        <Route path="/connections" element={protectedPage(<ConnectionsPage />)} />
        <Route path="/messages/*" element={protectedPage(<MessagingWorkspace />)} />
        <Route path="/notifications" element={protectedPage(<NotificationsPage />)} />
        <Route path="/profile" element={protectedPage(<ProfilePage />)} />
        <Route
          path="/profile/:username"
          element={authUser?.accountStatus === "suspended"
            ? <Navigate to="/account-suspended" replace />
            : <Layout showSidebar={Boolean(authUser)}><ProfilePage /></Layout>}
        />
        <Route path="/settings" element={protectedPage(<SettingsPage />)} />
        <Route path="/admin" element={<AdminRoute authUser={authUser}><Layout><AdminPage /></Layout></AdminRoute>} />
        <Route path="/call/:id" element={<ProtectedRoute authUser={authUser}><CallPage /></ProtectedRoute>} />
        <Route path="/signup" element={<GuestRoute authUser={authUser}><SignUpPage /></GuestRoute>} />
        <Route path="/login" element={<GuestRoute authUser={authUser}><LoginPage /></GuestRoute>} />
        <Route path="/forgot-password" element={<GuestRoute authUser={authUser}><ForgotPasswordPage /></GuestRoute>} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/terms" element={<LegalPage type="terms" />} />
        <Route path="/privacy" element={<LegalPage type="privacy" />} />
        <Route path="/onboarding" element={<OnboardingRoute authUser={authUser}><OnboardingPage /></OnboardingRoute>} />
        <Route path="/account-suspended" element={<SuspendedRoute authUser={authUser}><SuspendedAccountPage /></SuspendedRoute>} />
        <Route path="*" element={<Navigate to={defaultRoute} replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;
