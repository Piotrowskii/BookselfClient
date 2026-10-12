import { Injectable, inject } from '@angular/core';
import { DatabaseService } from '../../core/services/database-service';
import { SyncStatus } from '../entities/enums/sync-status';
import { MemberBook } from '../entities/member-book.entity';
import { Bookshelf } from '../entities/bookshelf.entity';
import { Shelf } from '../entities/shelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';
import { SyncInfo } from '../entities/sync-info.entity';
import { SyncPayloadDto } from '../../core/interfaces/api/syncing-dtos';
import { IsbnBook } from '../entities/isbn-book.entity';
import { FindManyOptions } from 'typeorm';

@Injectable({ providedIn: 'root' })
export class SyncRepository {
  private dbService = inject(DatabaseService);

  private memberBookRepo = this.dbService.dataSource.getRepository(MemberBook);
  private bookshelfRepo = this.dbService.dataSource.getRepository(Bookshelf);
  private shelfRepo = this.dbService.dataSource.getRepository(Shelf);
  private shelfBookRepo = this.dbService.dataSource.getRepository(ShelfBook);
  private syncInfoRepo = this.dbService.dataSource.getRepository(SyncInfo);

  public async getSyncInfo(): Promise<SyncInfo> {
    let info = await this.syncInfoRepo.findOne({ where: {id: 1} });
    if (!info) {
      info = SyncInfo.create({
        id: 1,
        hasPendingChanges: false,
        lastSyncAt: null,
        lastRowVersion: 0
      });
      await this.syncInfoRepo.save(info);
    }
    
    return info;
  }

  public async updateSyncInfo(newVersion?: number, lastSyncDate?: Date): Promise<void> {
    let info = await this.syncInfoRepo.findOne({ where: {id: 1} });
    if (!info) {
      info = SyncInfo.create({
        id: 1,
        hasPendingChanges: false,
        lastSyncAt: lastSyncDate ?? null,
        lastRowVersion: newVersion ?? 0
      });
    } else {
      if (newVersion !== undefined) {
        info.lastRowVersion = newVersion;
      }
      if (lastSyncDate !== undefined) {
        info.lastSyncAt = lastSyncDate;
      }
    }
    await this.syncInfoRepo.save(info);
  }

  public async getUnsyncedRecords() {
    const options: FindManyOptions = { where: { syncStatus: SyncStatus.NotSynced }, withDeleted: true };
    return {
      memberBooks: await this.memberBookRepo.find(options),
      bookshelves: await this.bookshelfRepo.find(options),
      shelves: await this.shelfRepo.find(options),
      shelfBooks: await this.shelfBookRepo.find(options)
    };
  }

  public async countUnsyncedRecords(): Promise<number> {
    const options = { where: { syncStatus: SyncStatus.NotSynced }, withDeleted: true  };
    const [mb, bs, s, sb] = await Promise.all([
      this.memberBookRepo.count(options),
      this.bookshelfRepo.count(options),
      this.shelfRepo.count(options),
      this.shelfBookRepo.count(options)
    ]);
    return mb + bs + s + sb;
  }

  public async processSyncUpdates(updates: SyncPayloadDto): Promise<void> {
    await this.dbService.dataSource.transaction(async (manager) => {
      const toDelete = {
        shelfBooks: updates.shelfBooks.filter(x => x.deletedAt !== null),
        shelves: updates.shelves.filter(x => x.deletedAt !== null),
        bookshelves: updates.bookshelves.filter(x => x.deletedAt !== null),
        memberBooks: updates.memberBooks.filter(x => x.deletedAt !== null),
      };

      const isbnBooksMap = new Map<string, IsbnBook>();
      const memberBooksToUpsert = updates.memberBooks
        .filter(x => x.deletedAt === null)
        .map(dto => {
          if (dto.isbnBook) {
            isbnBooksMap.set(dto.isbnBook.isbn, IsbnBook.createFromSyncDto(dto.isbnBook));
          }
          return MemberBook.createFromSyncDto(dto);
        });

      const isbnBooksToUpsert = Array.from(isbnBooksMap.values());
      const bookshelvesToUpsert = updates.bookshelves
        .filter(x => x.deletedAt === null)
        .map(dto => Bookshelf.createFromSyncDto(dto));

      const shelvesToUpsert = updates.shelves
        .filter(x => x.deletedAt === null)
        .map(dto => Shelf.createFromSyncDto(dto));

      const shelfBooksToUpsert = updates.shelfBooks
        .filter(x => x.deletedAt === null)
        .map(dto => ShelfBook.createFromSyncDto(dto));

      if (toDelete.shelfBooks.length > 0) await manager.delete(ShelfBook, toDelete.shelfBooks.map(x => x.id));
      if (toDelete.shelves.length > 0) await manager.delete(Shelf, toDelete.shelves.map(x => x.id));
      if (toDelete.bookshelves.length > 0) await manager.delete(Bookshelf, toDelete.bookshelves.map(x => x.id));
      if (toDelete.memberBooks.length > 0) await manager.delete(MemberBook, toDelete.memberBooks.map(x => x.id));

      const saveOpts = { listeners: false };

      if (isbnBooksToUpsert.length > 0) await manager.save(IsbnBook, isbnBooksToUpsert, saveOpts);
      if (bookshelvesToUpsert.length > 0) await manager.save(Bookshelf, bookshelvesToUpsert, saveOpts);
      if (memberBooksToUpsert.length > 0) await manager.save(MemberBook, memberBooksToUpsert, saveOpts);
      if (shelvesToUpsert.length > 0) await manager.save(Shelf, shelvesToUpsert, saveOpts);
      if (shelfBooksToUpsert.length > 0) await manager.save(ShelfBook, shelfBooksToUpsert, saveOpts);
    });
  }
}