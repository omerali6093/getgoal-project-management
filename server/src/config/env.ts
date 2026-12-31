import { z } from "zod";
export const env = z.object({
  JWT_SECRET: z.string().min(32),
  WEB_ORIGIN: z.string().url(),
  PORT: z.coerce.number().default(4000),
  NODE_ENV: z.string().default("development"),
}).parse(process.env);
