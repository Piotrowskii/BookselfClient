import { Injectable } from '@angular/core';
import { MemberBook } from '../entities/member-book.entity';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';
import { Bookshelf } from '../entities/bookshelf.entity';
import { ShelfBook } from '../entities/shelf-book.entity';

@Injectable({
  providedIn: 'root',
})
export class BookshelfRepository {
  private get repository(): Repository<Bookshelf> {
    return AppDataSource.getRepository(Bookshelf);
  }

  getAll(): Promise<Bookshelf[]> {
    return this.repository.find();
  }

  getOneWithBooks(): Promise<Bookshelf | null>{
    return this.repository.findOne({
      where: {},
      relations: [
        'shelves',
        'shelves.shelfBooks',
        'shelves.shelfBooks.memberBook',
        'shelves.shelfBooks.memberBook.isbnBook'
      ]
    });
  }
}
