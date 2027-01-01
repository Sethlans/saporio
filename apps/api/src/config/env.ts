import { z } from 'zod';

const HEX_32_BYTES_REGEX = /^[0-9a-fA-F]{64}$/;
const BASE64_32_BYTES_REGEX = /^(?:[A-Za-z0-9+/]{43}=|[A-Za-z0-9_-]{43}=?)$/;

function isValidEncryptionKey(value: string): boolean {
  if (HEX_32_BYTES_REGEX.test(value)) return true;
  if (!BASE64_32_BYTES_REGEX.test(value)) return false;
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.endsWith('=') ? normalized : `${normalized}=`;
  return Buffer.from(padded, 'base64').length === 32;
}

const emptyStringToUndefined = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

export type EnvConfig = {
  NODE_ENV: 'development' | 'test' | 'production';
  PORT: number;
  HOST: string;
  DATABASE_PATH: string;
  SESSION_SECRET: string;
  SAPORIO_ENCRYPTION_KEY: string;
};

const rawEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  HOST: z.string().trim().min(1).default('0.0.0.0'),
  DATABASE_PATH: z.string().trim().min(1).default('./data/saporio.db'),
  SESSION_SECRET: z.preprocess(emptyStringToUndefined, z.string().optional()),
  SAPORIO_ENCRYPTION_KEY: z.preprocess(
    emptyStringToUndefined,
    z
      .string()
      .refine(isValidEncryptionKey, {
        message: 'SAPORIO_ENCRYPTION_KEY must be a 32-byte hex or base64 secret',
      })
      .optional(),
  ),
});

export function parseEnv(rawEnv: Record<string, string | undefined> = process.env): EnvConfig {
  const parsed = rawEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    throw new Error(`Invalid environment configuration: ${parsed.error.message}`);
  }

  const env = parsed.data;

  if (env.NODE_ENV === 'production') {
    if (!env.SESSION_SECRET || env.SESSION_SECRET.trim().length < 32) {
      throw new Error('SESSION_SECRET is required in production (min 32 characters)');
    }
    if (!env.SAPORIO_ENCRYPTION_KEY) {
      throw new Error('SAPORIO_ENCRYPTION_KEY is required in production');
    }
  }

  const sessionSecret =
    env.SESSION_SECRET ?? 'safe-dev-test-session-fallback-000000000000000000000000';
  const encryptionKey =
    env.SAPORIO_ENCRYPTION_KEY ??
    '0000000000000000000000000000000000000000000000000000000000000000';

  return {
    NODE_ENV: env.NODE_ENV,
    PORT: env.PORT,
    HOST: env.HOST,
    DATABASE_PATH: env.DATABASE_PATH,
    SESSION_SECRET: sessionSecret,
    SAPORIO_ENCRYPTION_KEY: encryptionKey,
  };
}
