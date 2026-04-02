import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().optional(),
  SERVER_PORT: z.coerce.number().default(4000),
  CLIENT_URL: z.string().url().default("http://localhost:5173"),
  SUPABASE_URL: z.string().url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_JWT_SECRET: z.string().min(1),
  SUPABASE_RESUME_BUCKET: z.string().trim().min(1).default("resumes"),
  EMAIL_PROVIDER: z.enum(["resend", "sendgrid", "noop"]).default("resend"),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM_ADDRESS: z.string().email().optional(),
  RESTAURANT_NAME: z.string().trim().min(1).default("Restaurant Hiring Hub"),
  AUTO_SEND_APPLICATION_RECEIVED: z.coerce.boolean().default(false),
  CONTACT_EMAIL: z.string().trim().optional(),
  CONTACT_PHONE: z.string().trim().optional()
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  ...parsedEnv,
  SERVER_PORT: parsedEnv.PORT ?? parsedEnv.SERVER_PORT
};
