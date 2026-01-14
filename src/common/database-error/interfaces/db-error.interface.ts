export type DbErrorKind =
  | 'DB_CONNECTION_ERROR'
  | 'DB_CONFLICT_ERROR'
  | 'DB_CONSTRAINT_ERROR'
  | 'DB_UNKNOWN_ERROR';

// Base Interface
export interface BaseDbError {
  kind: DbErrorKind;
  message: string;
  cause?: unknown;
}

// 1. Connection Error (Infrastructure)
export interface DbConnectionError extends BaseDbError {
  kind: 'DB_CONNECTION_ERROR';
  isRetryable: true;
}

// 2. Conflict Error (Data - e.g., Duplicate Email)
export interface DbConflictError extends BaseDbError {
  kind: 'DB_CONFLICT_ERROR';
  conflictingFields: string[];
}

// 3. Constraint Error (Data - e.g., Invalid Foreign Key)
export interface DbConstraintError extends BaseDbError {
  kind: 'DB_CONSTRAINT_ERROR';
  constraintName: string;
}

// 4. Fallback Error
export interface DbUnknownError extends BaseDbError {
  kind: 'DB_UNKNOWN_ERROR';
}

// The Union Type
export type DatabaseError =
  | DbConnectionError
  | DbConflictError
  | DbConstraintError
  | DbUnknownError;
