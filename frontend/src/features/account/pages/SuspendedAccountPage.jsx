import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, LoaderCircle, LogOut, ShieldAlert, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import BrandLogo from "@/components/BrandLogo";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useAuthUser from "@/hooks/useAuthUser";
import { deleteAccount, logout } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const SuspendedAccountPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [confirmation, setConfirmation] = useState("");
  const signOutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: queryKeys.authUser });
      navigate("/login", { replace: true });
    },
    onError: () => toast.error("Could not sign out. Please try again."),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.clear();
      navigate("/signup", { replace: true });
      toast.success("Your account has been deleted");
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not delete account"),
  });
  const suspendedOn = authUser?.suspendedAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "long" }).format(new Date(authUser.suspendedAt))
    : null;

  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-[72px] max-w-5xl items-center justify-between px-4 sm:px-7">
          <BrandLogo />
          <Button variant="ghost" disabled={signOutMutation.isPending} onClick={() => signOutMutation.mutate()}>
            {signOutMutation.isPending ? <LoaderCircle className="animate-spin" /> : <LogOut />}Sign out
          </Button>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 sm:px-7 lg:grid-cols-[minmax(0,1fr)_320px] lg:py-16">
        <section>
          <div className="grid size-12 place-items-center rounded-lg border border-destructive/20 bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" />
          </div>
          <p className="mt-7 text-xs font-bold uppercase text-destructive">Account restricted</p>
          <h1 className="mt-2 text-3xl font-bold">Your MeetSphere account is suspended</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-muted-foreground">
            You can sign in to review this status and delete your account, but discovery, connections, messaging, calls, and practice sessions are unavailable.
          </p>

          <Alert className="mt-8">
            <AlertTriangle />
            <AlertTitle>Moderation reason{suspendedOn ? `, ${suspendedOn}` : ""}</AlertTitle>
            <AlertDescription>{authUser?.suspensionReason || "Your account requires administrator review."}</AlertDescription>
          </Alert>

          <div className="mt-8 border-t pt-7">
            <h2 className="text-lg font-semibold">Request a review</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Contact the MeetSphere administrator and include your account email, <strong className="text-foreground">{authUser?.email}</strong>, plus any context that may help review the decision. Moderation actions remain in the audit history.
            </p>
          </div>
        </section>

        <aside className="self-start border-t pt-7 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <h2 className="text-sm font-semibold">Delete account</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Permanently remove your profile, connections, sessions, uploaded avatar, and authentication identity.</p>
          <div className="mt-5 space-y-2">
            <Label htmlFor="suspended-delete">Type DELETE to confirm</Label>
            <Input id="suspended-delete" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder="DELETE" />
          </div>
          <Button className="mt-4 w-full" variant="destructive" disabled={confirmation !== "DELETE" || deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>
            {deleteMutation.isPending ? <LoaderCircle className="animate-spin" /> : <Trash2 />}Delete my account
          </Button>
        </aside>
      </div>
    </main>
  );
};

export default SuspendedAccountPage;
