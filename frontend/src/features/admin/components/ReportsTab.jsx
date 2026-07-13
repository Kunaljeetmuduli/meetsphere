import { useState } from "react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import toast from "react-hot-toast";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { getAdminReports, reviewAdminReport } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const ReportsTab = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState("open");
  const [selectedReport, setSelectedReport] = useState(null);
  const [review, setReview] = useState({ decision: "dismiss", reason: "" });
  const reports = useInfiniteQuery({
    queryKey: queryKeys.adminReports({ status }),
    queryFn: ({ pageParam }) => getAdminReports({ status, limit: 20, cursor: pageParam || undefined }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => lastPage.meta?.nextCursor || undefined,
  });
  const rows = reports.data?.pages.flatMap((page) => page.data) || [];
  const reviewMutation = useMutation({
    mutationFn: reviewAdminReport,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminReports"] });
      queryClient.invalidateQueries({ queryKey: ["adminUsers"] });
      queryClient.invalidateQueries({ queryKey: ["moderationHistory"] });
      setSelectedReport(null);
      setReview({ decision: "dismiss", reason: "" });
      toast.success("Report reviewed");
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not review report"),
  });

  return (
    <div className="space-y-5">
      <div className="max-w-48">
        <Select value={status} onValueChange={(value) => { setStatus(value); setSelectedReport(null); }}>
          <SelectTrigger aria-label="Report status"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="open">Open</SelectItem>
            <SelectItem value="reviewed">Reviewed</SelectItem>
            <SelectItem value="dismissed">Dismissed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {reports.isLoading ? <ListSkeleton /> : reports.isError ? <ErrorState onRetry={reports.refetch} /> : rows.length ? (
        <>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <Table>
              <TableHeader><TableRow><TableHead>Reported user</TableHead><TableHead>Reason</TableHead><TableHead>Reporter</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
              <TableBody>{rows.map((report) => (
                <TableRow key={report.id}>
                  <TableCell className="font-medium">{report.reported?.fullName || "Deleted profile"}</TableCell>
                  <TableCell><span className="block max-w-xs truncate">{report.reason}</span></TableCell>
                  <TableCell>{report.reporter?.fullName || "Deleted profile"}</TableCell>
                  <TableCell><Badge variant="secondary">{report.status}</Badge></TableCell>
                  <TableCell className="text-right"><Button variant="outline" size="sm" disabled={report.status !== "open"} onClick={() => setSelectedReport(report)}><ShieldAlert />Review</Button></TableCell>
                </TableRow>
              ))}</TableBody>
            </Table>
          </div>
          {reports.hasNextPage && <div className="flex justify-center"><Button variant="outline" disabled={reports.isFetchingNextPage} onClick={() => reports.fetchNextPage()}>{reports.isFetchingNextPage && <LoaderCircle className="animate-spin" />}Load more reports</Button></div>}
        </>
      ) : <EmptyState title="No reports in this queue" description="Reports matching this status will appear here." />}

      {selectedReport && (
        <section className="border-t pt-6" aria-labelledby="review-heading">
          <h2 id="review-heading" className="font-semibold">Review report against {selectedReport.reported?.fullName}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{selectedReport.reason}: {selectedReport.details || "No additional details."}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-[180px_1fr]">
            <div className="space-y-2"><Label>Decision</Label><Select value={review.decision} onValueChange={(decision) => setReview((value) => ({ ...value, decision }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="dismiss">Dismiss report</SelectItem><SelectItem value="warn">Warn user</SelectItem><SelectItem value="suspend">Suspend user</SelectItem></SelectContent></Select></div>
            <div className="space-y-2"><Label htmlFor="reviewReason">Audit reason</Label><Textarea id="reviewReason" value={review.reason} onChange={(event) => setReview((value) => ({ ...value, reason: event.target.value }))} placeholder="Document the evidence and reasoning for this decision." /></div>
          </div>
          <div className="mt-4 flex justify-end gap-2"><Button variant="ghost" onClick={() => setSelectedReport(null)}>Cancel</Button><Button disabled={review.reason.trim().length < 10 || reviewMutation.isPending} onClick={() => reviewMutation.mutate({ reportId: selectedReport.id, ...review })}>{reviewMutation.isPending && <LoaderCircle className="animate-spin" />}Save decision</Button></div>
        </section>
      )}
    </div>
  );
};

export default ReportsTab;
