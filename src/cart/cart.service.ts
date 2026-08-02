import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';

@Injectable()
export class CartService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async add(userId: number, dto: AddCartItemDto) {
    const product = await this.database.connection
      .selectFrom('products')
      .selectAll()
      .where('id', '=', dto.product_id)
      .executeTakeFirst();

    if (!product) {
      throw new NotFoundException('Product not found.');
    }

    const existing = await this.database.connection
      .selectFrom('cart_items')
      .selectAll()
      .where('user_id', '=', userId)
      .where('product_id', '=', dto.product_id)
      .executeTakeFirst();

    if (existing) {
      return await this.database.connection
        .updateTable('cart_items')
        .set({
          quantity: existing.quantity + dto.quantity,
        })
        .where('id', '=', existing.id)
        .returningAll()
        .executeTakeFirstOrThrow();
    }

    return await this.database.connection
      .insertInto('cart_items')
      .values({
        user_id: userId,
        product_id: dto.product_id,
        quantity: dto.quantity,
      })
      .returningAll()
      .executeTakeFirstOrThrow();
  }

  async getCart(userId: number) {
    return await this.database.connection
      .selectFrom('cart_items')
      .innerJoin('products', 'products.id', 'cart_items.product_id')
      .select([
        'cart_items.id',
        'cart_items.quantity',
        'products.name',
        'products.price',
        'products.stock',
      ])
      .where('cart_items.user_id', '=', userId)
      .execute();
  }
}