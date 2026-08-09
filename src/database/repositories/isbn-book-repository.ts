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

  public async findOrCreate(isbnData: Partial<IsbnBook>): Promise<IsbnBook> {
    const existing = await this.repository.findOne({ where: { isbn: isbnData.isbn } });
    if (existing) return existing;
    return await this.repository.save(isbnData);
  }
}
