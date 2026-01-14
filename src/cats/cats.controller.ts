import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ConflictException,
  ServiceUnavailableException,
  InternalServerErrorException,
  BadRequestException,
} from '@nestjs/common';
import { CatsService } from './cats.service';
import { CreateCatDto } from './dto/create-cat.dto';
import { UpdateCatDto } from './dto/update-cat.dto';
import { Cat } from './cat.entity';
import { DatabaseError } from 'src/common/database-error/interfaces/db-error.interface';
import { CatError } from './errors/cat.errors';
import { NotFoundError } from 'src/common/errors/not-found.error';

@Controller('cats')
export class CatsController {
  constructor(private readonly catsService: CatsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createCatDto: CreateCatDto): Promise<Cat> {
    const result = await this.catsService.create(createCatDto);
    return result.match(
      (cat) => cat,
      (err) => this.handleError(err),
    );
  }

  @Get()
  async findAll(): Promise<Cat[]> {
    const result = await this.catsService.findAll();
    return result.match(
      (cats) => cats,
      (err) => this.handleError(err),
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string): Promise<Cat> {
    const result = await this.catsService.findOne(+id);
    return result.match(
      (cat) => cat,
      (err) => this.handleError(err),
    );
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCatDto: UpdateCatDto,
  ): Promise<Cat> {
    const result = await this.catsService.update(+id, updateCatDto);
    return result.match(
      (cat) => cat,
      (err) => this.handleError(err),
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    const result = await this.catsService.remove(+id);
    return result.match(
      () => undefined,
      (err) => this.handleError(err),
    );
  }

  private handleError(err: DatabaseError | CatError | NotFoundError): never {
    switch (err.kind) {
      case 'CAT_TOO_OLD_ERROR':
      case 'INVALID_BREED_ERROR':
        throw new BadRequestException(err.message);
      case 'DB_CONFLICT_ERROR':
        throw new ConflictException(err.message);
      case 'DB_CONNECTION_ERROR':
        throw new ServiceUnavailableException(err.message);
      case 'NOT_FOUND_ERROR':
        throw new BadRequestException(err.message);
      default:
        throw new InternalServerErrorException(err.message);
    }
  }
}
