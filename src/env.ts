import { z } from "zod";

const EnvSchema = z.object({
  PORT: z.coerce.number().int().default(9112),
  EDCB_URL: z.url(),
  // EDCB は録画日時を録画機のローカル時刻で返す
  EDCB_TIME_ZONE: z.string().min(1).default("Asia/Tokyo"),
  FAILURE_WINDOW_HOURS: z.coerce.number().positive().default(24),
});

export const parseEnv = (input: unknown) => EnvSchema.parse(input);
