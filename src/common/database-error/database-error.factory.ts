import { Injectable, Inject } from '@nestjs/common';
import { DbErrorMapper } from './interfaces/db-mapper.interface';
import { DatabaseError } from './interfaces/db-error.interface';

@Injectable()
export class DatabaseErrorFactory {
  constructor(
    // We inject all providers registered with the token 'ERROR_MAPPERS'
    @Inject('ERROR_MAPPERS') private readonly mappers: DbErrorMapper[],
  ) {}

  create(error: any): DatabaseError {
    for (const mapper of this.mappers) {
      if (mapper.canHandle(error)) {
        return mapper.map(error);
      }
    }

    // Default Fallback
    return {
      kind: 'DB_UNKNOWN_ERROR',
      message: 'An unexpected database error occurred',
      cause: error,
    };
  }
}
