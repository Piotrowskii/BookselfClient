import { Injectable } from '@angular/core';
import { MemberBook } from '../entities/member-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';
import { MemberBookStatus } from '../entities/enums/member-book-status';
import { IsbnBook } from '../entities/isbn-book.entity';
import { SyncStatus } from '../entities/enums/sync-status';

export interface CreateMemberBookDto {
  title: string;
  authors: string[];
  isbn: string | null;
  bookStatus?: MemberBookStatus;
}

@Injectable({
  providedIn: 'root',
})
export class MemberBookRepository {
  private get repository(): Repository<MemberBook> {
    return AppDataSource.getRepository(MemberBook);
  }

  getAll(): Promise<MemberBook[]> {
    return this.repository.find({
      where: { isDeleted: false },
      relations: ['isbnBook'],
      order: { updatedAt: 'DESC' },
    });
  }

  public async save(bookData: CreateMemberBookDto): Promise<MemberBook> {
    const bookToSave: Partial<MemberBook> = {
      id: crypto.randomUUID(),
      title: bookData.title,
      authors: bookData.authors,
      isbn: bookData.isbn,
      bookStatus: bookData.bookStatus ?? MemberBookStatus.Unread,
      updatedAt: new Date(),
      addedAt: new Date(),
      isDeleted: false,
      isFavourite: false,
      syncStatus: SyncStatus.Created,
    };

    return await this.repository.save(bookToSave);
  }

  public async updateStatus(id: string, bookStatus: MemberBookStatus): Promise<void> {
    await this.applyUpdate(id, { bookStatus });
  }

  public async toggleFavourite(id: string, isFavourite: boolean): Promise<void> {
    await this.applyUpdate(id, { isFavourite });
  }

  public async findById(id: string): Promise<MemberBook | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['isbnBook'],
    });
  }

  private async applyUpdate(id: string, changes: Partial<MemberBook>): Promise<void> {
    const current = await this.repository.findOne({ where: { id } });
    if (!current) return;

    await this.repository.update(id, {
      ...changes,
      updatedAt: new Date(),
      syncStatus: this.resolveSyncStatusOnUpdate(current.syncStatus),
    });
  }

  private resolveSyncStatusOnUpdate(currentStatus: SyncStatus): SyncStatus {
    if (currentStatus === SyncStatus.Created) return SyncStatus.Created;
    if (currentStatus === SyncStatus.Deleted) return SyncStatus.Deleted;
    return SyncStatus.Updated;
  }
}
