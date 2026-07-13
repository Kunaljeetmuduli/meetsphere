import { useMutation, useQueryClient } from "@tanstack/react-query";
import { logout } from "../lib/api";
import { queryKeys } from "../lib/queryKeys";

const useLogout = () => {
  const queryClient = useQueryClient();

  const {
    mutate: logoutMutation,
    isPending,
    error,
  } = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.authUser }),
  });

  return { logoutMutation, isPending, error };
};
export default useLogout;
