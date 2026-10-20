import { DataSource } from 'typeorm';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

import { IsbnBook } from '../entities/isbn-book.entity';
import { Bookshelf } from '../entities/bookshelf.entity';
import { Shelf } from '../entities/shelf.entity';
import { MemberBook } from '../entities/member-book.entity';
import { ShelfBook } from '../entities/shelf-book.entity';
import { SyncInfo } from '../entities/sync-info.entity';
import { SyncSubscriber } from '../subscribers/sync-subscriber';

export const sqliteConnection = new SQLiteConnection(CapacitorSQLite);

export const AppDataSource = new DataSource({
  type: 'capacitor',
  driver: sqliteConnection,
  database: 'bookself_db',
  mode: 'no-encryption',
  entities: [
    IsbnBook,
    Bookshelf,
    Shelf,
    MemberBook,
    ShelfBook,
    SyncInfo
  ],
  subscribers: [SyncSubscriber],
  synchronize: true,
  dropSchema: true,
  logging: true,
});