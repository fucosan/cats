import { DatabaseError } from './db-error.interface';

export interface DbErrorMapper {
  canHandle(error: any): boolean;
  map(error: any): DatabaseError;
}
