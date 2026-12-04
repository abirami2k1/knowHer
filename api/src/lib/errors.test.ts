import { describe, expect, it } from 'vitest';
import { isUniqueViolation } from './errors';

describe('isUniqueViolation', () => {
  it('recognises Prisma P2002 and nothing else', () => {
    expect(isUniqueViolation({ code: 'P2002' })).toBe(true);
    for (const value of [{ code: 'P2025' }, new Error('boom'), null, 'P2002', undefined]) {
      expect(isUniqueViolation(value)).toBe(false);
    }
  });
});
