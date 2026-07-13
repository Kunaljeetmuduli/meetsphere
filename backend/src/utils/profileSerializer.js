const languageNameById = (languagesById, languageId) =>
  languageId ? languagesById.get(languageId)?.name?.toLowerCase() || "" : "";

export const serializeProfile = (profile, languagesById = new Map()) => {
  if (!profile) return null;

  return {
    id: profile.id,
    _id: profile.id,
    email: profile.email,
    username: profile.username,
    fullName: profile.full_name,
    bio: profile.bio || "",
    location: profile.location || "",
    profilePic: profile.avatar_path || "",
    nativeLanguage: languageNameById(languagesById, profile.native_language_id),
    learningLanguage: languageNameById(languagesById, profile.learning_language_id),
    proficiencyLevel: profile.proficiency_level,
    timezone: profile.timezone || "UTC",
    learningGoals: profile.learning_goals || [],
    practicePreferences: profile.practice_preferences || {},
    accountStatus: profile.account_status || "active",
    suspendedAt: profile.suspended_at,
    isOnboarded: profile.is_onboarded,
    createdAt: profile.created_at,
    updatedAt: profile.updated_at,
  };
};

export const serializeAuthUser = (authUser, profile, languagesById = new Map()) => {
  if (profile) {
    return {
      ...serializeProfile({ ...profile, email: authUser.email }, languagesById),
      role: authUser.app_metadata?.role || "user",
    };
  }

  return {
    id: authUser.id,
    _id: authUser.id,
    email: authUser.email,
    username: authUser.email?.split("@")[0] || "",
    fullName: authUser.user_metadata?.full_name || authUser.email?.split("@")[0] || "New user",
    bio: "",
    location: "",
    profilePic: authUser.user_metadata?.avatar_url || "",
    nativeLanguage: "",
    learningLanguage: "",
    proficiencyLevel: "beginner",
    timezone: "UTC",
    learningGoals: [],
    practicePreferences: {},
    accountStatus: "active",
    role: authUser.app_metadata?.role || "user",
    isOnboarded: false,
  };
};
