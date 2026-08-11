import { Injectable } from '@angular/core';
import { IsbnBook } from '../entities/isbn-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';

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

  public async create(isbnData: Partial<IsbnBook>): Promise<IsbnBook> {
    return await this.repository.save(isbnData);
  }
}
