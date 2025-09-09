import { z } from 'zod';

const raw = () => {
  const anyGlobal = globalThis as unknown as { process?: { env?: Record<string, string | undefined> } };
  // @ts-ignore
  const metaEnv: Record<string, string | undefined> = typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env
    : {};
  return { ...anyGlobal.process?.env, ...metaEnv } as Record<string, string | undefined>;
};

const EnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  OLLAMA_BASE_URL: z.string().optional(),
  APP_URL_HASH_SALT: z.string().optional()
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | null = null;
export const getEnv = (): Env => {
  if (cached) return cached;
  cached = EnvSchema.parse(raw());
  return cached;
};


