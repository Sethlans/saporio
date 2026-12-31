import { z } from 'zod';

/** 32-byte secret: 64-char hex or 44-char base64. */
const SECRET_KEY_REGEX = /^[0-9a-f]{64}$|^[A-Za-z0-9_-]{44}=?$/;

export type EnvConfig = {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  HOST: string;
  DATABASE_PATH: string;
  SESSION_SECRET: string;
  SAPORIO_ENCRYPTION_KEY: string;
};

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().default('0.0.0.0'),
  DATABASE_PATH: z.string().default('./data/saporio.db'),
  SESSION_SECRET: z.string().optional(),
  SAPORIO_ENCRYPTION_KEY: z
    .string()
    .refine((v) => SECRET_KEY_REGEX.test(v), {
      message: 'SAPORIO_ENCRYPTION_KEY must be a 32-byte hex or base64 secret',
    })
    .optional(),
});

export function parseEnv(rawEnv: Record<string, string | undefined> = process.env): EnvConfig {
  const parsed = rawEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }

  const env = parsed.data;

  if (env.NODE_ENV === 'production') {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32) {
      throw new Error('SESSION_SECRET is required in production (min 32 characters)');
    }
    if (!env.SAPORIO_ENCRYPTION_KEY) {
      throw new Error('SAPORIO_ENCRYPTION_KEY is required in production');
    }
  }

  const sessionSecret = env.SESSION_SECRET ?? 'safe-dev-test-session-fallback-000000000000000000000000';
  const encryptionKey = env.SAPORIO_ENCRYPTION_KEY ?? '0000000000000000000000000000000000000000000000000000000000000000';

  return {
    NODE_ENV: env.NODE_ENV,
    PORT: env.PORT,
    HOST: env.HOST,
    DATABASE_PATH: env.DATABASE_PATH,
    SESSION_SECRET: sessionSecret,
    SAPORIO_ENCRYPTION_KEY: encryptionKey,
  };
}