import { Injectable } from '@nestjs/common';
import { ResultAsync } from 'neverthrow';
import { DatabaseErrorFactory } from './database-error.factory';
import { DatabaseError } from './interfaces/db-error.interface';

@Injectable()
export class DbResultService {
  constructor(private readonly factory: DatabaseErrorFactory) {}

  wrap<T>(promise: Promise<T>): ResultAsync<T, DatabaseError> {
    return ResultAsync.fromPromise(promise, (error) =>
      this.factory.create(error),
    );
  }
}
