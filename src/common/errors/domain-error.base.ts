export abstract class DomainError {
  abstract readonly kind: string;
  constructor(public readonly message: string) {}
}
