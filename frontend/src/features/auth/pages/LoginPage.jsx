import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import AuthLayout from "@/features/auth/components/AuthLayout";
import FieldError from "@/features/auth/components/FieldError";
import GoogleButton from "@/features/auth/components/GoogleButton";
import { loginSchema } from "@/features/auth/schemas";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { login } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const LoginPage = () => {
  const [authNotice] = useState(() => sessionStorage.getItem("meetsphere-auth-notice"));
  const queryClient = useQueryClient();
  const form = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.authUser }),
  });

  useEffect(() => {
    sessionStorage.removeItem("meetsphere-auth-notice");
  }, []);

  return (
    <AuthLayout>
      <div className="w-full">
        <p className="text-xs font-bold uppercase text-primary">Member sign in</p>
        <h1 className="mt-3 text-[32px] font-bold leading-tight sm:text-[38px]">Pick up the conversation.</h1>
        <p className="mt-3 text-[15px] leading-6 text-muted-foreground">Your partners, messages, and next practice session are waiting.</p>
        <div className="mt-7"><GoogleButton /></div>
        <div className="my-5 flex items-center gap-3"><Separator className="flex-1" /><span className="text-xs text-muted-foreground">or use email</span><Separator className="flex-1" /></div>

        {authNotice === "session-expired" && <Alert className="mb-5"><AlertDescription>Your session expired. Sign in again to continue.</AlertDescription></Alert>}
        {mutation.isError && <Alert variant="destructive" className="mb-5"><AlertDescription>{mutation.error?.response?.data?.message || "Unable to sign in. Check your details and try again."}</AlertDescription></Alert>}

        <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))} noValidate>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={Boolean(form.formState.errors.email)} {...form.register("email")} />
            <FieldError message={form.formState.errors.email?.message} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between"><Label htmlFor="password">Password</Label><Link to="/forgot-password" className="text-xs font-semibold text-primary hover:underline">Forgot password?</Link></div>
            <Input id="password" type="password" autoComplete="current-password" aria-invalid={Boolean(form.formState.errors.password)} {...form.register("password")} />
            <FieldError message={form.formState.errors.password?.message} />
          </div>
          <Button className="h-11 w-full" type="submit" variant="cobalt" disabled={mutation.isPending}>
            {mutation.isPending && <LoaderCircle className="animate-spin" />}Sign in
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">New to MeetSphere? <Link to="/signup" className="font-bold text-primary underline-offset-4 hover:underline">Create an account</Link></p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;
