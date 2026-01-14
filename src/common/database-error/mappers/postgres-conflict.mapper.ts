import { Injectable } from '@nestjs/common';
import { DbErrorMapper } from '../interfaces/db-mapper.interface';
import { DatabaseError } from '../interfaces/db-error.interface';

@Injectable()
export class PostgresConflictMapper implements DbErrorMapper {
  canHandle(error: any): boolean {
    if (!error || typeof error !== 'object') return false;
    return (error as { code?: unknown }).code === '23505'; // Postgres Unique Violation
  }

  map(error: any): DatabaseError {
    const detail = (error as { detail?: string }).detail ?? '';
    return {
      kind: 'DB_CONFLICT_ERROR',
      message: 'Resource already exists',
      conflictingFields: this.extractFields(detail),
      cause: error,
    };
  }

  private extractFields(detail: string): string[] {
    const match = detail?.match(/\((.*?)\)/);
    return match ? [match[1]] : ['unknown'];
  }
}
