import { useInfiniteQuery } from "@tanstack/react-query";
import { FileClock, LoaderCircle } from "lucide-react";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getModerationHistory } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const actionLabels = {
  dismiss_report: "Report dismissed",
  warn: "Warning issued",
  suspend: "Account suspended",
  restore: "Account restored",
};

const ModerationHistoryTab = () => {
  const history = useInfiniteQuery({
    queryKey: queryKeys.moderationHistory(),
    queryFn: ({ pageParam }) => getModerationHistory({ limit: 20, cursor: pageParam || undefined }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined,
  });
  const rows = history.data?.pages.flatMap((page) => page.data) || [];

  if (history.isLoading) return <ListSkeleton />;
  if (history.isError) return <ErrorState onRetry={history.refetch} />;
  if (!rows.length) return <EmptyState icon={FileClock} title="No moderation actions yet" description="Warnings, suspensions, restorations, and dismissed reports will be recorded here." />;

  return (
    <div className="space-y-5">
      <div className="overflow-x-auto rounded-lg border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Action</TableHead><TableHead>User</TableHead><TableHead>Administrator</TableHead><TableHead>Reason</TableHead><TableHead>Date</TableHead></TableRow></TableHeader>
          <TableBody>{rows.map((entry) => (
            <TableRow key={entry.id}>
              <TableCell><Badge variant={entry.action === "suspend" ? "destructive" : "secondary"}>{actionLabels[entry.action] || entry.action}</Badge></TableCell>
              <TableCell className="font-medium">{entry.target?.fullName || "Deleted profile"}</TableCell>
              <TableCell>{entry.admin?.fullName || "Deleted administrator"}</TableCell>
              <TableCell><span className="block max-w-md whitespace-normal text-sm text-muted-foreground">{entry.reason}</span></TableCell>
              <TableCell className="whitespace-nowrap text-sm">{new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(entry.createdAt))}</TableCell>
            </TableRow>
          ))}</TableBody>
        </Table>
      </div>
      {history.hasNextPage && <div className="flex justify-center"><Button variant="outline" disabled={history.isFetchingNextPage} onClick={() => history.fetchNextPage()}>{history.isFetchingNextPage && <LoaderCircle className="animate-spin" />}Load more history</Button></div>}
    </div>
  );
};

export default ModerationHistoryTab;
