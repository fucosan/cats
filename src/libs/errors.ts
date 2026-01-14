export type AppError = {
  type: string;
  code: number;
  message: string;
  details?: any;
  error?: Error;
};

// Database error codes
const DB_ERROR_CODES = {
  SQLITE_CONSTRAINT: 'SQLITE_CONSTRAINT',
  SQLITE_CONSTRAINT_UNIQUE: 'SQLITE_CONSTRAINT_UNIQUE',
  SQLITE_CONSTRAINT_FOREIGNKEY: 'SQLITE_CONSTRAINT_FOREIGNKEY',
};

// Helper to check database error types
export const isUniqueConstraintError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) return false;
  const err = error as any;

  // SQLite/better-sqlite3 errors
  if (
    err.code === DB_ERROR_CODES.SQLITE_CONSTRAINT_UNIQUE ||
    err.code === DB_ERROR_CODES.SQLITE_CONSTRAINT
  ) {
    return true;
  }

  // TypeORM QueryFailedError for unique constraint
  if (err.name === 'QueryFailedError' && err.message?.includes('UNIQUE')) {
    return true;
  }

  return false;
};

export const isForeignKeyConstraintError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) return false;
  const err = error as any;

  return (
    err.code === DB_ERROR_CODES.SQLITE_CONSTRAINT_FOREIGNKEY ||
    (err.name === 'QueryFailedError' && err.message?.includes('FOREIGN KEY'))
  );
};

export const extractConstraintField = (error: unknown): string | null => {
  if (typeof error !== 'object' || error === null) return null;
  const err = error as any;

  // Try to extract field name from error message
  const match = err.message?.match(/UNIQUE constraint failed: \w+\.(\w+)/);
  return match ? match[1] : null;
};

export const DBErrorFactory = {
  uniqueConstraint: (field: string, value: unknown): AppError => ({
    type: 'DB_UNIQUE_CONSTRAINT',
    code: 409,
    message: `${field} already exists`,
    details: { field, value },
  }),

  foreignKeyConstraint: (field: string): AppError => ({
    type: 'DB_FOREIGN_KEY_CONSTRAINT',
    code: 400,
    message: `Invalid reference for ${field}`,
    details: { field },
  }),

  notFound: (entity: string, id: string | number): AppError => ({
    type: 'DB_NOT_FOUND',
    code: 404,
    message: `${entity} with id ${id} not found`,
    details: { entity, id },
  }),

  invalidData: (message: string, details?: unknown): AppError => ({
    type: 'DB_INVALID_DATA',
    code: 400,
    message,
    details,
  }),

  connectionError: (message?: string): AppError => ({
    type: 'DB_CONNECTION_ERROR',
    code: 503,
    message: message || 'Database connection failed',
  }),

  timeoutError: (): AppError => ({
    type: 'DB_TIMEOUT',
    code: 504,
    message: 'Database operation timed out',
  }),

  transactionError: (message: string): AppError => ({
    type: 'DB_TRANSACTION_ERROR',
    code: 500,
    message,
  }),

  generic: (message: string, details?: unknown): AppError => ({
    type: 'DB_ERROR',
    code: 500,
    message,
    details,
  }),

  /**
   * Main entry point for handling database errors.
   * Automatically detects error type and returns appropriate AppError.
   */
  fromDatabaseError: (
    error: unknown,
    context?: { entity?: string; data?: any; operation?: string },
  ): AppError => {
    // Check for unique constraint violation
    if (isUniqueConstraintError(error)) {
      const field = extractConstraintField(error) || 'field';
      const value = context?.data?.[field];
      return DBErrorFactory.uniqueConstraint(field, value);
    }

    // Check for foreign key constraint violation
    if (isForeignKeyConstraintError(error)) {
      const field = extractConstraintField(error) || 'field';
      return DBErrorFactory.foreignKeyConstraint(field);
    }

    // Generic database error
    const operation = context?.operation || 'database operation';
    return DBErrorFactory.generic(`Failed to ${operation}`, error);
  },
};
