import { z } from "zod";

export const profileEditSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(80),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/, "Use letters, numbers, and underscores only"),
  bio: z.string().trim().min(10, "Write at least 10 characters").max(500),
  location: z.string().trim().min(2).max(120),
  nativeLanguage: z.string().min(1),
  learningLanguage: z.string().min(1),
  proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "native"]),
  timezone: z.string().min(2).max(64),
  learningGoals: z.array(z.string()).min(1, "Choose at least one goal").max(8),
  practicePreferences: z.object({
    preferredSessionMinutes: z.enum(["15", "25", "45"]),
    conversationStyle: z.enum(["casual", "structured", "mixed"]),
  }),
  profilePic: z.string().max(500).optional(),
});
