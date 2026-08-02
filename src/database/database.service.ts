import {
  Injectable,
  OnModuleDestroy,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Kysely,
  PostgresDialect,
} from 'kysely';
import { Pool } from 'pg';

import { Database } from './types';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly db: Kysely<Database>;

  constructor(
    private readonly configService: ConfigService,
  ) {
    this.db = new Kysely<Database>({
      dialect: new PostgresDialect({
        pool: new Pool({
          host: this.configService.getOrThrow<string>('DB_HOST'),
          port: Number(
            this.configService.getOrThrow<string>('DB_PORT'),
          ),
          database:
            this.configService.getOrThrow<string>('DB_NAME'),
          user: this.configService.getOrThrow<string>('DB_USER'),
          password:
            this.configService.getOrThrow<string>('DB_PASSWORD'),
        }),
      }),
    });
  }

  get connection() {
    return this.db;
  }

  async transaction<T>(
    callback: (trx: Kysely<Database>) => Promise<T>,
  ): Promise<T> {
    return this.db.transaction().execute(callback);
  }

  async onModuleDestroy() {
    await this.db.destroy();
  }
}