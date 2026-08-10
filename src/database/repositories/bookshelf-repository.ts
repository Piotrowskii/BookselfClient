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

  async getAllIdsAndNames(): Promise<BookshelfIdAndName[]>{
    const bookshelves = await this.repository.find({
      select: {
        name: true,
        id: true,
      }
    });

    return bookshelves.map(({ id, name }) => ({ id, name }));
  }

  getOneWithBooks(id: string): Promise<Bookshelf | null>{
    return this.repository.createQueryBuilder('root')
    .where('root.id = :id', { id })
    .andWhere('root.isDeleted = :isFalse', { isFalse: false })
    
    .leftJoinAndSelect(
      'root.shelves', 
      'shelves', 
      'shelves.isDeleted = :isFalse'
    )
    
    .leftJoinAndSelect(
      'shelves.shelfBooks', 
      'shelfBooks', 
      'shelfBooks.isDeleted = :isFalse'
    )

    .leftJoinAndSelect(
      'shelfBooks.memberBook', 
      'memberBook', 
      'memberBook.isDeleted = :isFalse'
    )
    
    .leftJoinAndSelect('memberBook.isbnBook', 'isbnBook')
    
    .getOne();
  }
}
