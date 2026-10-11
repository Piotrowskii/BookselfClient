import { Injectable, inject } from '@angular/core';
import { DatabaseService } from '../../core/services/database-service';
import { SyncStatus } from '../entities/enums/sync-status';
import { MemberBook } from '../entities/member-book.entity';
import { Bookshelf } from '../entities/bookshelf.entity';
import { Shelf } from '../entities/shelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';
import { SyncInfo } from '../entities/sync-info.entity';
import { SyncPayloadDto } from '../../core/interfaces/api/syncing-dtos';

@Injectable({ providedIn: 'root' })
export class SyncRepository {
  private dbService = inject(DatabaseService);

  private get db() {
    return this.dbService.dataSource;
  }

  public async getUnsyncedRecords() {
    const options = { where: { syncStatus: SyncStatus.NotSynced } };
    return {
      memberBooks: await this.db.getRepository(MemberBook).find(options),
      bookshelves: await this.db.getRepository(Bookshelf).find(options),
      shelves: await this.db.getRepository(Shelf).find(options),
      shelfBooks: await this.db.getRepository(ShelfBook).find(options)
    };
  }

  public async countUnsyncedRecords(): Promise<number> {
    const options = { where: { syncStatus: SyncStatus.NotSynced } };
    const [mb, bs, s, sb] = await Promise.all([
      this.db.getRepository(MemberBook).count(options),
      this.db.getRepository(Bookshelf).count(options),
      this.db.getRepository(Shelf).count(options),
      this.db.getRepository(ShelfBook).count(options)
    ]);
    return mb + bs + s + sb;
  }

  public async getLastRowVersion(): Promise<number> {
    const syncInfoRepo = this.db.getRepository(SyncInfo);
    const info = await syncInfoRepo.findOne({ where: {} });
    return info ? info.lastRowVersion : 0;
  }

  public async updateLastRowVersion(newVersion: number): Promise<void> {
    const syncInfoRepo = this.db.getRepository(SyncInfo);
    let info = await syncInfoRepo.findOne({ where: {} });
    if (!info) {
      info = syncInfoRepo.create({ lastRowVersion: newVersion });
    } else {
      info.lastRowVersion = newVersion;
    }
    await syncInfoRepo.save(info);
  }

  public async processSyncUpdates(updates: SyncPayloadDto): Promise<void> {
    await this.db.transaction(async (manager) => {
      const toDelete = {
        shelfBooks: updates.shelfBooks.filter(x => x.deletedAt !== null),
        shelves: updates.shelves.filter(x => x.deletedAt !== null),
        bookshelves: updates.bookshelves.filter(x => x.deletedAt !== null),
        memberBooks: updates.memberBooks.filter(x => x.deletedAt !== null),
      };

      const toUpdate = {
        memberBooks: updates.memberBooks.filter(x => x.deletedAt === null).map(x => ({ ...x, syncStatus: SyncStatus.Synced })),
        bookshelves: updates.bookshelves.filter(x => x.deletedAt === null).map(x => ({ ...x, syncStatus: SyncStatus.Synced })),
        shelves: updates.shelves.filter(x => x.deletedAt === null).map(x => ({ ...x, syncStatus: SyncStatus.Synced })),
        shelfBooks: updates.shelfBooks.filter(x => x.deletedAt === null).map(x => ({ ...x, syncStatus: SyncStatus.Synced })),
      };

      if (toDelete.shelfBooks.length) await manager.delete(ShelfBook, toDelete.shelfBooks.map(x => x.id));
      if (toDelete.shelves.length) await manager.delete(Shelf, toDelete.shelves.map(x => x.id));
      if (toDelete.bookshelves.length) await manager.delete(Bookshelf, toDelete.bookshelves.map(x => x.id));
      if (toDelete.memberBooks.length) await manager.delete(MemberBook, toDelete.memberBooks.map(x => x.id));

      const saveOpts = { listeners: false };
      if (toUpdate.memberBooks.length) await manager.save(MemberBook, toUpdate.memberBooks, saveOpts);
      if (toUpdate.bookshelves.length) await manager.save(Bookshelf, toUpdate.bookshelves, saveOpts);
      if (toUpdate.shelves.length) await manager.save(Shelf, toUpdate.shelves, saveOpts);
      if (toUpdate.shelfBooks.length) await manager.save(ShelfBook, toUpdate.shelfBooks, saveOpts);
    });
  }
}