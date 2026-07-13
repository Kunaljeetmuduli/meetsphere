import { z } from "zod";

export const usernameParamSchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
  bio: z.string().trim().min(10).max(500),
  nativeLanguage: z.string().trim().min(2).max(60),
  learningLanguage: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(120),
  profilePic: z.string().trim().max(500).optional(),
  proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "native"]),
  timezone: z.string().trim().min(2).max(64),
  learningGoals: z.array(z.string().trim().min(2).max(80)).min(1).max(8),
  practicePreferences: z.object({
    preferredSessionMinutes: z.enum(["15", "25", "45"]).optional(),
    conversationStyle: z.enum(["casual", "structured", "mixed"]).optional(),
  }),
});
