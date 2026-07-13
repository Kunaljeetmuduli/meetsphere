import { z } from "zod";

export const onboardingFormSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  username: z.string().trim().min(3, "Use at least 3 characters").max(30).regex(/^[a-zA-Z0-9_]+$/, "Use letters, numbers, and underscores only"),
  location: z.string().trim().min(2, "Enter a city and country").max(120),
  profilePic: z.string().max(500).optional(),
  nativeLanguage: z.string().min(1, "Choose your native language"),
  learningLanguage: z.string().min(1, "Choose a language to learn"),
  proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "native"]),
  timezone: z.string().min(2).max(64),
  bio: z.string().trim().min(10, "Write at least 10 characters").max(500),
  learningGoals: z.array(z.string()).min(1, "Choose at least one goal").max(8),
  preferredSessionMinutes: z.enum(["15", "25", "45"]),
  conversationStyle: z.enum(["casual", "structured", "mixed"]),
});

