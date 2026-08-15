import { Injectable } from '@angular/core';
import { IsbnBook } from '../entities/isbn-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';

export interface CreateIsbnBookDto {
  isbn: string;
  title: string;
  description: string | null;
  publisher: string | null;
  yearPublished: number | null;
  language: string | null;
  coverUrl: string | null;
  authors: string[];
}

@Injectable({
  providedIn: 'root',
})
export class IsbnBookRepository {
  private get repository(): Repository<IsbnBook> {
    return AppDataSource.getRepository(IsbnBook);
  }

  public async findByIsbn(isbn: string): Promise<IsbnBook | null> {
    return await this.repository.findOne({ where: { isbn } });
  }

  public async create(isbnData: CreateIsbnBookDto): Promise<IsbnBook> {
    const isbnBook = this.repository.create(isbnData);
    return await this.repository.save(isbnBook);
  }
}
