import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Camera, Check, LoaderCircle } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import BrandLogo from "@/components/BrandLogo";
import LanguagePill from "@/components/LanguagePill";
import UserAvatar from "@/components/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LANGUAGES, LEARNING_GOALS, PRACTICE_SESSION_MINUTES } from "@/constants";
import FieldError from "@/features/auth/components/FieldError";
import useUsernameAvailability from "@/features/auth/hooks/useUsernameAvailability";
import { onboardingFormSchema } from "@/features/onboarding/schema";
import useAuthUser from "@/hooks/useAuthUser";
import { completeOnboarding, getUsernameAvailability, uploadAvatar } from "@/lib/api";
import { cn } from "@/lib/utils";
import { queryKeys } from "@/lib/queryKeys";
import { cropAvatarImage } from "@/lib/avatar";
import {
  clearOnboardingDraft,
  readOnboardingDraft,
  writeOnboardingDraft,
} from "@/features/onboarding/storage";

const steps = [
  { title: "Your profile", description: "Help partners recognize and trust you." },
  { title: "Your languages", description: "Tell us what you speak and what you are practicing." },
  { title: "Practice preferences", description: "Shape recommendations and guided sessions." },
];
const stepFields = [
  ["fullName", "username", "location"],
  ["nativeLanguage", "learningLanguage", "proficiencyLevel", "timezone"],
  ["bio", "learningGoals", "preferredSessionMinutes", "conversationStyle"],
];
const timezones = [
  Intl.DateTimeFormat().resolvedOptions().timeZone,
  "UTC", "Asia/Kolkata", "Asia/Tokyo", "Asia/Shanghai", "Asia/Dubai", "Europe/London", "Europe/Paris", "America/New_York", "America/Chicago", "America/Los_Angeles",
].filter((value, index, values) => value && values.indexOf(value) === index);

