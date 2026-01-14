import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cat } from './cat.entity';
import { CreateCatDto } from './dto/create-cat.dto';
import { UpdateCatDto } from './dto/update-cat.dto';
import { DbResultService } from 'src/common/database-error/db-result.service';
import { DatabaseError } from 'src/common/database-error/interfaces/db-error.interface';
import { ResultAsync, err, ok, errAsync } from 'neverthrow';
import { CatsValidator } from './cats.validator';
import { CatError } from './errors/cat.errors';
import { NotFoundError } from 'src/common/errors/not-found.error';

@Injectable()
export class CatsService {
  constructor(
    @InjectRepository(Cat)
    private catsRepository: Repository<Cat>,
    private readonly db: DbResultService,
    private readonly validator: CatsValidator,
  ) {}

  create(
    createCatDto: CreateCatDto,
  ): ResultAsync<Cat, DatabaseError | CatError> {
    // 1. Validate Business Rules
    const validationResult = this.validator.validateCreate(createCatDto);
    if (validationResult.isErr()) {
      return errAsync(validationResult.error);
    }

    const cat = this.catsRepository.create(createCatDto);
    return this.db.wrap(this.catsRepository.save(cat));
  }

  findAll(): ResultAsync<Cat[], DatabaseError> {
    return this.db.wrap(this.catsRepository.find());
  }

  findOne(id: number): ResultAsync<Cat, DatabaseError | NotFoundError> {
    return this.db
      .wrap(this.catsRepository.findOne({ where: { id } }))
      .andThen((cat) => {
        if (!cat) {
          return err(new NotFoundError('Cat', id));
        }
        return ok(cat);
      });
  }

  update(
    id: number,
    updateCatDto: UpdateCatDto,
  ): ResultAsync<Cat, DatabaseError | NotFoundError | CatError> {
    // 1. Validate Business Rules
    const validationResult = this.validator.validateUpdate(updateCatDto);
    if (validationResult.isErr()) {
      return errAsync(validationResult.error);
    }

    // 2. Find the cat, then update and save it
    return this.findOne(id).andThen((cat) => {
      Object.assign(cat, updateCatDto);
      return this.db.wrap(this.catsRepository.save(cat));
    });
  }

  remove(id: number): ResultAsync<Cat, DatabaseError | NotFoundError> {
    return this.findOne(id).andThen((cat) => {
      return this.db.wrap(this.catsRepository.remove(cat));
    });
  }
}
