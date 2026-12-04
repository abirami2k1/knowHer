/**
 * Throw this from routes/services for expected failures. The error middleware
 * turns it into the { success:false, error:{ code, message } } envelope with the
 * given HTTP status. Anything else thrown becomes a generic 500 with no details.
 */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = 'AppError';
  }
}

/**
 * True when Postgres refused a write for breaking a unique constraint (Prisma
 * P2002). Checked by code rather than class so it holds across Prisma's
 * generated-client boundaries.
 */
export function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: unknown }).code === 'P2002'
  );
}
