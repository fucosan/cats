import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PinoLogger } from 'nestjs-pino';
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
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(CatsService.name);
  }

  create(
    createCatDto: CreateCatDto,
  ): ResultAsync<Cat, DatabaseError | CatError> {
    this.logger.info({ dto: createCatDto }, 'Creating new cat');
    // 1. Validate Business Rules
    const validationResult = this.validator.validateCreate(createCatDto);
    if (validationResult.isErr()) {
      return errAsync(validationResult.error);
    }

    const cat = this.catsRepository.create(createCatDto);
    return this.db.wrap(this.catsRepository.save(cat)).map((savedCat) => {
      this.logger.info({ catId: savedCat.id }, 'Cat created successfully');
      return savedCat;
    });
  }

  findAll(): ResultAsync<Cat[], DatabaseError> {
    this.logger.info('Finding all cats');
    return this.db.wrap(this.catsRepository.find()).map((cats) => {
      this.logger.info({ count: cats.length }, 'Found cats');
      return cats;
    });
  }

  findOne(id: number): ResultAsync<Cat, DatabaseError | NotFoundError> {
    this.logger.info({ id }, 'Finding cat by id');
    return this.db
      .wrap(this.catsRepository.findOne({ where: { id } }))
      .andThen((cat) => {
        if (!cat) {
          this.logger.warn({ id }, 'Cat not found');
          return err(new NotFoundError('Cat', id));
        }
        this.logger.info({ id }, 'Cat found');
        return ok(cat);
      });
  }

  update(
    id: number,
    updateCatDto: UpdateCatDto,
  ): ResultAsync<Cat, DatabaseError | NotFoundError | CatError> {
    this.logger.info({ id, dto: updateCatDto }, 'Updating cat');
    // 1. Validate Business Rules
    const validationResult = this.validator.validateUpdate(updateCatDto);
    if (validationResult.isErr()) {
      return errAsync(validationResult.error);
    }

    // 2. Find the cat, then update and save it
    return this.findOne(id).andThen((cat) => {
      Object.assign(cat, updateCatDto);
      return this.db.wrap(this.catsRepository.save(cat)).map((updatedCat) => {
        this.logger.info({ id }, 'Cat updated successfully');
        return updatedCat;
      });
    });
  }

  remove(id: number): ResultAsync<Cat, DatabaseError | NotFoundError> {
    this.logger.info({ id }, 'Removing cat');
    return this.findOne(id).andThen((cat) => {
      return this.db.wrap(this.catsRepository.remove(cat)).map((removedCat) => {
        this.logger.info({ id }, 'Cat removed successfully');
        return removedCat;
      });
    });
  }
}
