import { useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Ban, LoaderCircle, RotateCcw, Search } from "lucide-react";
import toast from "react-hot-toast";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import useAuthUser from "@/hooks/useAuthUser";
import { getAdminUsers, restoreAdminUser, suspendAdminUser } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const UsersTab = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [moderation, setModeration] = useState(null);
  const [reason, setReason] = useState("");
  const users = useInfiniteQuery({
    queryKey: queryKeys.adminUsers({ search }),
    queryFn: ({ pageParam }) => getAdminUsers({ search: search || undefined, limit: 20, cursor: pageParam || undefined }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined,
  });
  const rows = users.data?.pages.flatMap((page) => page.data) || [];
  const moderationMutation = useMutation({
    mutationFn: ({ mode, ...payload }) => mode === "suspend" ? suspendAdminUser(payload) : restoreAdminUser(payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      queryClient.invalidateQueries({ queryKey: ["moderationHistory"] });
      setModeration(null);
      setReason("");
      toast.success(variables.mode === "suspend" ? "User suspended" : "User restored");
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not update this user"),
  });

  const openModeration = (user, mode) => {
    setModeration({ user, mode });
    setReason("");
  };

  return (
    <div className="space-y-5">
      <form className="flex max-w-lg gap-2" onSubmit={(event) => { event.preventDefault(); setSearch(searchDraft.trim()); setModeration(null); }}>
        <div className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" value={searchDraft} onChange={(event) => setSearchDraft(event.target.value)} placeholder="Search name or username" /></div>
        <Button variant="outline">Search</Button>
      </form>

      {users.isLoading ? <ListSkeleton /> : users.isError ? <ErrorState onRetry={users.refetch} /> : rows.length ? (
        <>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <Table>
              <TableHeader><TableRow><TableHead>User</TableHead><TableHead>Username</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>{rows.map((user) => {
                const isSelf = user._id === authUser?._id;
                return (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">{user.fullName}{isSelf ? " (you)" : ""}</TableCell>
                    <TableCell>@{user.username}</TableCell>
                    <TableCell><Badge variant={user.accountStatus === "suspended" ? "destructive" : "secondary"}>{user.accountStatus}</Badge></TableCell>
                    <TableCell className="text-right">
                      {user.accountStatus === "suspended"
                        ? <Button variant="outline" size="sm" disabled={isSelf} onClick={() => openModeration(user, "restore")}><RotateCcw />Restore</Button>
                        : <Button variant="outline" size="sm" disabled={isSelf} onClick={() => openModeration(user, "suspend")}><Ban />Suspend</Button>}
                    </TableCell>
                  </TableRow>
                );
              })}</TableBody>
            </Table>
          </div>
          {users.hasNextPage && <div className="flex justify-center"><Button variant="outline" disabled={users.isFetchingNextPage} onClick={() => users.fetchNextPage()}>{users.isFetchingNextPage && <LoaderCircle className="animate-spin" />}Load more users</Button></div>}
        </>
      ) : <EmptyState title="No users found" description="Try a different name or username." />}

      {moderation && (
        <section className="border-t pt-6" aria-labelledby="user-moderation-heading">
          <h2 id="user-moderation-heading" className="font-semibold">{moderation.mode === "suspend" ? "Suspend" : "Restore"} {moderation.user.fullName}</h2>
          <p className="mt-2 text-sm text-muted-foreground">This action is recorded permanently in moderation history.</p>
          <div className="mt-4 space-y-2"><Label htmlFor="moderationReason">Audit reason</Label><Textarea id="moderationReason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Document the evidence and reasoning for this action." /></div>
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setModeration(null)}>Cancel</Button><Button variant={moderation.mode === "suspend" ? "destructive" : "default"} disabled={reason.trim().length < 10 || moderationMutation.isPending} onClick={() => moderationMutation.mutate({ mode: moderation.mode, userId: moderation.user._id, reason })}>{moderationMutation.isPending && <LoaderCircle className="animate-spin" />}{moderation.mode === "suspend" ? "Suspend access" : "Restore access"}</Button></div>
        </section>
      )}
    </div>
  );
};

export default UsersTab;