const OnboardingPage = () => {
  const { authUser } = useAuthUser();
  const queryClient = useQueryClient();
  const initialDraft = useMemo(() => readOnboardingDraft(sessionStorage, {
    fullName: authUser?.fullName || "",
    username: authUser?.username || "",
    location: authUser?.location || "",
    profilePic: authUser?.profilePic || "",
    nativeLanguage: authUser?.nativeLanguage || "",
    learningLanguage: authUser?.learningLanguage || "",
    proficiencyLevel: authUser?.proficiencyLevel || "beginner",
    timezone: authUser?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    bio: authUser?.bio || "",
    learningGoals: authUser?.learningGoals || [],
    preferredSessionMinutes: String(authUser?.practicePreferences?.preferredSessionMinutes || "25"),
    conversationStyle: authUser?.practicePreferences?.conversationStyle || "mixed",
  }), [authUser]);
  const form = useForm({
    resolver: zodResolver(onboardingFormSchema),
    mode: "onTouched",
    defaultValues: initialDraft.values,
  });
  const [currentStep, setCurrentStep] = useState(initialDraft.step);
  const usernameAvailability = useUsernameAvailability(form.watch("username"));

  useEffect(() => {
    const subscription = form.watch((values) => {
      writeOnboardingDraft(sessionStorage, currentStep, values);
    });
    return () => subscription.unsubscribe();
  }, [currentStep, form]);

  const setStep = (next) => {
    writeOnboardingDraft(sessionStorage, next, form.getValues());
    setCurrentStep(next);
  };

  const avatarMutation = useMutation({
    mutationFn: async (file) => uploadAvatar(authUser._id, await cropAvatarImage(file)),
    onSuccess: ({ publicUrl }) => { form.setValue("profilePic", publicUrl, { shouldDirty: true }); toast.success("Avatar uploaded"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not upload avatar"),
  });
  const onboardingMutation = useMutation({
    mutationFn: (values) => completeOnboarding({
      ...values,
      practicePreferences: {
        preferredSessionMinutes: values.preferredSessionMinutes,
        conversationStyle: values.conversationStyle,
      },
    }),
    onSuccess: () => {
      clearOnboardingDraft(sessionStorage);
      toast.success("Your profile is ready");
      queryClient.invalidateQueries({ queryKey: queryKeys.authUser });
    },
    onError: (error) => toast.error(error?.response?.data?.message || "Unable to complete onboarding"),
  });

  const next = async () => {
    const valid = await form.trigger(stepFields[currentStep]);
    if (!valid) return;

    if (currentStep === 0) {
      try {
        const result = await getUsernameAvailability(form.getValues("username"));
        if (!result.available) {
          form.setError("username", { type: "validate", message: "This username is already taken" });
          return;
        }
      } catch {
        toast.error("Could not verify the username. Please try again.");
        return;
      }
    }

    setStep(Math.min(currentStep + 1, 2));
  };
  const profilePic = form.watch("profilePic");
  const selectedGoals = form.watch("learningGoals");
  const preview = form.watch();

  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b bg-card"><div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-7"><BrandLogo /></div></header>
      <div className="h-1 bg-border" aria-hidden="true"><div className="h-full bg-primary transition-[width] duration-200" style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }} /></div>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-7 sm:px-7 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-10 lg:py-10 xl:grid-cols-[220px_minmax(0,1fr)_300px]">
        <aside className="lg:sticky lg:top-10 lg:self-start">
          <p className="text-xs font-bold uppercase text-muted-foreground">Profile setup</p>
          <ol className="mt-4 flex gap-2 lg:flex-col lg:gap-1.5">
            {steps.map((item, index) => (
              <li key={item.title} aria-current={index === currentStep ? "step" : undefined} className={cn("flex min-w-0 flex-1 items-center gap-3 rounded-md p-2.5 text-sm text-muted-foreground transition-colors", index === currentStep && "bg-primary/10 text-foreground")}>
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border text-xs font-bold", index < currentStep && "border-primary bg-primary text-primary-foreground", index === currentStep && "border-primary text-primary")}>{index < currentStep ? <Check className="size-4" /> : index + 1}</span>
                <span className="hidden lg:block"><strong className="block font-bold">{item.title}</strong><span className="mt-0.5 block text-xs text-muted-foreground">{item.description}</span></span>
              </li>
            ))}
          </ol>
        </aside>

        <section className="min-w-0 bg-card px-5 py-6 sm:rounded-lg sm:px-8 sm:py-8 lg:border-l lg:bg-transparent lg:px-10 lg:py-2">
          <p className="text-xs font-bold uppercase text-primary">Step {currentStep + 1} of 3</p>
          <h1 className="mt-2 text-[28px] font-bold leading-tight">{steps[currentStep].title}</h1>
          <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{steps[currentStep].description}</p>

          <form className="mt-8" onSubmit={form.handleSubmit((values) => onboardingMutation.mutate(values))}>
            {currentStep === 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-4">
                  <UserAvatar user={{ ...authUser, profilePic }} className="size-20" />
                  <div><Label htmlFor="avatar" className="inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 hover:bg-accent"><Camera className="size-4" />{avatarMutation.isPending ? "Uploading..." : "Upload photo"}</Label><Input id="avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={avatarMutation.isPending} onChange={(event) => event.target.files?.[0] && avatarMutation.mutate(event.target.files[0])} /><p className="mt-1 text-xs text-muted-foreground">PNG, JPG, WebP, or GIF. Maximum 5 MB.</p></div>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" {...form.register("fullName")} /><FieldError message={form.formState.errors.fullName?.message} /></div>
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" autoCapitalize="none" aria-describedby="username-status" {...form.register("username")} />
                    <FieldError message={form.formState.errors.username?.message} />
                    {!form.formState.errors.username && usernameAvailability.canCheck && (
                      <p id="username-status" aria-live="polite" className={cn("flex items-center gap-1.5 text-xs", usernameAvailability.data?.available ? "text-success" : "text-muted-foreground")}>
                        {usernameAvailability.isChecking ? <LoaderCircle className="size-3.5 animate-spin" /> : usernameAvailability.data?.available ? <Check className="size-3.5" /> : null}
                        {usernameAvailability.isChecking ? "Checking availability..." : usernameAvailability.data?.available ? "Username is available" : usernameAvailability.data ? "Username is already taken" : ""}
                      </p>
                    )}
                  </div>
                </div>
                <div className="space-y-2"><Label htmlFor="location">City and country</Label><Input id="location" placeholder="Bengaluru, India" {...form.register("location")} /><FieldError message={form.formState.errors.location?.message} /></div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="grid gap-5 sm:grid-cols-2">
                {[{ name: "nativeLanguage", label: "Native language" }, { name: "learningLanguage", label: "Learning language" }].map((field) => <div className="space-y-2" key={field.name}><Label>{field.label}</Label><Controller name={field.name} control={form.control} render={({ field: control }) => <Select value={control.value} onValueChange={control.onChange}><SelectTrigger><SelectValue placeholder="Choose a language" /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language.toLowerCase()}>{language}</SelectItem>)}</SelectContent></Select>} /><FieldError message={form.formState.errors[field.name]?.message} /></div>)}
                <div className="space-y-2"><Label>Current level</Label><Controller name="proficiencyLevel" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["beginner", "intermediate", "advanced", "native"].map((level) => <SelectItem key={level} value={level}>{level[0].toUpperCase() + level.slice(1)}</SelectItem>)}</SelectContent></Select>} /></div>
                <div className="space-y-2"><Label>Timezone</Label><Controller name="timezone" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{timezones.map((timezone) => <SelectItem key={timezone} value={timezone}>{timezone.replaceAll("_", " ")}</SelectItem>)}</SelectContent></Select>} /></div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2"><Label htmlFor="bio">Introduction and practice goals</Label><Textarea id="bio" rows={4} placeholder="Tell partners what you enjoy discussing and what useful practice looks like to you." {...form.register("bio")} /><FieldError message={form.formState.errors.bio?.message} /></div>
                <fieldset><legend className="text-sm font-medium">What would you like to improve?</legend><div className="mt-3 flex flex-wrap gap-2">{LEARNING_GOALS.map((goal) => { const selected = selectedGoals.includes(goal); return <Button key={goal} type="button" variant={selected ? "secondary" : "outline"} size="sm" aria-pressed={selected} onClick={() => form.setValue("learningGoals", selected ? selectedGoals.filter((item) => item !== goal) : [...selectedGoals, goal], { shouldValidate: true, shouldDirty: true })}>{selected && <Check />}{goal}</Button>; })}</div><FieldError message={form.formState.errors.learningGoals?.message} /></fieldset>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2"><Label>Preferred session</Label><Controller name="preferredSessionMinutes" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PRACTICE_SESSION_MINUTES.map((minutes) => <SelectItem key={minutes} value={minutes}>{minutes} minutes</SelectItem>)}</SelectContent></Select>} /></div>
                  <div className="space-y-2"><Label>Conversation style</Label><Controller name="conversationStyle" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="casual">Casual</SelectItem><SelectItem value="structured">Structured</SelectItem><SelectItem value="mixed">A mix of both</SelectItem></SelectContent></Select>} /></div>
                </div>
              </div>
            )}

            <div className="mt-10 flex items-center justify-between border-t pt-6">
              <Button type="button" variant="ghost" disabled={currentStep === 0} onClick={() => setStep(currentStep - 1)}><ArrowLeft />Back</Button>
              {currentStep < 2 ? <Button type="button" onClick={next}>Continue<ArrowRight /></Button> : <Button type="submit" disabled={onboardingMutation.isPending || avatarMutation.isPending}>{onboardingMutation.isPending && <LoaderCircle className="animate-spin" />}Finish setup</Button>}
            </div>
          </form>
        </section>

        <aside className="hidden xl:block xl:border-l xl:pl-8" aria-label="Live profile preview">
          <div className="sticky top-8">
            <p className="text-xs font-bold uppercase text-violet">Live preview</p>
            <p className="mt-1 text-sm text-muted-foreground">This is how a practice partner will first meet you.</p>
            <div className="mt-5 overflow-hidden rounded-lg border bg-card">
              <div className="bg-sidebar px-5 pb-6 pt-8 text-sidebar-foreground">
                <UserAvatar user={{ ...authUser, fullName: preview.fullName, profilePic }} className="size-20 border-sidebar-border" />
                <h2 className="mt-4 truncate font-display text-xl font-bold">{preview.fullName || "Your name"}</h2>
                <p className="mt-1 truncate text-xs text-sidebar-muted">@{preview.username || "username"}</p>
              </div>
              <div className="p-5">
                <div className="flex flex-wrap gap-2"><LanguagePill language={preview.nativeLanguage} label="Native" /><LanguagePill language={preview.learningLanguage} label="Learning" /></div>
                <p className="mt-5 line-clamp-4 text-sm leading-6 text-muted-foreground">{preview.bio || "Your introduction and practice goals will appear here."}</p>
                {preview.location && <p className="mt-4 border-t pt-4 text-xs font-semibold text-muted-foreground">{preview.location}</p>}
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
};

export default OnboardingPage;
