import "dotenv/config";
import { z } from "zod";

const EnvSchema = z.object({
  UPS_CLIENT_ID: z.string().min(1),
  UPS_CLIENT_SECRET: z.string().min(1),
  UPS_BASE_URL: z.url(),
  UPS_OAUTH_URL: z.url(),
});

export const env = EnvSchema.parse(process.env);
