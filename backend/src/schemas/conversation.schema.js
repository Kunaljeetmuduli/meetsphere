import { z } from "zod";
import { uuid } from "./common.schema.js";

export const provisionConversationSchema = z.object({ partnerId: uuid });

