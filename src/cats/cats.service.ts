import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cat } from './cat.entity';
import { CreateCatDto } from './dto/create-cat.dto';
import { UpdateCatDto } from './dto/update-cat.dto';
import { DbResultService } from 'src/common/database-error/db-result.service';
import { DatabaseError } from 'src/common/database-error/interfaces/db-error.interface';
import { ResultAsync } from 'neverthrow';

@Injectable()
export class CatsService {
  constructor(
    @InjectRepository(Cat)
    private catsRepository: Repository<Cat>,
    private readonly db: DbResultService,
  ) {}

  create(createCatDto: CreateCatDto): ResultAsync<Cat, DatabaseError> {
    const cat = this.catsRepository.create(createCatDto);
    return this.db.wrap(this.catsRepository.save(cat));
  }

  async findAll(): Promise<Cat[]> {
    return await this.catsRepository.find();
  }

  async findOne(id: number): Promise<Cat> {
    const cat = await this.catsRepository.findOne({ where: { id } });
    if (!cat) {
      throw new NotFoundException(`Cat with ID ${id} not found`);
    }
    return cat;
  }

  async update(id: number, updateCatDto: UpdateCatDto): Promise<Cat> {
    const cat = await this.findOne(id);
    Object.assign(cat, updateCatDto);
    return await this.catsRepository.save(cat);
  }

  async remove(id: number): Promise<void> {
    const cat = await this.findOne(id);
    await this.catsRepository.remove(cat);
  }
}
