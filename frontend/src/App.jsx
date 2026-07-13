import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { MotionConfig } from "motion/react";

import PageLoader from "@/components/PageLoader";
import { ErrorState } from "@/components/DataState";
import { TooltipProvider } from "@/components/ui/tooltip";
import useAuthUser from "@/hooks/useAuthUser";
import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase/client";
import AppRoutes from "@/routes/AppRoutes";
import useRealtimeNotifications from "@/features/notifications/hooks/useRealtimeNotifications";

const App = () => {
  const { isLoading, isError, refetch, authUser } = useAuthUser();
  const queryClient = useQueryClient();
  useRealtimeNotifications(authUser?.accountStatus === "active" ? authUser._id : null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      queryClient.invalidateQueries({ queryKey: queryKeys.authUser });
    });
    return () => subscription.unsubscribe();
  }, [queryClient]);

  if (isLoading) return <PageLoader />;
  if (isError) {
    return (
      <main className="grid min-h-dvh place-items-center bg-background p-5">
        <div className="w-full max-w-lg">
          <ErrorState message="MeetSphere could not verify your session. Check that the API is running, then try again." onRetry={refetch} />
        </div>
      </main>
    );
  }

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}>
      <TooltipProvider delayDuration={250}>
        <AppRoutes authUser={authUser} />
        <Toaster
          position="bottom-right"
          toastOptions={{
            duration: 4000,
            className: "!rounded-md !border !border-border !bg-popover !text-popover-foreground !shadow-lg",
          }}
        />
      </TooltipProvider>
    </MotionConfig>
  );
};

export default App;
