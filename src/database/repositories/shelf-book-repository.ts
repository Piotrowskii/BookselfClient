import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { In, InsertResult, Repository, UpdateResult } from 'typeorm';
import { ShelfBook } from '../entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class ShelfBookRepository {
  private get repository(): Repository<ShelfBook> {
    return AppDataSource.getRepository(ShelfBook);
  }

  save(shelfBooks: ShelfBook[]): Promise<ShelfBook[]>{
    return this.repository.save(shelfBooks);
  }

  getAllWithShelves(ids: string[]): Promise<ShelfBook[]>{
    return this.repository.find({
      where: {
        id: In(ids)
      },
      relations:{
        shelf: {
          bookshelf: true
        }
      }
    });
  }
}
