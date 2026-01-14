import { Injectable } from '@nestjs/common';
import { DbErrorMapper } from '../interfaces/db-mapper.interface';
import { DatabaseError } from '../interfaces/db-error.interface';

@Injectable()
export class ConnectionMapper implements DbErrorMapper {
  canHandle(error: any): boolean {
    const infrastructureCodes = ['ECONNREFUSED', '57P03'];

    if (!error || typeof error !== 'object') return false;

    const errorCode = (error as { code?: unknown }).code;
    return (
      typeof errorCode === 'string' && infrastructureCodes.includes(errorCode)
    );
  }

  map(error: any): DatabaseError {
    return {
      kind: 'DB_CONNECTION_ERROR',
      message: 'Database is unavailable',
      isRetryable: true,
      cause: error,
    };
  }
}
