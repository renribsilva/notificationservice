import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  HOST: z.string().default("0.0.0.0"),

  PORT: z.coerce.number().int().positive().default(3000),

  INTERNAL_API_KEY: z.string().min(1),

  EVENT_TOKEN_SECRET: z.string().min(1),
});

export const env = envSchema.parse(process.env);
