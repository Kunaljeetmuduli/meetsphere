import { z } from "zod";

export const uuid = z.string().uuid();

export const idParamSchema = z.object({
  id: uuid,
});

export const profileIdParamSchema = z.object({
  profileId: uuid,
});
