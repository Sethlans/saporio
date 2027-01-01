import { randomBytes } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { parseEnv } from '../env.js';

const VALID_SESSION_SECRET = 'a'.repeat(32);
const VALID_HEX_KEY = randomBytes(32).toString('hex');

describe('parseEnv', () => {
  it('applies defaults for empty env', () => {
    const config = parseEnv({});
    expect(config.NODE_ENV).toBe('development');
    expect(config.PORT).toBe(3001);
    expect(config.HOST).toBe('0.0.0.0');
    expect(config.DATABASE_PATH).toBe('./data/saporio.db');
    expect(config.SESSION_SECRET.length).toBeGreaterThanOrEqual(32);
    expect(config.SAPORIO_ENCRYPTION_KEY).toHaveLength(64);
  });

  it('uses fallbacks when optional secrets are blank in development', () => {
    const config = parseEnv({
      NODE_ENV: 'development',
      SESSION_SECRET: '',
      SAPORIO_ENCRYPTION_KEY: '   ',
    });
    expect(config.SESSION_SECRET.length).toBeGreaterThanOrEqual(32);
    expect(config.SAPORIO_ENCRYPTION_KEY).toHaveLength(64);
  });

  it('rejects empty HOST or DATABASE_PATH', () => {
    expect(() => parseEnv({ HOST: '   ' })).toThrow();
    expect(() => parseEnv({ DATABASE_PATH: '' })).toThrow();
  });

  it.each([
    { SESSION_SECRET: undefined },
    { SESSION_SECRET: 'too-short' },
    { SESSION_SECRET: ' '.repeat(32) },
  ])('rejects invalid SESSION_SECRET in production (%j)', ({ SESSION_SECRET }) => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        SESSION_SECRET,
        SAPORIO_ENCRYPTION_KEY: VALID_HEX_KEY,
      }),
    ).toThrow(/SESSION_SECRET/);
  });

  it('rejects missing SAPORIO_ENCRYPTION_KEY in production', () => {
    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: VALID_SESSION_SECRET,
      }),
    ).toThrow(/SAPORIO_ENCRYPTION_KEY/);
  });

  it('accepts 32-byte lowercase hex, uppercase hex, base64, and base64url keys', () => {
    const raw = randomBytes(32);
    const keys = [
      raw.toString('hex'),
      raw.toString('hex').toUpperCase(),
      raw.toString('base64'),
      raw.toString('base64url'),
    ];

    for (const key of keys) {
      const config = parseEnv({
        NODE_ENV: 'production',
        SESSION_SECRET: VALID_SESSION_SECRET,
        SAPORIO_ENCRYPTION_KEY: key,
      });
      expect(config.SAPORIO_ENCRYPTION_KEY).toBe(key);
    }
  });

  it.each(['abcd', 'A'.repeat(44), 'not-a-valid-key-at-all!'])(
    'rejects invalid SAPORIO_ENCRYPTION_KEY (%s)',
    (key) => {
      expect(() =>
        parseEnv({
          NODE_ENV: 'production',
          SESSION_SECRET: VALID_SESSION_SECRET,
          SAPORIO_ENCRYPTION_KEY: key,
        }),
      ).toThrow();
    },
  );
});
