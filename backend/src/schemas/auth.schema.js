import { z } from "zod";

const optionalText = (max) => z.string().trim().max(max).optional();

export const onboardingSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  username: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),
  bio: z.string().trim().min(10).max(500),
  nativeLanguage: z.string().trim().min(2).max(60),
  learningLanguage: z.string().trim().min(2).max(60),
  location: z.string().trim().min(2).max(120),
  profilePic: optionalText(500),
  proficiencyLevel: z.enum(["beginner", "intermediate", "advanced", "native"]).optional(),
  timezone: z.string().trim().min(2).max(64).default("UTC"),
  learningGoals: z.array(z.string().trim().min(2).max(80)).max(8).default([]),
  practicePreferences: z
    .object({
      preferredSessionMinutes: z.enum(["15", "25", "45"]).optional(),
      conversationStyle: z.enum(["casual", "structured", "mixed"]).optional(),
    })
    .default({}),
});

export const deleteAccountSchema = z.object({
  confirmation: z.literal("DELETE"),
});

export const usernameAvailabilityQuerySchema = z.object({
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_]+$/),
});
