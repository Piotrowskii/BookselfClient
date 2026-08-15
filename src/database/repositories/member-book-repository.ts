import { Injectable } from '@angular/core';
import { Repository } from 'typeorm';
import { AppDataSource } from '../datasources/AppDataSource';
import { MemberBook } from '../entities/member-book.entity';
import { MemberBookStatus } from '../entities/enums/member-book-status';

export interface CreateMemberBookDto {
  title: string;
  authors: string[];
  isbn: string | null;
  bookStatus?: MemberBookStatus;
  coverUrl?: string | null;
  description?: string | null;
  publisher?: string | null;
  yearPublished?: number | null;
  language?: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class MemberBookRepository {
  private get repository(): Repository<MemberBook> {
    return AppDataSource.getRepository(MemberBook);
  }

  public create(bookData: CreateMemberBookDto): MemberBook {
    return this.repository.create({
      ...bookData,
      id: crypto.randomUUID(),
      isFavourite: false,
      addedAt: new Date(),
      updatedAt: new Date(), // <-- Dodana data ostatniej edycji dla nowej książki
    });
  }

  public async save(book: MemberBook): Promise<MemberBook> {
    return await this.repository.save(book);
  }

  public async getAll(): Promise<MemberBook[]> {
    return await this.repository.find({
      relations: ['isbnBook'],
    });
  }
}
