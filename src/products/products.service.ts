import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async create(dto: CreateProductDto) {
    const existing =
      await this.database.connection
        .selectFrom('products')
        .selectAll()
        .where('name', '=', dto.name)
        .where(
          'category_id',
          '=',
          dto.category_id,
        )
        .executeTakeFirst();

    if (existing) {
      throw new BadRequestException(
        'Product already exists in this category.',
      );
    }

    return this.database.connection
      .insertInto('products')
      .values({
        category_id: dto.category_id,
        name: dto.name,
        description: dto.description,
        price: dto.price.toString(),
        stock: dto.stock,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async findAll(
    search?: string,
    page = 1,
    limit = 10,
  ) {
    let query =
      this.database.connection
        .selectFrom('products')
        .selectAll();

    if (search) {
      query = query.where(
        'name',
        'ilike',
        `%${search}%`,
      );
    }

    return query
      .limit(limit)
      .offset((page - 1) * limit)
      .execute();
  }

  async findOne(id: number) {
    const product =
      await this.database.connection
        .selectFrom('products')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst();

    if (!product) {
      throw new NotFoundException(
        'Product not found.',
      );
    }

    return product;
  }

  async update(
    id: number,
    dto: UpdateProductDto,
  ) {
    await this.findOne(id);

    return this.database.connection
      .updateTable('products')
      .set({
        ...dto,
        price:
          dto.price !== undefined
            ? dto.price.toString()
            : undefined,
      })
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async remove(id: number) {
    await this.findOne(id);

    await this.database.connection
      .deleteFrom('products')
      .where('id', '=', id)
      .execute();

    return {
      message:
        'Product deleted successfully.',
    };
  }
}