import { Injectable } from '@angular/core';
import { MemberBook } from '../entities/member-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';
import { MemberBookStatus } from '../entities/enums/member-book-status';
import { IsbnBook } from '../entities/isbn-book.entity';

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
  public async save(bookData: Partial<MemberBook>): Promise<MemberBook> {
    const bookToSave = {
      id: crypto.randomUUID(),
      title: bookData.title || '',
      authors: bookData.authors || [],
      bookStatus: bookData.bookStatus ?? 0,
      updatedAt: new Date().toISOString(),
      addedAt: new Date().toISOString(),
      isDeleted: false,
      isFavourite: false,
      syncStatus: 0,
      ...bookData,
    };

    return await this.repository.save(bookToSave);
  }

  public async updateStatus(id: string, bookStatus: MemberBookStatus): Promise<void> {
    await this.repository.update(id, {
      bookStatus,
      updatedAt: new Date().toISOString(),
      syncStatus: 0,
    });
  }

  public async toggleFavourite(id: string, isFavourite: boolean): Promise<void> {
    await this.repository.update(id, {
      isFavourite,
      updatedAt: new Date().toISOString(),
      syncStatus: 0,
    });
  }

  public async findById(id: string): Promise<MemberBook | null> {
    return this.repository.findOne({
      where: { id },
      relations: ['isbnBook'],
    });
  }
}
