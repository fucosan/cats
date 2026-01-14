import { DomainError } from '../../common/errors/domain-error.base';

// 1. Cat Too Old
export class CatTooOldError extends DomainError {
  readonly kind = 'CAT_TOO_OLD_ERROR';

  // The class handles the message formatting logic!
  constructor(public readonly age: number) {
    super(`This cat is ${age} years old, which is too old for registration.`);
  }
}

// 2. Invalid Breed
export class InvalidBreedError extends DomainError {
  readonly kind = 'INVALID_BREED_ERROR';

  constructor(public readonly breed: string) {
    super(`The breed '${breed}' is not recognized.`);
  }
}

// Union type for the Service signature
export type CatError = CatTooOldError | InvalidBreedError;
