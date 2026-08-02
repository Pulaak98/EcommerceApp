import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';

import { DatabaseService } from '../database/database.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly database: DatabaseService,
  ) {}

  async checkout(userId: number) {
    return this.database.transaction(async (trx) => {
      const cart = await trx
        .selectFrom('cart_items')
        .innerJoin(
          'products',
          'products.id',
          'cart_items.product_id',
        )
        .select([
          'cart_items.product_id',
          'cart_items.quantity',
          'products.price',
          'products.stock',
        ])
        .where('cart_items.user_id', '=', userId)
        .execute();

      if (cart.length === 0) {
        throw new BadRequestException('Cart is empty.');
      }

      let total = 0;

      for (const item of cart) {
        if (item.quantity > item.stock) {
          throw new BadRequestException(
            `Insufficient stock for product ${item.product_id}`,
          );
        }

        total += Number(item.price) * item.quantity;
      }

      const order = await trx
        .insertInto('orders')
        .values({
          user_id: userId,
          total: total.toString(),
          status: 'completed',
        })
        .returningAll()
        .executeTakeFirstOrThrow();

      for (const item of cart) {
        await trx
          .insertInto('order_items')
          .values({
            order_id: order.id,
            product_id: item.product_id,
            quantity: item.quantity,
            price: item.price,
          })
          .execute();

        await trx
          .updateTable('products')
          .set({
            stock: item.stock - item.quantity,
          })
          .where('id', '=', item.product_id)
          .execute();
      }

      await trx
        .deleteFrom('cart_items')
        .where('user_id', '=', userId)
        .execute();

      return order;
    });
  }

  async history(userId: number) {
    return this.database.connection
      .selectFrom('orders')
      .selectAll()
      .where('user_id', '=', userId)
      .orderBy('created_at desc')
      .execute();
  }

  async details(orderId: number, userId: number) {
    return this.database.connection
      .selectFrom('order_items')
      .innerJoin(
        'orders',
        'orders.id',
        'order_items.order_id',
      )
      .innerJoin(
        'products',
        'products.id',
        'order_items.product_id',
      )
      .select([
        'orders.id as order_id',
        'orders.total',
        'orders.status',
        'products.name',
        'order_items.quantity',
        'order_items.price',
      ])
      .where('orders.id', '=', orderId)
      .where('orders.user_id', '=', userId)
      .execute();
  }
}