import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
  CLIENT_URL: z.url(),
  MONGO_URI: z.string().min(1),
  JWT_ACCESS_SECRET : z.string().min(32),
  JWT_REFRESH_SECRET : z.string().min(32),
  GOOGLE_CLIENT_ID : z.string().min(1),
  GOOGLE_CLIENT_SECRET : z.string().min(1),
  GOOGLE_CLIENT_CALLBACK : z.url(),
  RESEND_API_KEY : z.string().min(1),
  EMAIL_FROM : z.string().min(1),
  EMAIL_VERIFY_SECRET : z.string().min(32),
  CLOUDINARY_CLOUD_NAME : z.string().min(1),
  CLOUDINARY_API_KEY : z.string().min(1),
  CLOUDINARY_API_SECRET : z.string().min(1)
});

export const env = envSchema.parse(process.env);