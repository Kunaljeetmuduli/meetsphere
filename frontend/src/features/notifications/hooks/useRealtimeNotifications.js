import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/queryKeys";
import { supabase } from "@/lib/supabase/client";

const useRealtimeNotifications = (userId) => {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userId) return undefined;

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "notifications", filter: `recipient_id=eq.${userId}` },
        () => queryClient.invalidateQueries({ queryKey: queryKeys.notifications })
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient, userId]);
};

export default useRealtimeNotifications;

