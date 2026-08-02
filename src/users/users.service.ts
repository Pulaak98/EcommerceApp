import { Injectable, ConflictException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class UsersService {
  constructor(private readonly database: DatabaseService) {}

  async findByEmail(email: string) {
    return await this.database.connection
      .selectFrom('users')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst();
  }

  async create(user: {
    name: string;
    email: string;
    password: string;
    role: 'admin' | 'customer';
  }) {
    const existing = await this.findByEmail(user.email);

    if (existing) {
      throw new ConflictException('Email already exists.');
    }

    const created = await this.database.connection
      .insertInto('users')
      .values(user)
      .returningAll()
      .executeTakeFirstOrThrow();

    return created;
  }
}