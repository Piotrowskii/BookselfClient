import { Injectable } from '@angular/core';
import { AppDataSource } from '../datasources/AppDataSource';
import { Repository } from 'typeorm';
import { Bookshelf } from '../entities/bookshelf.entity';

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

  getAllWithoutBooks(): Promise<Bookshelf[]>{
    return this.repository.find(
      {order: {
        order: 'asc'
      }}
    );
  }

  getOneWithBooks(id: string): Promise<Bookshelf | null>{
    return this.repository.findOne({
      where: {id: id},
      relations: [
        'shelves',
        'shelves.shelfBooks',
        'shelves.shelfBooks.memberBook',
        'shelves.shelfBooks.memberBook.isbnBook',
      ]
    });
  }
}
