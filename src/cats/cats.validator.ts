// src/cats/cats.validator.ts
import { Injectable } from '@nestjs/common';
import { ok, err, Result } from 'neverthrow';
import { PinoLogger } from 'nestjs-pino';
import { CreateCatDto } from './dto/create-cat.dto';
import {
  CatTooOldError,
  InvalidBreedError,
  CatError,
} from './errors/cat.errors';
import { UpdateCatDto } from './dto/update-cat.dto';

@Injectable()
export class CatsValidator {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(CatsValidator.name);
  }

  // The public method calls all the private checks
  validateCreate(dto: CreateCatDto): Result<void, CatError> {
    // Check 1
    const ageCheck = this.validateAge(dto.age);
    if (ageCheck.isErr()) {
      this.logger.warn(
        { error: ageCheck.error, dto },
        'Cat creation validation failed: age check',
      );
      return ageCheck;
    }

    // Check 2
    const breedCheck = this.validateBreed(dto.breed);
    if (breedCheck.isErr()) {
      this.logger.warn(
        { error: breedCheck.error, dto },
        'Cat creation validation failed: breed check',
      );
      return breedCheck;
    }

    return ok(undefined);
  }

  validateUpdate(dto: UpdateCatDto): Result<void, CatError> {
    if (dto.age !== undefined) {
      const ageCheck = this.validateAge(dto.age);
      if (ageCheck.isErr()) {
        this.logger.warn(
          { error: ageCheck.error, dto },
          'Cat update validation failed: age check',
        );
        return ageCheck;
      }
    }

    if (dto.breed !== undefined) {
      const breedCheck = this.validateBreed(dto.breed);
      if (breedCheck.isErr()) {
        this.logger.warn(
          { error: breedCheck.error, dto },
          'Cat update validation failed: breed check',
        );
        return breedCheck;
      }
    }

    return ok(undefined);
  }

  // --- Private Helper Methods (Easy to read, Easy to test) ---

  private validateAge(age: number): Result<void, CatTooOldError> {
    if (age > 20) {
      return err(new CatTooOldError(age));
    }
    return ok(undefined);
  }

  private validateBreed(breed: string): Result<void, InvalidBreedError> {
    const forbidden = ['Tiger', 'Lion'];
    if (forbidden.includes(breed)) {
      return err(new InvalidBreedError(breed));
    }
    return ok(undefined);
  }
}
