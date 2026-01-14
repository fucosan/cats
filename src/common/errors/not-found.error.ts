import { DomainError } from './domain-error.base';

export class NotFoundError extends DomainError {
  readonly kind = 'NOT_FOUND_ERROR';

  constructor(entity: string, id: string | number) {
    super(`${entity} with ID ${id} was not found.`);
  }
}
