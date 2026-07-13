import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, ShieldBan, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { blockUser, reportUser } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const SafetyActions = ({ user }) => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [reportOpen, setReportOpen] = useState(false);
  const [blockOpen, setBlockOpen] = useState(false);
  const [report, setReport] = useState({ reason: "Harassment or abusive behavior", details: "" });
  const reportMutation = useMutation({
    mutationFn: reportUser,
    onSuccess: () => { setReportOpen(false); toast.success("Report submitted for review"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not submit report"),
  });
  const blockMutation = useMutation({
    mutationFn: blockUser,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.friends }); queryClient.invalidateQueries({ queryKey: queryKeys.blockedUsers }); toast.success(`${user.fullName} blocked`); navigate("/discover"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not block user"),
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label={`Safety options for ${user.fullName}`}><MoreHorizontal /></Button></DropdownMenuTrigger>
        <DropdownMenuContent align="end"><DropdownMenuItem onSelect={() => setReportOpen(true)}><ShieldAlert />Report user</DropdownMenuItem><DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={() => setBlockOpen(true)}><ShieldBan />Block user</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <Sheet open={reportOpen} onOpenChange={setReportOpen}>
        <SheetContent className="overflow-y-auto"><SheetHeader><SheetTitle>Report {user.fullName}</SheetTitle><SheetDescription>Reports are private and reviewed by a MeetSphere moderator.</SheetDescription></SheetHeader><div className="mt-6 space-y-5"><div className="space-y-2"><Label>Reason</Label><Select value={report.reason} onValueChange={(reason) => setReport((value) => ({ ...value, reason }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["Harassment or abusive behavior", "Spam or scam", "Impersonation", "Inappropriate profile", "Safety concern"].map((reason) => <SelectItem key={reason} value={reason}>{reason}</SelectItem>)}</SelectContent></Select></div><div className="space-y-2"><Label htmlFor="reportDetails">Details</Label><Textarea id="reportDetails" rows={6} value={report.details} onChange={(event) => setReport((value) => ({ ...value, details: event.target.value }))} placeholder="Describe what happened. Do not include sensitive information." /></div></div><SheetFooter className="mt-6"><Button disabled={reportMutation.isPending} onClick={() => reportMutation.mutate({ reportedId: user._id, ...report })}>Submit report</Button></SheetFooter></SheetContent>
      </Sheet>
      <AlertDialog open={blockOpen} onOpenChange={setBlockOpen}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Block {user.fullName}?</AlertDialogTitle><AlertDialogDescription>This removes your connection and prevents new conversations until you unblock them.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={blockMutation.isPending} onClick={() => blockMutation.mutate(user._id)}>Block user</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default SafetyActions;
