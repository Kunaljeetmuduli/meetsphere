import { useQuery } from "@tanstack/react-query";
import { getAuthUser } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";

const useAuthUser = () => {
  const authUser = useQuery({
    queryKey: queryKeys.authUser,
    queryFn: getAuthUser,
    retry: false, // auth check
  });

  return {
    isLoading: authUser.isLoading,
    isError: authUser.isError,
    error: authUser.error,
    refetch: authUser.refetch,
    authUser: authUser.data?.user,
  };
};
export default useAuthUser;
