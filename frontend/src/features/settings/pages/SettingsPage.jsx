import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Camera, Check, LoaderCircle, Moon, Sun, Trash2, UserX } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import { EmptyState, ErrorState, ListSkeleton } from "@/components/DataState";
import PageHeader from "@/components/PageHeader";
import ProfileRow from "@/components/ProfileRow";
import UserAvatar from "@/components/UserAvatar";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { LANGUAGES, LEARNING_GOALS, PRACTICE_SESSION_MINUTES } from "@/constants";
import FieldError from "@/features/auth/components/FieldError";
import useUsernameAvailability from "@/features/auth/hooks/useUsernameAvailability";
import { profileEditSchema } from "@/features/profiles/schema";
import useAuthUser from "@/hooks/useAuthUser";
import { cropAvatarImage } from "@/lib/avatar";
import {
  deleteAccount,
  getUsernameAvailability,
  getBlockedUsers,
  getNotificationPreferences,
  unblockUser,
  updateNotificationPreferences,
  updateProfile,
  uploadAvatar,
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { queryKeys } from "@/lib/queryKeys";
import { useThemeStore } from "@/store/useThemeStore";

const preferenceLabels = {
  connectionRequests: ["Connection requests", "When another learner wants to connect."],
  connectionUpdates: ["Connection updates", "When a request is accepted, declined, or removed."],
  practiceSessions: ["Practice sessions", "Guided-session invitations and starts."],
  calls: ["Calls", "Video-call invitations and activity."],
};

const SettingsPage = () => {
  const { authUser } = useAuthUser();
  const { theme, setTheme } = useThemeStore();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [preferenceDraft, setPreferenceDraft] = useState(null);
  const form = useForm({
    resolver: zodResolver(profileEditSchema),
    defaultValues: {
      fullName: authUser?.fullName || "",
      username: authUser?.username || "",
      bio: authUser?.bio || "",
      location: authUser?.location || "",
      nativeLanguage: authUser?.nativeLanguage || "",
      learningLanguage: authUser?.learningLanguage || "",
      proficiencyLevel: authUser?.proficiencyLevel || "beginner",
      timezone: authUser?.timezone || "UTC",
      learningGoals: authUser?.learningGoals || [],
      practicePreferences: {
        preferredSessionMinutes: String(authUser?.practicePreferences?.preferredSessionMinutes || "25"),
        conversationStyle: authUser?.practicePreferences?.conversationStyle || "mixed",
      },
      profilePic: authUser?.profilePic || "",
    },
  });
  const usernameAvailability = useUsernameAvailability(form.watch("username"));
  const preferences = useQuery({ queryKey: queryKeys.notificationPreferences, queryFn: getNotificationPreferences });
  const blockedUsers = useQuery({ queryKey: queryKeys.blockedUsers, queryFn: getBlockedUsers });
  useEffect(() => { if (preferences.data) setPreferenceDraft(preferences.data); }, [preferences.data]);

  const avatarMutation = useMutation({
    mutationFn: async (file) => uploadAvatar(authUser._id, await cropAvatarImage(file)),
    onSuccess: ({ publicUrl }) => {
      form.setValue("profilePic", publicUrl, { shouldDirty: true });
      toast.success("New avatar is ready. Save your profile to apply it.");
    },
    onError: (error) => toast.error(error?.message || error?.response?.data?.message || "Could not prepare avatar"),
  });
  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.authUser }); toast.success("Profile updated"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not update profile"),
  });
  const preferencesMutation = useMutation({
    mutationFn: updateNotificationPreferences,
    onSuccess: (data) => { setPreferenceDraft(data); queryClient.setQueryData(queryKeys.notificationPreferences, data); toast.success("Notification preferences saved"); },
    onError: () => toast.error("Could not save notification preferences"),
  });
  const unblockMutation = useMutation({
    mutationFn: unblockUser,
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: queryKeys.blockedUsers }); toast.success("User unblocked"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not unblock user"),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => { queryClient.clear(); navigate("/signup", { replace: true }); toast.success("Your account has been deleted"); },
    onError: (error) => toast.error(error?.response?.data?.message || "Could not delete account"),
  });
  const profilePic = form.watch("profilePic");
  const selectedGoals = form.watch("learningGoals");
  const submitProfile = async (values) => {
    try {
      const result = await getUsernameAvailability(values.username);
      if (!result.available) {
        form.setError("username", { type: "validate", message: "This username is already taken" });
        return;
      }
      profileMutation.mutate(values);
    } catch {
      toast.error("Could not verify the username. Please try again.");
    }
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-7 sm:py-10 lg:px-10">
      <PageHeader eyebrow="Account controls" title="Settings" description="Manage your profile, notifications, privacy, appearance, and account." />
      <Tabs defaultValue="profile" className="mt-8 grid gap-7 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-10">
        <TabsList className="h-auto w-full justify-start overflow-x-auto lg:sticky lg:top-8 lg:flex-col lg:items-stretch lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
          {[["profile", "Profile"], ["notifications", "Notifications"], ["privacy", "Privacy"], ["appearance", "Appearance"], ["account", "Account"]].map(([value, label]) => <TabsTrigger key={value} value={value} className="justify-start lg:w-full lg:data-[state=active]:bg-primary/10 lg:data-[state=active]:text-primary lg:data-[state=active]:shadow-none">{label}</TabsTrigger>)}
        </TabsList>

        <div className="min-w-0">
          <TabsContent value="profile" className="mt-0 lg:border-l lg:pl-10">
            <h2 className="text-lg font-semibold">Profile details</h2><p className="mt-1 text-sm text-muted-foreground">Keep your languages and goals current so recommendations stay useful.</p>
            <form className="mt-6 space-y-5" onSubmit={form.handleSubmit(submitProfile)}>
              <div className="flex flex-wrap items-center gap-4 border-b pb-5">
                <UserAvatar user={{ ...authUser, profilePic }} className="size-20" />
                <div className="flex flex-wrap gap-2">
                  <Label htmlFor="settings-avatar" className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium hover:bg-accent">
                    {avatarMutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <Camera className="size-4" />}
                    Replace photo
                  </Label>
                  <Input id="settings-avatar" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={avatarMutation.isPending} onChange={(event) => event.target.files?.[0] && avatarMutation.mutate(event.target.files[0])} />
                  {profilePic && <Button type="button" variant="outline" onClick={() => form.setValue("profilePic", "", { shouldDirty: true })}><Trash2 />Remove</Button>}
                </div>
                <p className="basis-full text-xs text-muted-foreground">Images are centered and cropped to a square. PNG, JPG, WebP, or GIF up to 5 MB.</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" {...form.register("fullName")} /><FieldError message={form.formState.errors.fullName?.message} /></div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" autoCapitalize="none" aria-describedby="settings-username-status" {...form.register("username")} />
                  <FieldError message={form.formState.errors.username?.message} />
                  {!form.formState.errors.username && usernameAvailability.canCheck && (
                    <p id="settings-username-status" aria-live="polite" className={cn("flex items-center gap-1.5 text-xs", usernameAvailability.data?.available ? "text-success" : "text-muted-foreground")}>
                      {usernameAvailability.isChecking ? <LoaderCircle className="size-3.5 animate-spin" /> : null}
                      {usernameAvailability.isChecking ? "Checking availability..." : usernameAvailability.data?.available ? "Username is available" : usernameAvailability.data ? "Username is already taken" : ""}
                    </p>
                  )}
                </div>
              </div>
              <div className="space-y-2"><Label htmlFor="bio">Introduction</Label><Textarea id="bio" rows={4} {...form.register("bio")} /><FieldError message={form.formState.errors.bio?.message} /></div>
              <div className="space-y-2"><Label htmlFor="location">City and country</Label><Input id="location" {...form.register("location")} /></div>
              <div className="grid gap-5 sm:grid-cols-2">{[["nativeLanguage", "Native language"], ["learningLanguage", "Learning language"]].map(([name, label]) => <div className="space-y-2" key={name}><Label>{label}</Label><Controller name={name} control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language.toLowerCase()}>{language}</SelectItem>)}</SelectContent></Select>} /></div>)}</div>
              <div className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label>Proficiency</Label><Controller name="proficiencyLevel" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["beginner", "intermediate", "advanced", "native"].map((level) => <SelectItem key={level} value={level}>{level}</SelectItem>)}</SelectContent></Select>} /></div><div className="space-y-2"><Label htmlFor="timezone">Timezone</Label><Input id="timezone" {...form.register("timezone")} /></div></div>
              <fieldset className="border-y py-5">
                <legend className="px-1 text-sm font-medium">Learning goals</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {LEARNING_GOALS.map((goal) => {
                    const selected = selectedGoals.includes(goal);
                    return <Button key={goal} type="button" variant={selected ? "secondary" : "outline"} size="sm" aria-pressed={selected} onClick={() => form.setValue("learningGoals", selected ? selectedGoals.filter((item) => item !== goal) : [...selectedGoals, goal], { shouldDirty: true, shouldValidate: true })}>{selected && <Check />}{goal}</Button>;
                  })}
                </div>
                <FieldError message={form.formState.errors.learningGoals?.message} />
              </fieldset>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2"><Label>Preferred session</Label><Controller name="practicePreferences.preferredSessionMinutes" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{PRACTICE_SESSION_MINUTES.map((minutes) => <SelectItem key={minutes} value={minutes}>{minutes} minutes</SelectItem>)}</SelectContent></Select>} /></div>
                <div className="space-y-2"><Label>Conversation style</Label><Controller name="practicePreferences.conversationStyle" control={form.control} render={({ field }) => <Select value={field.value} onValueChange={field.onChange}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="casual">Casual</SelectItem><SelectItem value="structured">Structured</SelectItem><SelectItem value="mixed">A mix of both</SelectItem></SelectContent></Select>} /></div>
              </div>
              <div className="flex justify-end"><Button disabled={profileMutation.isPending || avatarMutation.isPending}>{profileMutation.isPending && <LoaderCircle className="animate-spin" />}Save profile</Button></div>
            </form>
          </TabsContent>

          <TabsContent value="notifications" className="mt-0 lg:border-l lg:pl-10">
            <h2 className="text-lg font-semibold">Notification preferences</h2><p className="mt-1 text-sm text-muted-foreground">Choose which product events should notify you.</p>
            {preferences.isLoading ? <div className="mt-6"><ListSkeleton rows={4} /></div> : preferences.isError ? <div className="mt-6"><ErrorState onRetry={preferences.refetch} /></div> : !preferenceDraft ? <div className="mt-6"><ListSkeleton rows={4} /></div> : <div className="mt-6 divide-y border-y">{Object.entries(preferenceLabels).map(([key, [title, description]]) => <div className="flex items-center justify-between gap-4 py-4" key={key}><div><Label htmlFor={key}>{title}</Label><p className="mt-1 text-sm text-muted-foreground">{description}</p></div><Switch id={key} checked={preferenceDraft[key]} onCheckedChange={(checked) => setPreferenceDraft((value) => ({ ...value, [key]: checked }))} /></div>)}</div>}
            <div className="mt-4 flex justify-end"><Button disabled={!preferenceDraft || preferencesMutation.isPending} onClick={() => preferencesMutation.mutate(preferenceDraft)}>Save preferences</Button></div>
          </TabsContent>

          <TabsContent value="privacy" className="mt-0 lg:border-l lg:pl-10">
            <h2 className="text-lg font-semibold">Blocked users</h2><p className="mt-1 text-sm text-muted-foreground">Blocked users cannot connect or start conversations with you.</p>
            <div className="mt-6">{blockedUsers.isLoading ? <ListSkeleton rows={2} /> : blockedUsers.isError ? <ErrorState onRetry={blockedUsers.refetch} /> : blockedUsers.data?.length ? <div className="content-list">{blockedUsers.data.map((user) => <ProfileRow key={user._id} user={user} actions={<Button variant="outline" disabled={unblockMutation.isPending} onClick={() => unblockMutation.mutate(user._id)}>Unblock</Button>} />)}</div> : <EmptyState title="No blocked users" description="People you block will be listed here so you can reverse the decision later." />}</div>
          </TabsContent>

          <TabsContent value="appearance" className="mt-0 lg:border-l lg:pl-10">
            <h2 className="text-lg font-semibold">Appearance</h2><p className="mt-1 text-sm text-muted-foreground">Choose the theme used on this device.</p>
            <div className="mt-5 grid max-w-lg grid-cols-2 gap-3">{[{ value: "light", label: "Light", icon: Sun }, { value: "dark", label: "Dark", icon: Moon }].map((option) => { const Icon = option.icon; return <Button key={option.value} variant="outline" className={cn("h-20 flex-col", theme === option.value && "border-primary bg-accent")} onClick={() => setTheme(option.value)} aria-pressed={theme === option.value}><Icon />{option.label}</Button>; })}</div>
          </TabsContent>

          <TabsContent value="account" className="mt-0 space-y-6 lg:border-l lg:pl-10">
            <div><h2 className="text-lg font-semibold">Delete account</h2><p className="mt-1 text-sm text-muted-foreground">Permanently remove your authentication identity, profile, connections, sessions, uploaded avatars, and Stream access.</p></div>
            <Alert variant="destructive"><UserX /><AlertTitle>This cannot be undone</AlertTitle><AlertDescription>Type DELETE below to enable permanent account deletion.</AlertDescription></Alert>
            <div className="max-w-sm space-y-2"><Label htmlFor="deleteConfirmation">Confirmation</Label><Input id="deleteConfirmation" value={deleteConfirmation} onChange={(event) => setDeleteConfirmation(event.target.value)} placeholder="DELETE" /></div>
            <Button variant="destructive" disabled={deleteConfirmation !== "DELETE" || deleteMutation.isPending} onClick={() => deleteMutation.mutate()}>{deleteMutation.isPending && <LoaderCircle className="animate-spin" />}Delete my account</Button>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
};

export default SettingsPage;
