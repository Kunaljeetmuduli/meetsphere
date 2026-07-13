import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { getUsernameAvailability } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const usernamePattern = /^[a-zA-Z0-9_]{3,30}$/;

const useUsernameAvailability = (value) => {
  const normalized = String(value || "").trim().toLowerCase();
  const [debouncedUsername, setDebouncedUsername] = useState(normalized);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedUsername(normalized), 350);
    return () => window.clearTimeout(timer);
  }, [normalized]);

  const query = useQuery({
    queryKey: queryKeys.usernameAvailability(debouncedUsername),
    queryFn: () => getUsernameAvailability(debouncedUsername),
    enabled: usernamePattern.test(debouncedUsername),
    staleTime: 30_000,
    retry: false,
  });

  return {
    ...query,
    isChecking: normalized !== debouncedUsername || query.isFetching,
    username: normalized,
    canCheck: usernamePattern.test(normalized),
  };
};

export default useUsernameAvailability;
