import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { InsertResult, Repository, UpdateResult } from 'typeorm';
import { ShelfBook } from '../entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class ShelfBookRepository {
  private get repository(): Repository<ShelfBook> {
    return AppDataSource.getRepository(ShelfBook);
  }
  
  // save(shelfBook: ShelfBook): Promise<ShelfBook>{
  //   return this.repository.save(shelfBook);
  // }

  upsert(shelfBooks: ShelfBook[]): Promise<InsertResult>{
    return this.repository.upsert(shelfBooks, ['id']);
  }
}
