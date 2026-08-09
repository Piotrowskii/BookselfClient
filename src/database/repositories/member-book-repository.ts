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
}
