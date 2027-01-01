import { describe, it, expect } from 'vitest';
import { ApiErrorResponseSchema, IdParamSchema, PaginationQuerySchema } from '../common.js';

describe('ApiErrorResponseSchema', () => {
  it('accepts valid error envelope with null details', () => {
    const payload = { error: { code: 'NOT_FOUND', message: 'Missing', details: null } };
    expect(ApiErrorResponseSchema.parse(payload)).toEqual(payload);
  });

  it('accepts valid error envelope with object details', () => {
    const payload = {
      error: { code: 'VALIDATION_ERROR', message: 'Bad input', details: { field: 'limit' } },
    };
    expect(ApiErrorResponseSchema.parse(payload)).toEqual(payload);
  });

  it('rejects error envelope missing code', () => {
    const result = ApiErrorResponseSchema.safeParse({ error: { message: 'Oops', details: null } });
    expect(result.success).toBe(false);
  });
});

describe('IdParamSchema', () => {
  it('accepts valid UUID', () => {
    const id = '550e8400-e29b-41d4-a716-446655440000';
    expect(IdParamSchema.parse({ id })).toEqual({ id });
  });

  it('rejects non-UUID', () => {
    expect(IdParamSchema.safeParse({ id: 'not-a-uuid' }).success).toBe(false);
  });
});

describe('PaginationQuerySchema', () => {
  it('applies defaults for empty query', () => {
    expect(PaginationQuerySchema.parse({})).toEqual({ limit: 50, offset: 0 });
  });

  it('coerces string query parameters', () => {
    expect(PaginationQuerySchema.parse({ limit: '20', offset: '10' })).toEqual({
      limit: 20,
      offset: 10,
    });
  });

  it.each([{ limit: 1.5 }, { offset: 0.5 }, { limit: 0 }, { limit: 101 }, { offset: -1 }])(
    'rejects invalid pagination values (%j)',
    (input) => {
      expect(PaginationQuerySchema.safeParse(input).success).toBe(false);
    },
  );
});
