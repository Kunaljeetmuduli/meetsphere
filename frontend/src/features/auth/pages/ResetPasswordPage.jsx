import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthLayout from "../components/AuthLayout";
import FieldError from "../components/FieldError";
import { resetPasswordSchema } from "../schemas";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { logout, updatePassword } from "@/lib/api";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const form = useForm({ resolver: zodResolver(resetPasswordSchema), defaultValues: { password: "", confirmPassword: "" } });
  const mutation = useMutation({
    mutationFn: ({ password }) => updatePassword(password),
    onSuccess: async () => {
      await logout();
      toast.success("Password updated. Sign in with your new password.");
      navigate("/login", { replace: true });
    },
  });

  return (
    <AuthLayout>
      <div className="w-full">
        <p className="text-xs font-bold uppercase text-primary">Secure your account</p>
        <h1 className="mt-2 text-[30px] font-bold leading-tight">Choose a new password</h1>
        <p className="mt-2 text-[15px] leading-6 text-muted-foreground">Use a password you have not used for this account before.</p>
        {mutation.isError && <Alert variant="destructive" className="mt-5"><AlertDescription>{mutation.error?.response?.data?.message || "The recovery link may have expired. Request a new one."}</AlertDescription></Alert>}
        <form className="mt-7 space-y-5" onSubmit={form.handleSubmit((values) => mutation.mutate(values))}>
          <div className="space-y-2"><Label htmlFor="password">New password</Label><Input id="password" type="password" autoComplete="new-password" {...form.register("password")} /><FieldError message={form.formState.errors.password?.message} /></div>
          <div className="space-y-2"><Label htmlFor="confirmPassword">Confirm password</Label><Input id="confirmPassword" type="password" autoComplete="new-password" {...form.register("confirmPassword")} /><FieldError message={form.formState.errors.confirmPassword?.message} /></div>
          <Button className="h-11 w-full" disabled={mutation.isPending}>{mutation.isPending && <LoaderCircle className="animate-spin" />}Update password</Button>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ResetPasswordPage;
