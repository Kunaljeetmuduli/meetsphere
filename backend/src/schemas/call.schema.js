import { z } from "zod";
import { uuid } from "./common.schema.js";

export const createCallSchema = z.object({ partnerId: uuid });
export const callIdSchema = z.object({ id: uuid });

