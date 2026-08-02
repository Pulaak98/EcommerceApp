import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async create(dto: CreateCategoryDto) {
    const existing =
      await this.database.connection
        .selectFrom('categories')
        .selectAll()
        .where('name', '=', dto.name)
        .executeTakeFirst();

    if (existing) {
      throw new Error(
        'Category already exists.',
      );
    }

    return this.database.connection
      .insertInto('categories')
      .values({
        name: dto.name,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findAll() {
    return this.database.connection
      .selectFrom('categories')
      .selectAll()
      .orderBy('id desc')
      .execute();
  }

  async findOne(id: number) {
    const category =
      await this.database.connection
        .selectFrom('categories')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst();

    if (!category) {
      throw new NotFoundException(
        'Category not found.',
      );
    }

    return category;
  }

  async update(
    id: number,
    dto: UpdateCategoryDto,
  ) {
    await this.findOne(id);

    return this.database.connection
      .updateTable('categories')
      .set(dto)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.database.connection
      .deleteFrom('categories')
      .where('id', '=', id)
      .execute();

    return {
      message:
        'Category deleted successfully.',
    };
  }
}