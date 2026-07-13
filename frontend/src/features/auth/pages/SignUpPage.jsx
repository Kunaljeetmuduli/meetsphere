import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";

import AuthLayout from "@/features/auth/components/AuthLayout";
import FieldError from "@/features/auth/components/FieldError";
import GoogleButton from "@/features/auth/components/GoogleButton";
import { signupSchema } from "@/features/auth/schemas";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import MilestoneBurst from "@/components/motion/MilestoneBurst";
import { signup } from "@/lib/api";
import { queryKeys } from "@/lib/queryKeys";

const SignUpPage = () => {
  const queryClient = useQueryClient();
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const form = useForm({ resolver: zodResolver(signupSchema), defaultValues: { fullName: "", email: "", password: "", acceptedTerms: false } });
  const mutation = useMutation({
    mutationFn: signup,
    onSuccess: (result, values) => {
      if (!result.session) setConfirmationEmail(values.email);
      queryClient.invalidateQueries({ queryKey: queryKeys.authUser });
    },
  });

  if (confirmationEmail) {
    return (
      <AuthLayout quote="The best partnerships start with a clear hello.">
        <div className="relative w-full text-center">
          <MilestoneBurst active />
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-lime/30 text-lime-foreground"><CheckCircle2 /></span>
          <h1 className="mt-6 text-3xl font-bold">One click to go.</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">We sent a confirmation link to <strong className="text-foreground">{confirmationEmail}</strong>. Confirm it to continue onboarding.</p>
          <Button variant="outline" className="mt-6" asChild><Link to="/login">Return to sign in</Link></Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout quote="A language becomes useful when another person is part of the practice.">
      <div className="w-full">
        <p className="text-xs font-bold uppercase text-primary">Join MeetSphere</p>
        <h1 className="mt-3 text-[32px] font-bold leading-tight sm:text-[38px]">Meet someone worth talking to.</h1>
        <p className="mt-3 text-[15px] leading-6 text-muted-foreground">Build a useful profile, find a compatible partner, and start speaking.</p>
        <div className="mt-6"><GoogleButton /></div>
        <div className="my-5 flex items-center gap-3"><Separator className="flex-1" /><span className="text-xs text-muted-foreground">or use email</span><Separator className="flex-1" /></div>
        {mutation.isError && <Alert variant="destructive" className="mb-5"><AlertDescription>{mutation.error?.response?.data?.message || "Unable to create your account."}</AlertDescription></Alert>}
        <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate(values))} noValidate>
          <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" autoComplete="name" aria-invalid={Boolean(form.formState.errors.fullName)} {...form.register("fullName")} /><FieldError message={form.formState.errors.fullName?.message} /></div>
          <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" aria-invalid={Boolean(form.formState.errors.email)} {...form.register("email")} /><FieldError message={form.formState.errors.email?.message} /></div>
          <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete="new-password" aria-invalid={Boolean(form.formState.errors.password)} {...form.register("password")} /><p className="text-xs text-muted-foreground">Use 8 to 72 characters.</p><FieldError message={form.formState.errors.password?.message} /></div>
          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-muted-foreground">
              <input type="checkbox" className="mt-0.5 size-4 rounded border-input accent-[oklch(var(--primary))]" {...form.register("acceptedTerms")} />
              <span>I agree to the <Link to="/terms" className="font-medium text-foreground underline underline-offset-4">Terms</Link> and <Link to="/privacy" className="font-medium text-foreground underline underline-offset-4">Privacy Policy</Link>.</span>
            </label>
            <FieldError message={form.formState.errors.acceptedTerms?.message} />
          </div>
          <Button className="h-11 w-full" type="submit" variant="cobalt" disabled={mutation.isPending}>{mutation.isPending && <LoaderCircle className="animate-spin" />}Create account</Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-bold text-primary underline-offset-4 hover:underline">Sign in</Link></p>
      </div>
    </AuthLayout>
  );
};

export default SignUpPage;
