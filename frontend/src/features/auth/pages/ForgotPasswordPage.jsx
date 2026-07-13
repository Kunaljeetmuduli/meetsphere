import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import AuthLayout from "../components/AuthLayout";
import FieldError from "../components/FieldError";
import { forgotPasswordSchema } from "../schemas";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/lib/api";

const ForgotPasswordPage = () => {
  const [sentTo, setSentTo] = useState("");
  const form = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { email: "" } });
  const mutation = useMutation({ mutationFn: requestPasswordReset, onSuccess: (_, email) => setSentTo(email) });

  return (
    <AuthLayout>
      <div className="w-full">
        {sentTo ? (
          <div className="text-center">
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-primary"><CheckCircle2 /></span>
            <h1 className="mt-5 text-2xl font-bold">Reset link sent</h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">If an account exists for <strong className="text-foreground">{sentTo}</strong>, a password reset link is on its way.</p>
            <Button variant="outline" className="mt-6" asChild><Link to="/login">Return to sign in</Link></Button>
          </div>
        ) : (
          <>
            <p className="text-xs font-bold uppercase text-primary">Account recovery</p>
            <h1 className="mt-2 text-[30px] font-bold leading-tight">Reset your password</h1>
            <p className="mt-2 text-[15px] leading-6 text-muted-foreground">Enter your account email and we will send a secure recovery link.</p>
            {mutation.isError && <Alert variant="destructive" className="mt-5"><AlertDescription>{mutation.error?.response?.data?.message || "Unable to send the reset email."}</AlertDescription></Alert>}
            <form className="mt-7 space-y-5" onSubmit={form.handleSubmit(({ email }) => mutation.mutate(email))}>
              <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" {...form.register("email")} /><FieldError message={form.formState.errors.email?.message} /></div>
              <Button className="h-11 w-full" disabled={mutation.isPending}>{mutation.isPending && <LoaderCircle className="animate-spin" />}Send reset link</Button>
            </form>
            <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-primary hover:underline">Back to sign in</Link></p>
          </>
        )}
      </div>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
